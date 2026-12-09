import { useCallback, useEffect, useState } from 'react';
import { AdminPage } from './components/AdminPage';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { HeroAbout, type PortfolioTab } from './components/HeroAbout';
import { Navbar } from './components/Navbar';
import { ParallaxHero } from './components/ParallaxHero';
import { PhotoMontageSection } from './components/PhotoMontageSection';
import { PortfolioSection } from './components/PortfolioSection';
import { fetchPortfolioContent } from './lib/api';
import { useSmoothScroll } from './lib/useSmoothScroll';
import type { PortfolioContent } from './types/portfolio';

function isAdminPath(pathname: string): boolean {
  return pathname === '/admin' || pathname.startsWith('/admin/');
}

export default function App() {
  const [pathname, setPathname] = useState<string>(() => window.location.pathname);
  const [content, setContent] = useState<PortfolioContent | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [portfolioTab, setPortfolioTab] = useState<PortfolioTab>('projects');
  const isAdmin = isAdminPath(pathname);

  useSmoothScroll(!isAdmin && Boolean(content));

  const loadContent = useCallback(async () => {
    setError(null);
    try {
      const data = await fetchPortfolioContent();
      setContent(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load portfolio.');
    }
  }, []);

  useEffect(() => {
    loadContent();
  }, [loadContent]);

  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((nextPath: string) => {
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    setPathname(nextPath);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleSelectPortfolioTab = useCallback((tab: PortfolioTab) => {
    setPortfolioTab(tab);
    const el = document.getElementById('Portfolio-content');
    el?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#030712] px-6 text-center text-white">
        <h1 className="font-display text-2xl font-bold">Unable to load portfolio</h1>
        <p className="mt-2 text-sm text-zinc-400">{error}</p>
        <button
          type="button"
          onClick={loadContent}
          className="mt-6 cursor-pointer rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!content) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#030712] text-sm text-zinc-400">
        Loading portfolio...
      </div>
    );
  }

  if (isAdminPath(pathname)) {
    return (
      <AdminPage
        content={content}
        onContentUpdated={setContent}
        onBackToSite={() => navigate('/')}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#030712] text-white">
      <Navbar />
      <main>
        <ParallaxHero heroImageUrl={content.profile.heroImageUrl} />
        <HeroAbout
          profile={content.profile}
          techStack={content.techStack}
          projects={content.projects}
          certificates={content.certificates}
          onSelectPortfolioTab={handleSelectPortfolioTab}
        />
        <PortfolioSection
          activeTab={portfolioTab}
          onTabChange={setPortfolioTab}
          projects={content.projects}
          certificates={content.certificates}
          techStack={content.techStack}
        />
        <PhotoMontageSection
          gallery={content.gallery}
          projects={content.projects}
          certificates={content.certificates}
        />
        <ContactSection contacts={content.contacts} />
      </main>
      <Footer
        ownerName={content.profile.name}
        onNavigateAdmin={() => navigate('/admin')}
      />
    </div>
  );
}
