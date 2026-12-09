import { RotateCcw, Trash2, Upload } from 'lucide-react';
import { type ChangeEvent, type FormEvent, useEffect, useState } from 'react';
import { saveProfile, uploadImageFile } from '../../lib/api';
import type { PortfolioContent, Profile } from '../../types/portfolio';

const DEFAULT_HERO_IMAGE_URL = '/src/assets/images/hero_twilight_mountains_1796563364490.jpg';

interface ProfileFormProps {
  profile: Profile;
  onUpdated: (content: PortfolioContent) => void;
}

export function ProfileForm({ profile, onUpdated }: ProfileFormProps) {
  const [name, setName] = useState(profile.name);
  const [role, setRole] = useState(profile.role);
  const [school, setSchool] = useState(profile.school);
  const [bio, setBio] = useState(profile.bio);
  const [photoUrl, setPhotoUrl] = useState(profile.photoUrl);
  const [heroImageUrl, setHeroImageUrl] = useState(profile.heroImageUrl || DEFAULT_HERO_IMAGE_URL);
  const [uploading, setUploading] = useState(false);
  const [uploadingHero, setUploadingHero] = useState(false);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    setName(profile.name);
    setRole(profile.role);
    setSchool(profile.school);
    setBio(profile.bio);
    setPhotoUrl(profile.photoUrl);
    setHeroImageUrl(profile.heroImageUrl || DEFAULT_HERO_IMAGE_URL);
  }, [profile]);

  async function handlePhotoUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setStatus(null);
    setUploading(true);
    try {
      const uploaded = await uploadImageFile(file, 'profile');
      setPhotoUrl(uploaded.url);
      setStatus({ type: 'success', text: 'Photo uploaded. Click Save Profile to apply.' });
    } catch (err) {
      setStatus({
        type: 'error',
        text: err instanceof Error ? err.message : 'Photo upload failed.',
      });
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  async function handleHeroUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setStatus(null);
    setUploadingHero(true);
    try {
      const uploaded = await uploadImageFile(file, 'profile');
      setHeroImageUrl(uploaded.url);
      setStatus({ type: 'success', text: 'Hero background uploaded. Click Save Profile to apply.' });
    } catch (err) {
      setStatus({
        type: 'error',
        text: err instanceof Error ? err.message : 'Hero background upload failed.',
      });
    } finally {
      setUploadingHero(false);
      e.target.value = '';
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus(null);
    if (!name.trim() || !role.trim()) {
      setStatus({ type: 'error', text: 'Name and role are required.' });
      return;
    }

    setSaving(true);
    try {
      const updated = await saveProfile({
        name: name.trim(),
        role: role.trim(),
        school: school.trim(),
        bio: bio.trim(),
        photoUrl: photoUrl.trim(),
        heroImageUrl: heroImageUrl.trim(),
      });
      onUpdated(updated);
      setStatus({ type: 'success', text: 'Profile saved.' });
    } catch (err) {
      setStatus({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to save profile.',
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      <div>
        <h2 className="font-display text-xl font-bold text-zinc-950">Profile Details</h2>
        <p className="mt-1 text-sm text-zinc-600">
          Update the details displayed in your public Hero and About section.
        </p>
      </div>

      {/* Photo uploader */}
      <div className="flex flex-col gap-4 rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 sm:flex-row sm:items-center">
        <div className="h-24 w-20 shrink-0 overflow-hidden rounded-lg border border-zinc-200 bg-zinc-900">
          {photoUrl ? (
            <img
              src={photoUrl}
              alt="Profile preview"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-top"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-xs font-medium text-zinc-400">
              No photo
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-100">
            <Upload className="h-4 w-4" aria-hidden="true" />
            <span>{uploading ? 'Uploading...' : 'Upload Photo'}</span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              onChange={handlePhotoUpload}
              disabled={uploading}
              className="sr-only"
            />
          </label>

          {photoUrl && (
            <button
              type="button"
              onClick={() => setPhotoUrl('')}
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm font-medium text-zinc-600 hover:border-red-200 hover:text-red-600"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Remove
            </button>
          )}
          <p className="w-full text-xs text-zinc-500">PNG, JPG, WebP, or GIF up to 5MB.</p>
        </div>
      </div>

      {/* Hero background uploader */}
      <div className="flex flex-col gap-4 rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 sm:flex-row sm:items-center">
        <div className="h-24 w-40 shrink-0 overflow-hidden rounded-lg border border-zinc-200 bg-zinc-900">
          <img
            src={heroImageUrl || DEFAULT_HERO_IMAGE_URL}
            alt="Hero background preview"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-center"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <p className="w-full text-sm font-medium text-zinc-800">Hero Background Image</p>
          <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-100">
            <Upload className="h-4 w-4" aria-hidden="true" />
            <span>{uploadingHero ? 'Uploading...' : 'Upload Hero Image'}</span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              onChange={handleHeroUpload}
              disabled={uploadingHero}
              className="sr-only"
            />
          </label>

          {heroImageUrl !== DEFAULT_HERO_IMAGE_URL && (
            <button
              type="button"
              onClick={() => setHeroImageUrl(DEFAULT_HERO_IMAGE_URL)}
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm font-medium text-zinc-600 hover:border-zinc-300 hover:text-zinc-900"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reset Default
            </button>
          )}
          <p className="w-full text-xs text-zinc-500">
            Landscape image recommended (e.g. 1920x1080). PNG, JPG, WebP, or GIF up to 5MB.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="profile-name" className="block text-sm font-medium text-zinc-800">
            Full Name
          </label>
          <input
            id="profile-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-950 focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="profile-role" className="block text-sm font-medium text-zinc-800">
            Role
          </label>
          <input
            id="profile-role"
            type="text"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            required
            className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-950 focus:border-blue-600 focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label htmlFor="profile-school" className="block text-sm font-medium text-zinc-800">
          Education / School
        </label>
        <input
          id="profile-school"
          type="text"
          value={school}
          onChange={(e) => setSchool(e.target.value)}
          className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-950 focus:border-blue-600 focus:outline-none"
        />
      </div>

      <div>
        <label htmlFor="profile-bio" className="block text-sm font-medium text-zinc-800">
          Bio
        </label>
        <textarea
          id="profile-bio"
          rows={4}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-950 focus:border-blue-600 focus:outline-none"
        />
      </div>

      {status && (
        <p
          role={status.type === 'error' ? 'alert' : 'status'}
          className={`rounded-lg px-3.5 py-2.5 text-sm ${
            status.type === 'error'
              ? 'border border-red-200 bg-red-50 text-red-700'
              : 'border border-emerald-200 bg-emerald-50 text-emerald-800'
          }`}
        >
          {status.text}
        </p>
      )}

      <div>
        <button
          type="submit"
          disabled={saving || uploading || uploadingHero}
          className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </div>
    </form>
  );
}
