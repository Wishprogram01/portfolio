import { useEffect, useMemo, useRef } from 'react';
import type { Certificate, GalleryPhoto, Project } from '../types/portfolio';
import { TopographicBg } from './TopographicBg';

interface PhotoMontageSectionProps {
  gallery: GalleryPhoto[];
  projects: Project[];
  certificates: Certificate[];
}

interface MontageCard {
  id: string;
  imageUrl: string;
  caption: string;
}

interface SlotPreset {
  /** Base horizontal offset in vw from center at mid-flight */
  xVw: number;
  /** Base vertical offset in vh from center at mid-flight */
  yVh: number;
  /** Resting card tilt in degrees */
  rotate: number;
  /** Slight size multiplier for visual variety */
  sizeScale: number;
}

const SLOT_PRESETS: SlotPreset[] = [
  { xVw: -22, yVh: 16, rotate: -5, sizeScale: 1.0 },
  { xVw: 10, yVh: -14, rotate: 4, sizeScale: 1.06 },
  { xVw: 26, yVh: 12, rotate: -3, sizeScale: 0.96 },
  { xVw: -16, yVh: -16, rotate: 6, sizeScale: 0.94 },
  { xVw: 22, yVh: -12, rotate: -4, sizeScale: 1.02 },
  { xVw: -26, yVh: 4, rotate: 5, sizeScale: 0.98 },
  { xVw: 4, yVh: 20, rotate: -6, sizeScale: 1.04 },
  { xVw: -8, yVh: -20, rotate: 3, sizeScale: 0.96 },
  { xVw: 28, yVh: 18, rotate: 5, sizeScale: 0.92 },
  { xVw: -20, yVh: -6, rotate: -4, sizeScale: 1.05 },
  { xVw: 14, yVh: 16, rotate: 6, sizeScale: 0.95 },
  { xVw: -4, yVh: 10, rotate: -3, sizeScale: 1.02 },
];

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

export function PhotoMontageSection({
  gallery,
  projects,
  certificates,
}: PhotoMontageSectionProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);

  const cards = useMemo<MontageCard[]>(() => {
    if (gallery.length > 0) {
      return gallery.map((item) => ({
        id: item.id,
        imageUrl: item.imageUrl,
        caption: item.caption || 'Portfolio moment',
      }));
    }

    const fallback: MontageCard[] = [];
    for (const project of projects) {
      if (project.imageUrl?.trim()) {
        fallback.push({
          id: `proj-${project.id}`,
          imageUrl: project.imageUrl,
          caption: project.title,
        });
      }
    }
    for (const cert of certificates) {
      if (cert.imageUrl?.trim()) {
        fallback.push({
          id: `cert-${cert.id}`,
          imageUrl: cert.imageUrl,
          caption: cert.title,
        });
      }
    }
    return fallback.slice(0, 12);
  }, [gallery, projects, certificates]);

  useEffect(() => {
    if (cards.length === 0) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let targetProgress = 0;
    let currentProgress = 0;

    const computeTarget = () => {
      const el = sectionRef.current;
      if (!el) return 0;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      return clamp01(-rect.top / scrollable);
    };

    const applyProgress = (p: number) => {
      const count = cards.length;
      const windowSpan = Math.min(0.58, Math.max(0.32, 1.4 / Math.max(2, count)));
      const maxStart = Math.max(0.01, 1 - windowSpan);

      for (let i = 0; i < count; i++) {
        const node = cardRefs.current[i];
        if (!node) continue;

        const preset = SLOT_PRESETS[i % SLOT_PRESETS.length];
        const start = count === 1 ? 0.05 : (i / (count - 1)) * maxStart;
        const localP = (p - start) / windowSpan;

        if (localP <= -0.05 || localP >= 1.05) {
          node.style.opacity = '0';
          node.style.transform = `translate3d(-50%, -50%, 0) scale(0.2)`;
          node.style.zIndex = '1';
          continue;
        }

        const t = clamp01(localP);
        // Smooth ease-in-out curve for Z-depth fly-through feel
        const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

        // Emerge from deep center, expand outward, then fly past viewer edges
        const spread = 0.22 + eased * 1.68;
        const x = preset.xVw * spread;
        const y = preset.yVh * spread;
        const scale = (0.32 + eased * 1.32) * preset.sizeScale;
        const rotate = preset.rotate * (0.65 + eased * 0.6);

        const fadeIn = clamp01(t / 0.24);
        const fadeOut = 1 - clamp01((t - 0.72) / 0.28);
        const opacity = Math.max(0, Math.min(1, fadeIn * fadeOut));

        node.style.opacity = opacity.toFixed(3);
        node.style.transform = `translate3d(calc(-50% + ${x.toFixed(2)}vw), calc(-50% + ${y.toFixed(2)}vh), 0) scale(${scale.toFixed(3)}) rotate(${rotate.toFixed(2)}deg)`;
        node.style.zIndex = String(Math.round(10 + eased * 40));
      }
    };

    const tick = () => {
      rafId = 0;
      targetProgress = computeTarget();

      if (prefersReducedMotion) {
        currentProgress = targetProgress;
        applyProgress(currentProgress);
        return;
      }

      const diff = targetProgress - currentProgress;
      if (Math.abs(diff) < 0.0005) {
        currentProgress = targetProgress;
        applyProgress(currentProgress);
        return;
      }

      currentProgress += diff * 0.28;
      applyProgress(currentProgress);
      rafId = window.requestAnimationFrame(tick);
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    currentProgress = computeTarget();
    applyProgress(currentProgress);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [cards]);

  if (cards.length === 0) {
    return null;
  }

  const trackHeightVh = Math.min(420, Math.max(240, cards.length * 44 + 120));

  return (
    <section
      aria-label="Photo moments montage"
      ref={sectionRef}
      style={{ height: `${trackHeightVh}vh` }}
      className="relative w-full bg-white"
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden bg-white">
        <TopographicBg tone="light" />

        <div className="relative z-10 h-full w-full">
          {cards.map((card, idx) => (
            <div
              key={card.id}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              style={{
                left: '50%',
                top: '50%',
                opacity: 0,
                transform: 'translate3d(-50%, -50%, 0) scale(0.2)',
              }}
              className="pointer-events-none absolute aspect-[4/5] w-[190px] overflow-hidden rounded-2xl border border-zinc-200/80 bg-zinc-100 shadow-[0_22px_55px_rgba(15,23,42,0.18)] will-change-transform sm:w-[235px] md:w-[270px]"
            >
              <img
                src={card.imageUrl}
                alt={card.caption}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
