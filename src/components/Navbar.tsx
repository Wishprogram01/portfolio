import { useEffect, useState } from 'react';

const NAV_ITEMS = [
  { id: 'Home', label: 'Home' },
  { id: 'About', label: 'About' },
  { id: 'Portfolio', label: 'Portfolio' },
  { id: 'Contact', label: 'Contact' },
] as const;

export function Navbar() {
  const [activeId, setActiveId] = useState<string>('Home');
  const [onLightSection, setOnLightSection] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const lightCanvasEl = document.getElementById('Portfolio-content');
      if (lightCanvasEl) {
        const rect = lightCanvasEl.getBoundingClientRect();
        setOnLightSection(rect.top <= 90);
      }

      const nearBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 48;
      if (nearBottom) {
        setActiveId('Contact');
        return;
      }

      const scrollOffset = window.scrollY + 260;
      let current = 'Home';
      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (el && el.offsetTop <= scrollOffset) {
          current = item.id;
        }
      }
      setActiveId(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header className="pointer-events-none fixed top-0 right-0 left-0 z-50 flex justify-center px-3 pt-5 md:pt-6">
      <nav
        aria-label="Primary navigation"
        className={`pointer-events-auto relative flex items-center gap-1 rounded-full px-2 py-1.5 backdrop-blur-md transition-[background-color,box-shadow,border-color] duration-300 sm:gap-2 sm:px-2.5 sm:py-2 ${
          onLightSection
            ? 'border border-zinc-200/90 bg-white/95 text-zinc-900 shadow-[0_10px_30px_rgba(0,0,0,0.10)]'
            : 'border border-white/15 bg-slate-950/40 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_8px_24px_rgba(0,0,0,0.32)]'
        }`}
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeId === item.id;
          return (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={`relative flex min-h-9 items-center rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:px-5 sm:py-2 sm:text-sm ${
                isActive
                  ? 'bg-blue-600 text-white shadow-[0_4px_16px_rgba(37,99,235,0.45)]'
                  : onLightSection
                    ? 'text-zinc-700 hover:text-zinc-950'
                    : 'text-zinc-200 hover:text-white'
              }`}
            >
              {item.label}
            </a>
          );
        })}
      </nav>
    </header>
  );
}
