import { ArrowLeft, Lock } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { loginAdmin, setupAdminPassword } from '../../lib/api';
import type { AuthStatus } from '../../types/portfolio';
import { TopographicBg } from '../TopographicBg';

interface AdminAuthGateProps {
  authStatus: AuthStatus;
  onAuthenticated: () => void;
  onBackToSite: () => void;
}

export function AdminAuthGate({
  authStatus,
  onAuthenticated,
  onBackToSite,
}: AdminAuthGateProps) {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const isSetup = authStatus.needsSetup;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!password.trim()) {
      setError('Please enter a password.');
      return;
    }

    if (isSetup) {
      if (password.length < 8) {
        setError('Password must be at least 8 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    }

    setSubmitting(true);
    try {
      if (isSetup) {
        await setupAdminPassword(password);
      } else {
        await loginAdmin(password);
      }
      setPassword('');
      setConfirmPassword('');
      onAuthenticated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-[#030712] px-6 py-12 text-white">
      <TopographicBg tone="dark" />

      <div className="relative z-10 w-full max-w-md">
        <button
          type="button"
          onClick={onBackToSite}
          className="mb-6 inline-flex min-h-10 cursor-pointer items-center gap-2 text-sm font-medium text-zinc-400 transition-colors hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to portfolio
        </button>

        <div className="rounded-2xl border border-white/10 bg-[#0B1222] p-8 shadow-xl">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600/15 text-blue-400">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>

          <h1 className="mt-5 font-display text-2xl font-bold tracking-tight text-white">
            {isSetup ? 'Set Up Admin Password' : 'Admin Sign In'}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-zinc-400">
            {isSetup
              ? 'No ADMIN_PASSWORD environment variable is set yet. Choose an admin password to protect this dashboard.'
              : 'Enter your admin password to manage profile details, tech stack, projects, certificates, and contact links.'}
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <div>
              <label
                htmlFor="admin-password"
                className="block text-sm font-medium text-zinc-200"
              >
                {isSetup ? 'New Password' : 'Password'}
              </label>
              <input
                id="admin-password"
                name="password"
                type="password"
                autoComplete={isSetup ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={isSetup ? 8 : 1}
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#030712] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-blue-500 focus:outline-none"
                placeholder={isSetup ? 'At least 8 characters' : 'Enter admin password'}
              />
            </div>

            {isSetup && (
              <div>
                <label
                  htmlFor="admin-confirm-password"
                  className="block text-sm font-medium text-zinc-200"
                >
                  Confirm Password
                </label>
                <input
                  id="admin-confirm-password"
                  name="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#030712] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-blue-500 focus:outline-none"
                  placeholder="Re-enter password"
                />
              </div>
            )}

            {error && (
              <p
                role="alert"
                className="rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-300"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex min-h-11 w-full cursor-pointer items-center justify-center rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting
                ? isSetup
                  ? 'Creating password...'
                  : 'Signing in...'
                : isSetup
                  ? 'Save Password & Sign In'
                  : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
