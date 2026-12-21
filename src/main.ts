import gopuramGatePortraitUrl from './assets/images/gopuram_gate_clean_1797677967718.jpg';
import gopuramGateWideUrl from './assets/images/gopuram_gate_grand_wide_1797679040617.jpg';
import heroCoupleBgUrl from './assets/images/inviteque_hero_couple_1797679094205.jpg';
import pillarLampBgUrl from './assets/images/inviteque_pillar_lamp_1797679094913.jpg';
import aerialMandapamBgUrl from './assets/images/inviteque_aerial_mandapam_1797679096583.jpg';
import closingHandsBgUrl from './assets/images/closing_hands_ink_watercolor_1797877176628.jpg';
import mandalaHaloUrl from './assets/images/mandala_halo_1797670408595.jpg';

import { TempleAudio } from './audio';
import {
  startAmbientParticles,
  startInteractiveSparkles,
  type AmbientController,
} from './petals';
import { GoldConfettiShower, createScratchSeal, type ScratchSealHandle } from './scratch';

const WEDDING_TARGET_ISO = '2027-02-18T07:00:00+05:30';

function setImageSrc(id: string, src: string): void {
  const el = document.getElementById(id) as HTMLImageElement | null;
  if (el) el.src = src;
}

function showToast(message: string): void {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.hidden = false;
  window.setTimeout(() => {
    toast.hidden = true;
  }, 3200);
}

function downloadWeddingIcs(): void {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const mapUrl = 'https://maps.app.goo.gl/3hSN4kEzvgJ6au1y5';
  const venue = 'Sri Vels Mahal, Manthithoppu Road, Kovilpatti';

  const icsLines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Mukesh Kumaran and Lisha Ramya Wedding//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    // Event 1: 17 Feb 2027 Evening Reminder (6:00 PM - 8:00 PM IST)
    'BEGIN:VEVENT',
    `UID:mukesh-lisha-reminder-20270217@srivelsmahal`,
    `DTSTAMP:${stamp}`,
    'SUMMARY:Reminder: Mukesh Kumaran & Lisha Ramya Wedding Tomorrow',
    'DTSTART:20270217T123000Z',
    'DTEND:20270217T143000Z',
    `LOCATION:${venue}`,
    `URL:${mapUrl}`,
    `DESCRIPTION:Friendly reminder: Mukesh Kumaran & Lisha Ramya wedding Muhurtham is tomorrow (18 February 2027, 7:00 AM - 9:00 AM IST) at ${venue}. Directions: ${mapUrl}`,
    'STATUS:CONFIRMED',
    'BEGIN:VALARM',
    'TRIGGER:PT0M',
    'ACTION:DISPLAY',
    'DESCRIPTION:Mukesh Kumaran & Lisha Ramya wedding is tomorrow at Sri Vels Mahal, Kovilpatti (7:00 AM - 9:00 AM).',
    'END:VALARM',
    'END:VEVENT',
    // Event 2: 18 Feb 2027 Wedding Muhurtham (7:00 AM - 9:00 AM IST)
    'BEGIN:VEVENT',
    `UID:mukesh-lisha-muhurtham-20270218@srivelsmahal`,
    `DTSTAMP:${stamp}`,
    'SUMMARY:Mukesh Kumaran & Lisha Ramya — Wedding Muhurtham',
    'DTSTART:20270218T013000Z',
    'DTEND:20270218T033000Z',
    `LOCATION:${venue}`,
    `URL:${mapUrl}`,
    `DESCRIPTION:Sacred wedding celebration of Mukesh Kumaran & Lisha Ramya. Mangala Muhurtham is from 7:00 AM to 9:00 AM IST at ${venue}. Directions: ${mapUrl}`,
    'STATUS:CONFIRMED',
    'BEGIN:VALARM',
    'TRIGGER:-PT1H',
    'ACTION:DISPLAY',
    'DESCRIPTION:Mukesh Kumaran & Lisha Ramya wedding Muhurtham begins in 1 hour at Sri Vels Mahal, Kovilpatti.',
    'END:VALARM',
    'BEGIN:VALARM',
    'TRIGGER:-PT15M',
    'ACTION:DISPLAY',
    'DESCRIPTION:Mukesh Kumaran & Lisha Ramya wedding Muhurtham begins in 15 minutes at Sri Vels Mahal, Kovilpatti.',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  const blob = new Blob([icsLines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'mukesh-kumaran-lisha-ramya-wedding.ics';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast('Calendar reminders added for 17 & 18 Feb');
}

function startCountdown(): void {
  const daysEl = document.getElementById('cdDays');
  const hoursEl = document.getElementById('cdHours');
  const minsEl = document.getElementById('cdMinutes');
  const secsEl = document.getElementById('cdSeconds');

  const targetMs = new Date(WEDDING_TARGET_ISO).getTime();

  const update = () => {
    const diff = Math.max(0, targetMs - Date.now());
    const totalSeconds = Math.floor(diff / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (daysEl) daysEl.textContent = String(days).padStart(2, '0');
    if (hoursEl) hoursEl.textContent = String(hours).padStart(2, '0');
    if (minsEl) minsEl.textContent = String(minutes).padStart(2, '0');
    if (secsEl) secsEl.textContent = String(seconds).padStart(2, '0');
  };

  update();
  window.setInterval(update, 1000);
}

function setupScrollProgress(): void {
  const bar = document.getElementById('scrollProgress');
  const heroArt = document.querySelector<HTMLElement>('.hero-paper-frame');
  const venueImg = document.getElementById('aerialMandapamImg');
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let rafPending = false;

  const update = () => {
    rafPending = false;
    const docEl = document.documentElement;
    const max = docEl.scrollHeight - window.innerHeight;
    const pct = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    if (bar) {
      bar.style.transform = `scaleX(${pct.toFixed(4)})`;
    }

    // Gentle GPU-only parallax on watercolor scenes
    if (!prefersReduced) {
      if (heroArt && window.scrollY < window.innerHeight * 1.4) {
        const y = Math.min(64, window.scrollY * 0.12);
        heroArt.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
      }
      if (venueImg) {
        const r = venueImg.getBoundingClientRect();
        const centerOffset = (r.top + r.height * 0.5 - window.innerHeight * 0.5) / window.innerHeight;
        venueImg.style.transform = `translate3d(0, ${(centerOffset * -18).toFixed(1)}px, 0) scale(1.04)`;
      }
    }
  };

  const onScroll = () => {
    if (!rafPending) {
      rafPending = true;
      window.requestAnimationFrame(update);
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  update();
}

function setupScrollReveals(): void {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const targets = document.querySelectorAll<HTMLElement>(
    '.countdown-section .section-inner > *, .family-section .section-inner > *, .venue-showcase-head > *, .venue-panorama-wrap, .heartfelt-section .section-inner > *, .closing-hands-art-wrap, .closing-footer, .parent-column, .seal-slot'
  );

  if (prefersReduced || typeof IntersectionObserver === 'undefined') {
    targets.forEach((el) => el.classList.add('is-in-view'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in-view');
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.14,
      rootMargin: '0px 0px -36px 0px',
    }
  );

  targets.forEach((el, idx) => {
    el.classList.add('scroll-reveal');
    if (el.classList.contains('seal-slot')) {
      const siblingIndex = Array.from(el.parentElement?.children ?? []).indexOf(el);
      el.style.transitionDelay = `${Math.max(0, siblingIndex) * 90}ms`;
    } else if (el.classList.contains('parent-column')) {
      el.style.transitionDelay = idx % 2 === 0 ? '60ms' : '160ms';
    }
    observer.observe(el);
  });
}

function init(): void {
  // Bind bundled watercolor & Gopuram artwork assets
  const gopuramFrame = document.getElementById('gopuramFrame');
  const wideQuery = window.matchMedia('(min-aspect-ratio: 7/10)');

  const syncGopuramArtwork = () => {
    const isWide = wideQuery.matches;
    setImageSrc('gopuramGateImg', isWide ? gopuramGateWideUrl : gopuramGatePortraitUrl);
    gopuramFrame?.classList.toggle('is-wide', isWide);
  };
  syncGopuramArtwork();
  if (typeof wideQuery.addEventListener === 'function') {
    wideQuery.addEventListener('change', syncGopuramArtwork);
  }

  setImageSrc('heroBgImg', heroCoupleBgUrl);
  setImageSrc('mandalaHaloImg', mandalaHaloUrl);
  setImageSrc('tealBgImg', pillarLampBgUrl);
  setImageSrc('aerialMandapamImg', aerialMandapamBgUrl);
  setImageSrc('closingHandsImg', closingHandsBgUrl);

  const audio = new TempleAudio();
  const audioToggle = document.getElementById('audioToggle') as HTMLButtonElement | null;

  // Ambient marigold/jasmine/rose petals, golden sparkles & interactive cursor burst
  const gateCanvas = document.getElementById('gatePetalsCanvas') as HTMLCanvasElement | null;
  const heroCanvas = document.getElementById('heroEmbersCanvas') as HTMLCanvasElement | null;
  const bodyAmbientCanvas = document.getElementById('bodyAmbientCanvas') as HTMLCanvasElement | null;
  const globalSparkleCanvas = document.getElementById('globalSparkleCanvas') as HTMLCanvasElement | null;
  let gateParticles: AmbientController = gateCanvas
    ? startAmbientParticles(gateCanvas, 'petals')
    : { stop: () => {}, burst: () => {} };
  const heroParticles: AmbientController = heroCanvas
    ? startAmbientParticles(heroCanvas, 'hero')
    : { stop: () => {}, burst: () => {} };
  let bodyParticles: AmbientController = { stop: () => {}, burst: () => {} };
  if (globalSparkleCanvas) {
    startInteractiveSparkles(globalSparkleCanvas);
  }

  // Gate open / replay logic
  const gate = document.getElementById('templeGate');
  const openSealBtn = document.getElementById('openSealBtn');
  const replayGateBtn = document.getElementById('replayGateBtn');

  const syncAudioButton = (playing: boolean) => {
    if (!audioToggle) return;
    audioToggle.hidden = false;
    audioToggle.setAttribute('aria-pressed', playing ? 'true' : 'false');
    audioToggle.setAttribute(
      'aria-label',
      playing ? 'Mute background score' : 'Play background score'
    );
  };

  const openGate = () => {
    if (!gate || gate.classList.contains('is-opening')) return;
    gate.classList.add('is-opening');

    // Joyful petal & golden sparkle burst right out of the temple doorway
    gateParticles.burst(0.5, 0.74, 72);

    // Automatically start the background score right as the temple doors swing open
    void audio.unlockAndPlay(true).then(syncAudioButton);

    window.setTimeout(() => {
      document.body.classList.remove('gate-locked');
      heroParticles.burst(0.5, 0.28, 46);
      if (bodyAmbientCanvas) {
        bodyParticles.stop();
        bodyParticles = startAmbientParticles(bodyAmbientCanvas, 'body');
        bodyParticles.burst(0.5, 0.16, 28);
      }
    }, 1050);

    window.setTimeout(() => {
      gate.classList.add('is-open');
      gateParticles.stop();
    }, 1480);

    window.setTimeout(() => {
      gate.classList.add('is-hidden');
    }, 2280);
  };

  openSealBtn?.addEventListener('click', openGate);

  replayGateBtn?.addEventListener('click', () => {
    if (!gate) return;
    window.scrollTo({ top: 0, behavior: 'auto' });
    audio.stopAndReset();
    syncAudioButton(false);
    bodyParticles.stop();
    bodyParticles = { stop: () => {}, burst: () => {} };
    gate.classList.remove('is-hidden', 'is-open', 'is-opening');
    document.body.classList.add('gate-locked');
    if (gateCanvas) {
      gateParticles = startAmbientParticles(gateCanvas, 'petals');
    }
  });

  audioToggle?.addEventListener('click', () => {
    void audio.toggleMute().then((muted) => {
      syncAudioButton(!muted);
    });
  });

  // Add to Calendar modal (opens Google Calendar directly; optional .ics download inside)
  const calendarModal = document.getElementById('calendarModal');
  const calendarCloseBtn = document.getElementById('calendarCloseBtn');
  const closeCalendarModal = () => {
    if (calendarModal) calendarModal.hidden = true;
  };

  document.getElementById('calendarBtn')?.addEventListener('click', () => {
    if (calendarModal) {
      calendarModal.hidden = false;
      calendarCloseBtn?.focus();
    }
  });
  calendarCloseBtn?.addEventListener('click', closeCalendarModal);
  calendarModal?.addEventListener('click', (e) => {
    if (e.target === calendarModal) closeCalendarModal();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && calendarModal && !calendarModal.hidden) {
      closeCalendarModal();
    }
  });
  document.getElementById('downloadIcsBtn')?.addEventListener('click', downloadWeddingIcs);

  // Scroll progress, live countdown & staggered scroll reveals
  setupScrollProgress();
  startCountdown();
  setupScrollReveals();

  // Gentle celebratory petal & golden sparkle bloom when reaching the closing hands finale
  const closingHandsWrap = document.querySelector<HTMLElement>('.closing-hands-art-wrap');
  if (
    closingHandsWrap &&
    typeof IntersectionObserver !== 'undefined' &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    let closingBloomed = false;
    const closingObs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && !closingBloomed) {
          closingBloomed = true;
          bodyParticles.burst(0.5, 0.52, 34);
          closingObs.disconnect();
        }
      },
      { threshold: 0.35 }
    );
    closingObs.observe(closingHandsWrap);
  }

  // Scratch-off gold countdown seals & celebratory confetti
  const confettiCanvas = document.getElementById('confettiCanvas') as HTMLCanvasElement | null;
  const confetti = confettiCanvas ? new GoldConfettiShower(confettiCanvas) : null;
  const scratchHint = document.getElementById('scratchHint');
  const revealAllBtn = document.getElementById('revealAllBtn');
  const sealHandles: ScratchSealHandle[] = [];
  let revealedCount = 0;

  const onSealRevealed = () => {
    revealedCount += 1;
    if (!audio.getMuted()) {
      audio.playBellChime();
    }
    if (revealedCount >= 4) {
      confetti?.burst(145);
      if (scratchHint) {
        scratchHint.textContent = 'Every auspicious moment unveiled';
      }
      if (revealAllBtn) {
        revealAllBtn.hidden = true;
      }
    } else {
      confetti?.burst(26);
    }
  };

  ['scratchDays', 'scratchHours', 'scratchMinutes', 'scratchSeconds'].forEach((id) => {
    const canvas = document.getElementById(id) as HTMLCanvasElement | null;
    if (!canvas) return;
    const disc = canvas.closest('.seal-disc');
    const handle = createScratchSeal(canvas, () => {
      disc?.classList.add('is-revealed-pop');
      onSealRevealed();
    });
    sealHandles.push(handle);

    canvas.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handle.reveal();
      }
    });
  });

  revealAllBtn?.addEventListener('click', () => {
    sealHandles.forEach((handle) => handle.reveal());
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
