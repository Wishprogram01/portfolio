import { useEffect, useId, useRef, useState } from 'react';

export interface FolderPreviewCard {
  id: string;
  title: string;
  subtitle: string;
  imageUrl?: string;
  accent?: 'light' | 'blue' | 'slate' | 'cream';
  items?: string[];
}

interface GlassFolderCardProps {
  count: number;
  label: string;
  cards: FolderPreviewCard[];
  emptyMessage: string;
  onExploreAll: () => void;
}

const ACCENT_STYLES: Record<NonNullable<FolderPreviewCard['accent']>, string> = {
  cream: 'bg-[#FAF3E8] text-zinc-900 border-amber-200/80',
  light: 'bg-white text-zinc-950 border-zinc-200',
  blue: 'bg-[#1D64EC] text-white border-blue-400/50',
  slate: 'bg-[#F4F6FA] text-zinc-950 border-slate-200',
};

export function GlassFolderCard({
  count,
  label,
  cards,
  emptyMessage,
  onExploreAll,
}: GlassFolderCardProps) {
  const uid = useId().replace(/:/g, '');
  const rootRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
        setIsOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const previewCards: FolderPreviewCard[] =
    cards.length > 0
      ? cards.slice(0, 4)
      : [
          {
            id: `${uid}-empty-1`,
            title: emptyMessage,
            subtitle: `Add ${label.toLowerCase()} via /admin`,
            accent: 'slate',
          },
          {
            id: `${uid}-empty-2`,
            title: label,
            subtitle: emptyMessage,
            accent: 'light',
          },
        ];

  const total = previewCards.length;
  const mid = (total - 1) / 2;

  return (
    <div
      ref={rootRef}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`relative mx-auto w-full max-w-[360px] pt-10 select-none ${
        isOpen || menuOpen ? 'z-30' : hovered ? 'z-20' : 'z-10'
      }`}
    >
      {/* Hidden SVG clipPaths for exact notched folder front pocket */}
      <svg aria-hidden="true" className="pointer-events-none absolute h-0 w-0">
        <defs>
          <clipPath id={`gf-front-clip-${uid}`} clipPathUnits="objectBoundingBox">
            <path d="M 0,0.11 C 0,0.03 0.03,0 0.085,0 L 0.30,0 C 0.355,0 0.385,0.02 0.415,0.085 L 0.455,0.165 C 0.48,0.205 0.51,0.215 0.56,0.215 L 0.915,0.215 C 0.97,0.215 1,0.245 1,0.32 L 1,0.89 C 1,0.965 0.965,1 0.915,1 L 0.085,1 C 0.035,1 0,0.965 0,0.89 Z" />
          </clipPath>
        </defs>
      </svg>

      {/* Main Folder Container */}
      <div className="relative h-[250px] w-full">
        {/* 1. Back Folder Layer (top-right notched silhouette matching reference) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 360 250"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full drop-shadow-[0_20px_40px_rgba(0,0,0,0.55)]"
        >
          <defs>
            <linearGradient id={`gf-back-fill-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#525866" stopOpacity="0.62" />
              <stop offset="35%" stopColor="#1B1F2B" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#070A12" stopOpacity="0.96" />
            </linearGradient>
            <linearGradient id={`gf-back-rim-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgba(255,255,255,0.42)" />
              <stop offset="50%" stopColor="rgba(255,255,255,0.16)" />
              <stop offset="100%" stopColor="rgba(255,255,255,0.08)" />
            </linearGradient>
          </defs>
          <path
            d="M 28,248 L 332,248 C 347,248 358,237 358,222 L 358,28 C 358,13 347,2 332,2 L 194,2 C 179,2 170,8 161,20 L 146,38 C 138,48 128,52 114,52 L 28,52 C 13,52 2,63 2,78 L 2,222 C 2,237 13,248 28,248 Z"
            fill={`url(#gf-back-fill-${uid})`}
            stroke={`url(#gf-back-rim-${uid})`}
            strokeWidth="1.4"
          />
        </svg>

        {/* 2. Stacked Preview Cards inside the folder */}
        <div
          className="absolute inset-x-5 top-10 bottom-5 z-10 cursor-pointer"
          onClick={() => {
            if (menuOpen) {
              setMenuOpen(false);
              return;
            }
            setIsOpen((prev) => !prev);
          }}
        >
          {previewCards.map((card, idx) => {
            const depthFromFront = total - 1 - idx;
            const offsetFromMid = idx - mid;

            let translateY = 26 + idx * 8;
            let translateX = 0;
            let rotate = 0;
            let scale = 0.9 + idx * 0.028;

            if (isOpen) {
              // Image 4: Dramatic high fanned pop-out above the folder
              translateY = -108 + idx * 24;
              translateX = offsetFromMid * 10;
              rotate = -6 + idx * 4.2;
              scale = 0.96 + idx * 0.022;
            } else if (hovered || menuOpen) {
              // Image 2 & Image 3: Smooth hover lift & subtle fan peeking out
              translateY = -24 + idx * 11;
              translateX = offsetFromMid * 4;
              rotate = -2.2 + idx * 1.6;
              scale = 0.93 + idx * 0.025;
            }

            const accentClass = ACCENT_STYLES[card.accent ?? 'light'];
            const isDarkEmpty = cards.length === 0;

            return (
              <div
                key={card.id}
                style={{
                  transform: `translate3d(${translateX}px, ${translateY}px, 0) rotate(${rotate}deg) scale(${scale})`,
                  zIndex: idx + 1,
                  transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
                }}
                className={`absolute inset-x-0 top-0 h-[156px] overflow-hidden rounded-xl border shadow-[0_12px_28px_rgba(0,0,0,0.42)] transition-[transform,filter] duration-500 will-change-transform ${
                  isDarkEmpty
                    ? 'border-white/15 bg-[#161B29] text-zinc-200'
                    : accentClass
                } ${
                  isOpen || hovered || menuOpen
                    ? 'brightness-100'
                    : depthFromFront === 0
                      ? 'brightness-75'
                      : 'brightness-60'
                }`}
              >
                {card.imageUrl ? (
                  <img
                    src={card.imageUrl}
                    alt={card.title}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full flex-col justify-between p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate font-display text-sm font-bold">
                          {card.title}
                        </p>
                        <p
                          className={`mt-0.5 truncate text-[11px] ${
                            card.accent === 'blue'
                              ? 'text-blue-100'
                              : isDarkEmpty
                                ? 'text-zinc-400'
                                : 'text-zinc-500'
                          }`}
                        >
                          {card.subtitle}
                        </p>
                      </div>
                      <span
                        aria-hidden="true"
                        className={`h-2 w-2 shrink-0 rounded-full ${
                          card.accent === 'blue'
                            ? 'bg-white/70'
                            : isDarkEmpty
                              ? 'bg-blue-400/50'
                              : 'bg-blue-600/80'
                        }`}
                      />
                    </div>

                    {card.items && card.items.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {card.items.map((tech) => (
                          <span
                            key={tech}
                            className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-medium ${
                              card.accent === 'blue'
                                ? 'bg-white/15 text-white'
                                : 'bg-zinc-900/8 text-zinc-800'
                            }`}
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <div className="space-y-1.5 opacity-35">
                        <div className="h-1.5 w-4/5 rounded-full bg-current" />
                        <div className="h-1.5 w-3/5 rounded-full bg-current" />
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* 3. Front Translucent Frosted Glass Pocket (top-left notched silhouette matching reference) */}
        <div
          onClick={() => {
            if (menuOpen) {
              setMenuOpen(false);
              return;
            }
            setIsOpen((prev) => !prev);
          }}
          style={{
            clipPath: `url(#gf-front-clip-${uid})`,
            transform: isOpen
              ? 'perspective(900px) rotateX(-7deg) translateY(4px)'
              : hovered
                ? 'perspective(900px) rotateX(-3deg) translateY(1px)'
                : 'perspective(900px) rotateX(0deg) translateY(0px)',
            transformOrigin: 'bottom center',
            transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className="absolute inset-x-0 bottom-0 z-20 h-[182px] cursor-pointer bg-gradient-to-b from-white/[0.11] via-[#0B0F1A]/68 to-[#05070E]/92 backdrop-blur-[6px] transition-transform duration-500"
        />

        {/* Crisp glass rim outline matching front notched silhouette */}
        <svg
          aria-hidden="true"
          viewBox="0 0 360 182"
          preserveAspectRatio="none"
          style={{
            transform: isOpen
              ? 'perspective(900px) rotateX(-7deg) translateY(4px)'
              : hovered
                ? 'perspective(900px) rotateX(-3deg) translateY(1px)'
                : 'perspective(900px) rotateX(0deg) translateY(0px)',
            transformOrigin: 'bottom center',
            transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[182px] w-full transition-transform duration-500"
        >
          <path
            d="M 2,20 C 2,7 12,2 30,2 L 108,2 C 128,2 138,6 149,16 L 164,30 C 173,37 183,39 201,39 L 330,39 C 349,39 358,46 358,59 L 358,162 C 358,175 347,180 330,180 L 30,180 C 12,180 2,175 2,162 Z"
            fill="none"
            stroke="rgba(255,255,255,0.28)"
            strokeWidth="1.35"
          />
        </svg>

        {/* 4. Bottom HUD overlay (count + label + ••• context trigger) */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex items-end justify-between px-6 pb-5">
          <div>
            <p className="font-display text-3xl leading-none font-bold tracking-tight text-white tabular-nums">
              {count}
            </p>
            <p className="mt-1 text-sm font-semibold text-zinc-200">{label}</p>
          </div>

          <div className="pointer-events-auto relative">
            <button
              type="button"
              aria-label={`Folder actions for ${label}`}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              onClick={(e) => {
                e.stopPropagation();
                setMenuOpen((prev) => !prev);
              }}
              className={`flex h-12 w-12 cursor-pointer items-center justify-center rounded-2xl border bg-[#1B1E28]/85 text-white backdrop-blur-md transition-all duration-200 hover:bg-[#252A38] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 ${
                isOpen || menuOpen
                  ? 'border-blue-500 ring-2 ring-blue-500/45'
                  : 'border-white/15'
              }`}
            >
              <span className="flex items-center gap-[3px]" aria-hidden="true">
                <span className="h-[7px] w-[7px] rounded-full border-[1.6px] border-white/90" />
                <span className="h-[7px] w-[7px] rounded-full border-[1.6px] border-white/90" />
                <span className="h-[7px] w-[7px] rounded-full border-[1.6px] border-white/90" />
              </span>
            </button>

            {/* Context Popover Menu matching Image 2 ("Open folder" + "Explore All ...") */}
            {menuOpen && (
              <div
                role="menu"
                aria-label={`${label} folder menu`}
                onClick={(e) => e.stopPropagation()}
                className="absolute right-0 bottom-14 z-50 w-52 rounded-2xl border border-white/15 bg-[#1B1D24]/95 p-1.5 text-left shadow-[0_18px_42px_rgba(0,0,0,0.7)] backdrop-blur-xl"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setIsOpen((prev) => !prev);
                    setMenuOpen(false);
                  }}
                  className="flex min-h-10 w-full cursor-pointer items-center rounded-xl px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-white/12"
                >
                  {isOpen ? 'Close folder' : 'Open folder'}
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    setIsOpen(false);
                    onExploreAll();
                  }}
                  className="flex min-h-10 w-full cursor-pointer items-center rounded-xl px-3.5 py-2 text-sm font-medium text-zinc-200 transition-colors hover:bg-white/12 hover:text-white"
                >
                  Explore All {label}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
