import { ArrowLeft, LogOut } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { fetchAuthStatus, logoutAdmin } from '../lib/api';
import type { AuthStatus, PortfolioContent } from '../types/portfolio';
import { AdminAuthGate } from './admin/AdminAuthGate';
import { CertificatesManager } from './admin/CertificatesManager';
import { ContactsForm } from './admin/ContactsForm';
import { GalleryManager } from './admin/GalleryManager';
import { ProfileForm } from './admin/ProfileForm';
import { ProjectsManager } from './admin/ProjectsManager';
import { TechStackManager } from './admin/TechStackManager';

interface AdminPageProps {
  content: PortfolioContent;
  onContentUpdated: (content: PortfolioContent) => void;
  onBackToSite: () => void;
}

type AdminTab = 'profile' | 'stack' | 'projects' | 'certificates' | 'gallery' | 'contacts';

const ADMIN_TABS: Array<{ id: AdminTab; label: string }> = [
  { id: 'profile', label: 'Profile' },
  { id: 'stack', label: 'My Skill' },
  { id: 'projects', label: 'Projects' },
  { id: 'certificates', label: 'Certificates' },
  { id: 'gallery', label: 'Photo Montage' },
  { id: 'contacts', label: 'Contact Links' },
];

export function AdminPage({
  content,
  onContentUpdated,
  onBackToSite,
}: AdminPageProps) {
  const [authStatus, setAuthStatus] = useState<AuthStatus | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>('profile');
  const [loggingOut, setLoggingOut] = useState(false);

  const loadAuth = useCallback(async () => {
    setAuthError(null);
    try {
      const status = await fetchAuthStatus();
      setAuthStatus(status);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to verify session.');
    }
  }, []);

  useEffect(() => {
    loadAuth();
  }, [loadAuth]);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await logoutAdmin();
      await loadAuth();
    } finally {
      setLoggingOut(false);
    }
  }

  if (authError) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#030712] px-6 text-center text-white">
        <p className="text-sm text-red-300">{authError}</p>
        <div className="mt-4 flex gap-3">
          <button
            type="button"
            onClick={loadAuth}
            className="cursor-pointer rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Retry
          </button>
          <button
            type="button"
            onClick={onBackToSite}
            className="cursor-pointer rounded-lg border border-white/15 px-4 py-2 text-sm font-medium text-zinc-300 hover:text-white"
          >
            Back to portfolio
          </button>
        </div>
      </div>
    );
  }

  if (!authStatus) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#030712] text-sm text-zinc-400">
        Checking session...
      </div>
    );
  }

  if (!authStatus.authenticated) {
    return (
      <AdminAuthGate
        authStatus={authStatus}
        onAuthenticated={loadAuth}
        onBackToSite={onBackToSite}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-zinc-950">
      <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-6">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 text-sm font-medium text-zinc-600 whitespace-nowrap hover:text-zinc-950"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              View Site
            </button>
            <span aria-hidden="true" className="text-zinc-300">
              /
            </span>
            <h1 className="font-display text-base font-bold text-zinc-950 whitespace-nowrap">
              Admin Panel
            </h1>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-800 whitespace-nowrap transition-colors hover:bg-zinc-100 disabled:opacity-60"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            {loggingOut ? 'Logging out...' : 'Log Out'}
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10">
        <div
          role="tablist"
          aria-label="Admin sections"
          className="flex flex-wrap gap-1.5 rounded-xl border border-zinc-200 bg-white p-1.5 shadow-xs"
        >
          {ADMIN_TABS.map((tab) => {
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-10 cursor-pointer rounded-lg px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                  isSelected
                    ? 'bg-blue-600 text-white'
                    : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="mt-6 rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs sm:p-8">
          {activeTab === 'profile' && (
            <ProfileForm profile={content.profile} onUpdated={onContentUpdated} />
          )}
          {activeTab === 'stack' && (
            <TechStackManager techStack={content.techStack} onUpdated={onContentUpdated} />
          )}
          {activeTab === 'projects' && (
            <ProjectsManager projects={content.projects} onUpdated={onContentUpdated} />
          )}
          {activeTab === 'certificates' && (
            <CertificatesManager
              certificates={content.certificates}
              onUpdated={onContentUpdated}
            />
          )}
          {activeTab === 'gallery' && (
            <GalleryManager gallery={content.gallery} onUpdated={onContentUpdated} />
          )}
          {activeTab === 'contacts' && (
            <ContactsForm contacts={content.contacts} onUpdated={onContentUpdated} />
          )}
        </div>
      </main>
    </div>
  );
}
