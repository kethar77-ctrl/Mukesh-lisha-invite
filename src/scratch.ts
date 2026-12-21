interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  rot: number;
  vrot: number;
  tilt: number;
  alpha: number;
  color: string;
}

export class GoldConfettiShower {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D | null;
  private pieces: ConfettiPiece[] = [];
  private rafId = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.resize();
    window.addEventListener('resize', () => this.resize(), { passive: true });
  }

  private resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.max(1, Math.round(rect.width * dpr));
    this.canvas.height = Math.max(1, Math.round(rect.height * dpr));
    if (this.ctx) {
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  public burst(count = 130): void {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    this.resize();
    const rect = this.canvas.getBoundingClientRect();
    const width = Math.max(rect.width, 320);

    const palette = [
      '#F8E3A3',
      '#E2B85E',
      '#C9963A',
      '#FFF5D8',
      '#D4AF37',
      '#B5872E',
    ];

    for (let i = 0; i < count; i += 1) {
      const fromTop = i < count * 0.72;
      this.pieces.push({
        x: fromTop ? Math.random() * width : width * 0.5 + (Math.random() - 0.5) * width * 0.55,
        y: fromTop ? -10 - Math.random() * 140 : rect.height * 0.45 + (Math.random() - 0.5) * 60,
        vx: (Math.random() - 0.5) * (fromTop ? 1.8 : 4.2),
        vy: fromTop ? 1.4 + Math.random() * 2.8 : -(2.5 + Math.random() * 3.8),
        w: 4 + Math.random() * 6,
        h: 2.5 + Math.random() * 4.5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.14,
        tilt: Math.random() * Math.PI,
        alpha: 0.95,
        color: palette[Math.floor(Math.random() * palette.length)],
      });
    }

    if (!this.rafId) {
      this.animate();
    }
  }

  private animate(): void {
    const ctx = this.ctx;
    if (!ctx) return;

    const rect = this.canvas.getBoundingClientRect();
    ctx.clearRect(0, 0, rect.width, rect.height);

    const next: ConfettiPiece[] = [];
    for (let i = 0; i < this.pieces.length; i += 1) {
      const p = this.pieces[i];
      p.x += p.vx + Math.sin(p.tilt) * 0.65;
      p.y += p.vy;
      p.vy += 0.045;
      p.vx *= 0.992;
      p.rot += p.vrot;
      p.tilt += 0.07;

      if (p.y > rect.height - 60) {
        p.alpha -= 0.025;
      }

      if (p.alpha > 0.02 && p.y < rect.height + 40) {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(1, Math.cos(p.tilt) * 0.7 + 0.3);
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
        next.push(p);
      }
    }

    this.pieces = next;
    if (this.pieces.length > 0) {
      this.rafId = window.requestAnimationFrame(() => this.animate());
    } else {
      ctx.clearRect(0, 0, rect.width, rect.height);
      this.rafId = 0;
    }
  }
}

export interface ScratchSealHandle {
  reveal: () => void;
  reset: () => void;
  isRevealed: () => boolean;
}

export function createScratchSeal(
  canvas: HTMLCanvasElement,
  onRevealed: () => void
): ScratchSealHandle {
  const ctx = canvas.getContext('2d');
  let revealed = false;
  let scratching = false;
  let lastPoint: { x: number; y: number } | null = null;
  let strokesSinceCheck = 0;

  const paintFoil = () => {
    if (!ctx) return;
    const size = Math.max(canvas.offsetWidth, 88);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, size, size);

    const cx = size / 2;
    const cy = size / 2;
    const r = size / 2;

    // Luminous hammered gold foil base matching the reference video's radiant golden discs
    const grad = ctx.createRadialGradient(cx * 0.82, cy * 0.76, r * 0.06, cx, cy, r);
    grad.addColorStop(0, '#FFFDF2');
    grad.addColorStop(0.24, '#F9E7A8');
    grad.addColorStop(0.56, '#E2BE67');
    grad.addColorStop(0.84, '#B98A36');
    grad.addColorStop(1, '#8C6220');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    // Subtle specular sheen band
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();
    const sheen = ctx.createLinearGradient(0, 0, size, size);
    sheen.addColorStop(0, 'rgba(255,255,255,0.28)');
    sheen.addColorStop(0.45, 'rgba(255,255,255,0)');
    sheen.addColorStop(0.55, 'rgba(255,252,230,0.42)');
    sheen.addColorStop(1, 'rgba(130,85,20,0.18)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, size, size);

    // Subtle metallic grain speckles
    for (let i = 0; i < 160; i += 1) {
      const gx = Math.random() * size;
      const gy = Math.random() * size;
      const gr = 0.6 + Math.random() * 1.4;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,245,0.28)' : 'rgba(110,76,18,0.18)';
      ctx.beginPath();
      ctx.arc(gx, gy, gr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Delicate embossed gold inner filigree ring
    ctx.strokeStyle = 'rgba(255, 250, 230, 0.58)';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.arc(cx, cy, r - 6, 0, Math.PI * 2);
    ctx.stroke();

    ctx.setLineDash([2, 5]);
    ctx.strokeStyle = 'rgba(120, 82, 22, 0.36)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, r - 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Small center lotus diamond glint
    ctx.fillStyle = 'rgba(120, 82, 22, 0.42)';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 6);
    ctx.lineTo(cx + 5, cy);
    ctx.lineTo(cx, cy + 6);
    ctx.lineTo(cx - 5, cy);
    ctx.closePath();
    ctx.fill();

    canvas.classList.remove('is-revealed');
  };

  paintFoil();

  const getPoint = (evt: PointerEvent): { x: number; y: number } => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: evt.clientX - rect.left,
      y: evt.clientY - rect.top,
    };
  };

  const checkProgress = () => {
    if (!ctx || revealed) return;
    const w = canvas.width;
    const h = canvas.height;
    if (w <= 0 || h <= 0) return;
    try {
      const img = ctx.getImageData(0, 0, w, h).data;
      let cleared = 0;
      let total = 0;
      const stride = 16; // Sample every 4th pixel for 60fps smoothness
      for (let i = 3; i < img.length; i += 4 * stride) {
        total += 1;
        if (img[i] < 40) cleared += 1;
      }
      if (total > 0 && cleared / total >= 0.34) {
        reveal();
      }
    } catch {
      // Fallback: ignore security error if canvas ever tainted
    }
  };

  const scratchAt = (pt: { x: number; y: number }) => {
    if (!ctx || revealed) return;
    const brushSize = Math.max(20, canvas.offsetWidth * 0.22);
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.beginPath();
    if (lastPoint) {
      ctx.moveTo(lastPoint.x, lastPoint.y);
      ctx.lineTo(pt.x, pt.y);
    } else {
      ctx.moveTo(pt.x, pt.y);
      ctx.lineTo(pt.x + 0.1, pt.y + 0.1);
    }
    ctx.stroke();

    lastPoint = pt;
    strokesSinceCheck += 1;
    if (strokesSinceCheck >= 5) {
      strokesSinceCheck = 0;
      checkProgress();
    }
  };

  const reveal = () => {
    if (revealed) return;
    revealed = true;
    canvas.classList.add('is-revealed');
    window.setTimeout(() => {
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }, 340);
    onRevealed();
  };

  const reset = () => {
    revealed = false;
    scratching = false;
    lastPoint = null;
    strokesSinceCheck = 0;
    paintFoil();
  };

  canvas.addEventListener('pointerdown', (e) => {
    if (revealed) return;
    scratching = true;
    canvas.setPointerCapture(e.pointerId);
    lastPoint = null;
    scratchAt(getPoint(e));
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!scratching || revealed) return;
    e.preventDefault();
    scratchAt(getPoint(e));
  });

  const endScratch = (e: PointerEvent) => {
    if (!scratching) return;
    scratching = false;
    lastPoint = null;
    try {
      canvas.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer already released
    }
    checkProgress();
  };

  canvas.addEventListener('pointerup', endScratch);
  canvas.addEventListener('pointercancel', endScratch);

  return {
    reveal,
    reset,
    isRevealed: () => revealed,
  };
}
