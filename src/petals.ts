interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  rot: number;
  vrot: number;
  flip: number;
  vflip: number;
  swayPhase: number;
  kind: 'marigold' | 'rose' | 'jasmine' | 'sparkle';
  color: string;
  life?: number;
  maxLife?: number;
}

export interface AmbientController {
  stop: () => void;
  burst: (originXRatio?: number, originYRatio?: number, amount?: number) => void;
}

const PETAL_COLORS = {
  marigold: ['rgba(244, 138, 36, 0.88)', 'rgba(255, 166, 52, 0.84)', 'rgba(232, 112, 24, 0.8)'],
  rose: ['rgba(222, 92, 98, 0.72)', 'rgba(238, 128, 128, 0.68)'],
  jasmine: ['rgba(255, 252, 242, 0.92)', 'rgba(255, 244, 214, 0.85)'],
  sparkle: ['rgba(218, 165, 58, 0.92)', 'rgba(246, 210, 116, 0.88)', 'rgba(196, 134, 34, 0.82)'],
};

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function drawPetalShape(
  ctx: CanvasRenderingContext2D,
  p: Particle,
  t: number
): void {
  if (p.kind === 'sparkle') {
    const twinkle = 0.55 + 0.45 * Math.sin(t * 4.2 + p.swayPhase);
    const r = p.size * (0.8 + 0.35 * twinkle);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.globalAlpha = p.alpha * twinkle;
    ctx.fillStyle = p.color;
    // Soft four-point star glint
    ctx.beginPath();
    ctx.moveTo(0, -r * 1.9);
    ctx.quadraticCurveTo(0, 0, r * 1.9, 0);
    ctx.quadraticCurveTo(0, 0, 0, r * 1.9);
    ctx.quadraticCurveTo(0, 0, -r * 1.9, 0);
    ctx.quadraticCurveTo(0, 0, 0, -r * 1.9);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    return;
  }

  const flipScale = 0.35 + 0.65 * Math.abs(Math.cos(p.flip));
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rot);
  ctx.scale(1, flipScale);
  ctx.globalAlpha = p.alpha;
  ctx.fillStyle = p.color;

  ctx.beginPath();
  if (p.kind === 'jasmine') {
    ctx.ellipse(0, 0, p.size * 0.95, p.size * 0.46, 0, 0, Math.PI * 2);
  } else {
    // Organic curved marigold/rose petal droplet
    const s = p.size;
    ctx.moveTo(0, -s);
    ctx.bezierCurveTo(s * 0.95, -s * 0.55, s * 0.85, s * 0.72, 0, s * 0.92);
    ctx.bezierCurveTo(-s * 0.85, s * 0.72, -s * 0.95, -s * 0.55, 0, -s);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function startAmbientParticles(
  canvas: HTMLCanvasElement,
  mode: 'petals' | 'hero' | 'body'
): AmbientController {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) {
    return { stop: () => {}, burst: () => {} };
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return { stop: () => {}, burst: () => {} };
  }

  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let rafId = 0;
  let running = true;

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(rect.width, 1);
    height = Math.max(rect.height, 1);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  resize();
  window.addEventListener('resize', resize, { passive: true });

  const baseCount = mode === 'petals' ? 38 : mode === 'hero' ? 34 : 30;

  const spawn = (randomY: boolean): Particle => {
    const roll = Math.random();
    const kind: Particle['kind'] =
      mode === 'petals'
        ? roll < 0.42
          ? 'marigold'
          : roll < 0.64
            ? 'jasmine'
            : roll < 0.82
              ? 'rose'
              : 'sparkle'
        : mode === 'body'
          ? roll < 0.28
            ? 'marigold'
            : roll < 0.48
              ? 'jasmine'
              : roll < 0.64
                ? 'rose'
                : 'sparkle'
          : roll < 0.34
            ? 'marigold'
            : roll < 0.54
              ? 'rose'
              : roll < 0.68
                ? 'jasmine'
                : 'sparkle';

    const isSparkle = kind === 'sparkle';
    const isBody = mode === 'body';
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : isSparkle ? height + 14 : -18 - Math.random() * 40,
      vx: (Math.random() - 0.5) * (isSparkle ? 0.22 : isBody ? 0.45 : 0.65),
      vy: isSparkle
        ? -(0.22 + Math.random() * 0.38)
        : isBody
          ? 0.36 + Math.random() * 0.68
          : 0.48 + Math.random() * 0.92,
      size: isSparkle
        ? 1.7 + Math.random() * (isBody ? 2.6 : 2.4)
        : 3.4 + Math.random() * (isBody ? 4.4 : 5.2),
      alpha: isSparkle
        ? 0.35 + Math.random() * 0.48
        : isBody
          ? 0.34 + Math.random() * 0.34
          : 0.52 + Math.random() * 0.4,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * (isSparkle ? 0.025 : 0.036),
      flip: Math.random() * Math.PI * 2,
      vflip: 0.016 + Math.random() * 0.028,
      swayPhase: Math.random() * Math.PI * 2,
      kind,
      color: pick(PETAL_COLORS[kind]),
    };
  };

  const particles: Particle[] = Array.from({ length: baseCount }, () => spawn(true));
  const burstParticles: Particle[] = [];

  const burst = (originXRatio = 0.5, originYRatio = 0.72, amount = 54) => {
    const ox = width * originXRatio;
    const oy = height * originYRatio;
    for (let i = 0; i < amount; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.2 + Math.random() * 7.8;
      const roll = Math.random();
      const kind: Particle['kind'] =
        roll < 0.36 ? 'marigold' : roll < 0.6 ? 'sparkle' : roll < 0.8 ? 'jasmine' : 'rose';
      burstParticles.push({
        x: ox + (Math.random() - 0.5) * 18,
        y: oy + (Math.random() - 0.5) * 18,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.6,
        size: kind === 'sparkle' ? 2.2 + Math.random() * 3.2 : 4.2 + Math.random() * 5.8,
        alpha: 0.95,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.14,
        flip: Math.random() * Math.PI * 2,
        vflip: 0.05 + Math.random() * 0.08,
        swayPhase: Math.random() * Math.PI * 2,
        kind,
        color: pick(PETAL_COLORS[kind]),
        life: 0,
        maxLife: 70 + Math.random() * 48,
      });
    }
  };

  let t = 0;
  const tick = () => {
    if (!running) return;
    t += 0.016;
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i += 1) {
      const p = particles[i];
      p.x += p.vx + Math.sin(t + p.swayPhase) * (p.kind === 'sparkle' ? 0.18 : 0.65);
      p.y += p.vy;
      p.rot += p.vrot;
      p.flip += p.vflip;

      if (p.kind === 'sparkle') {
        if (p.y < -20 || p.x < -20 || p.x > width + 20) {
          particles[i] = spawn(false);
        }
      } else if (p.y > height + 24 || p.x < -28 || p.x > width + 28) {
        particles[i] = spawn(false);
      }

      drawPetalShape(ctx, p, t);
    }

    for (let i = burstParticles.length - 1; i >= 0; i -= 1) {
      const p = burstParticles[i];
      p.life = (p.life ?? 0) + 1;
      const progress = p.life / (p.maxLife ?? 90);
      if (progress >= 1) {
        burstParticles.splice(i, 1);
        continue;
      }
      p.vx *= 0.985;
      p.vy += p.kind === 'sparkle' ? 0.025 : 0.08;
      p.x += p.vx + Math.sin(t * 2 + p.swayPhase) * 0.35;
      p.y += p.vy;
      p.rot += p.vrot;
      p.flip += p.vflip;
      p.alpha = Math.max(0, 1 - progress * progress);
      drawPetalShape(ctx, p, t);
    }

    rafId = window.requestAnimationFrame(tick);
  };

  rafId = window.requestAnimationFrame(tick);

  return {
    stop: () => {
      running = false;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    },
    burst,
  };
}

/**
 * Lightweight interactive sparkle & marigold-petal micro-burst whenever a guest taps or clicks.
 */
export function startInteractiveSparkles(canvas: HTMLCanvasElement): () => void {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return () => {};

  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let rafId = 0;
  let running = true;
  const active: Particle[] = [];

  const resize = () => {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  resize();
  window.addEventListener('resize', resize, { passive: true });

  const spawnAt = (x: number, y: number, count: number) => {
    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 0.9 + Math.random() * 2.8;
      const kind: Particle['kind'] =
        Math.random() < 0.68 ? 'sparkle' : Math.random() < 0.65 ? 'marigold' : 'jasmine';
      active.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.85,
        size: kind === 'sparkle' ? 1.8 + Math.random() * 2.5 : 3.4 + Math.random() * 3.4,
        alpha: 0.92,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.14,
        flip: Math.random() * Math.PI * 2,
        vflip: 0.08,
        swayPhase: Math.random() * Math.PI * 2,
        kind,
        color: pick(PETAL_COLORS[kind]),
        life: 0,
        maxLife: 38 + Math.random() * 24,
      });
    }
    if (active.length > 140) {
      active.splice(0, active.length - 140);
    }
  };

  const onPointerDown = (e: PointerEvent) => {
    spawnAt(e.clientX, e.clientY, 9);
  };

  let lastMove = 0;
  const onPointerMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    const now = performance.now();
    if (now - lastMove < 70) return;
    lastMove = now;
    spawnAt(e.clientX, e.clientY, 1);
  };

  window.addEventListener('pointerdown', onPointerDown, { passive: true });
  window.addEventListener('pointermove', onPointerMove, { passive: true });

  let t = 0;
  const tick = () => {
    if (!running) return;
    t += 0.02;
    ctx.clearRect(0, 0, width, height);

    for (let i = active.length - 1; i >= 0; i -= 1) {
      const p = active[i];
      p.life = (p.life ?? 0) + 1;
      const progress = p.life / (p.maxLife ?? 50);
      if (progress >= 1) {
        active.splice(i, 1);
        continue;
      }
      p.vx *= 0.96;
      p.vy += p.kind === 'sparkle' ? 0.02 : 0.055;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vrot;
      p.flip += p.vflip;
      p.alpha = Math.max(0, (1 - progress) * 0.9);
      drawPetalShape(ctx, p, t);
    }

    rafId = window.requestAnimationFrame(tick);
  };

  rafId = window.requestAnimationFrame(tick);

  return () => {
    running = false;
    window.cancelAnimationFrame(rafId);
    window.removeEventListener('resize', resize);
    window.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('pointermove', onPointerMove);
  };
}
