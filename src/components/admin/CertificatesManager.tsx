import { Folder, FolderCheck, Pencil, Plus, Trash2, Upload, X } from 'lucide-react';
import { type ChangeEvent, type FormEvent, useState } from 'react';
import {
  createCertificate,
  deleteCertificate,
  updateCertificate,
  uploadImageFile,
} from '../../lib/api';
import type { Certificate, PortfolioContent } from '../../types/portfolio';

interface CertificatesManagerProps {
  certificates: Certificate[];
  onUpdated: (content: PortfolioContent) => void;
}

export function CertificatesManager({
  certificates,
  onUpdated,
}: CertificatesManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [issuer, setIssuer] = useState('');
  const [date, setDate] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [showInFolder, setShowInFolder] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  function resetForm() {
    setEditingId(null);
    setTitle('');
    setIssuer('');
    setDate('');
    setImageUrl('');
    setShowInFolder(false);
  }

  function startEdit(cert: Certificate) {
    setEditingId(cert.id);
    setTitle(cert.title);
    setIssuer(cert.issuer);
    setDate(cert.date);
    setImageUrl(cert.imageUrl);
    setShowInFolder(Boolean(cert.showInFolder));
    setStatus(null);
  }

  async function handleImageUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setStatus(null);
    setUploading(true);
    try {
      const uploaded = await uploadImageFile(file, 'certificates');
      setImageUrl(uploaded.url);
      setStatus({ type: 'success', text: 'Certificate image uploaded.' });
    } catch (err) {
      setStatus({
        type: 'error',
        text: err instanceof Error ? err.message : 'Image upload failed.',
      });
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus(null);

    if (!title.trim() || !issuer.trim() || !date.trim()) {
      setStatus({ type: 'error', text: 'Title, issuer, and date are required.' });
      return;
    }

    const payload = {
      title: title.trim(),
      issuer: issuer.trim(),
      date: date.trim(),
      imageUrl: imageUrl.trim(),
      showInFolder,
    };

    setSaving(true);
    try {
      if (editingId) {
        const updated = await updateCertificate(editingId, payload);
        onUpdated(updated);
        setStatus({ type: 'success', text: 'Certificate updated.' });
      } else {
        const { content } = await createCertificate(payload);
        onUpdated(content);
        setStatus({ type: 'success', text: 'Certificate added.' });
      }
      resetForm();
    } catch (err) {
      setStatus({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to save certificate.',
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleFolder(cert: Certificate) {
    setStatus(null);
    setTogglingId(cert.id);
    try {
      const nextValue = !cert.showInFolder;
      const updated = await updateCertificate(cert.id, {
        title: cert.title,
        issuer: cert.issuer,
        date: cert.date,
        imageUrl: cert.imageUrl,
        showInFolder: nextValue,
      });
      onUpdated(updated);
      setStatus({
        type: 'success',
        text: nextValue
          ? `${cert.title} pinned to Certificates folder.`
          : `${cert.title} removed from Certificates folder.`,
      });
    } catch (err) {
      setStatus({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to update folder visibility.',
      });
    } finally {
      setTogglingId(null);
    }
  }

  async function handleDelete(cert: Certificate) {
    setStatus(null);
    try {
      const updated = await deleteCertificate(cert.id);
      onUpdated(updated);
      if (editingId === cert.id) resetForm();
      setStatus({ type: 'success', text: `Deleted ${cert.title}.` });
    } catch (err) {
      setStatus({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to delete certificate.',
      });
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-xl font-bold text-zinc-950">Certificates</h2>
        <p className="mt-1 text-sm text-zinc-600">
          Add verified course completions, competition certificates, and credentials.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-xl border border-zinc-200 bg-zinc-50/70 p-5"
        noValidate
      >
        <div className="flex items-center justify-between">
          <h3 className="font-display text-base font-bold text-zinc-900">
            {editingId ? 'Edit Certificate' : 'New Certificate'}
          </h3>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-zinc-600 hover:text-zinc-950"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              Cancel edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="cert-title" className="block text-sm font-medium text-zinc-800">
              Certificate Title
            </label>
            <input
              id="cert-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Responsive Web Design"
              required
              className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-950 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="cert-issuer" className="block text-sm font-medium text-zinc-800">
              Issuer
            </label>
            <input
              id="cert-issuer"
              type="text"
              value={issuer}
              onChange={(e) => setIssuer(e.target.value)}
              placeholder="e.g. freeCodeCamp"
              required
              className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-950 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="cert-date" className="block text-sm font-medium text-zinc-800">
              Date
            </label>
            <input
              id="cert-date"
              type="text"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              placeholder="e.g. Dec 2026"
              required
              className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-950 focus:border-blue-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-800 hover:bg-zinc-100">
            <Upload className="h-4 w-4" aria-hidden="true" />
            <span>{uploading ? 'Uploading...' : 'Upload Certificate Image'}</span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              onChange={handleImageUpload}
              disabled={uploading}
              className="sr-only"
            />
          </label>

          {imageUrl && (
            <div className="flex items-center gap-3">
              <img
                src={imageUrl}
                alt="Certificate preview"
                referrerPolicy="no-referrer"
                className="h-12 w-18 rounded-md border border-zinc-200 object-cover"
              />
              <button
                type="button"
                onClick={() => setImageUrl('')}
                className="cursor-pointer text-xs font-medium text-zinc-600 hover:text-red-600"
              >
                Remove image
              </button>
            </div>
          )}
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium text-zinc-800">
          <input
            type="checkbox"
            checked={showInFolder}
            onChange={(e) => setShowInFolder(e.target.checked)}
            className="h-4 w-4 rounded border-zinc-300 text-blue-600 focus:ring-blue-500"
          />
          <span>Show in Certificates folder preview (others viewable via the &ldquo;...&rdquo; button)</span>
        </label>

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
            disabled={saving || uploading}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            {saving ? 'Saving...' : editingId ? 'Save Certificate' : 'Add Certificate'}
          </button>
        </div>
      </form>

      {certificates.length === 0 ? (
        <p className="rounded-xl border border-zinc-200 bg-white px-6 py-8 text-center text-sm text-zinc-500">
          No certificates added yet. The public Certificates tab will display &ldquo;Certificates coming soon&rdquo;.
        </p>
      ) : (
        <ul className="divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-white">
          {certificates.map((cert) => (
            <li
              key={cert.id}
              className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center"
            >
              <div className="flex min-w-0 items-center gap-4">
                {cert.imageUrl ? (
                  <img
                    src={cert.imageUrl}
                    alt={cert.title}
                    referrerPolicy="no-referrer"
                    className="h-14 w-20 shrink-0 rounded-lg border border-zinc-200 object-cover"
                  />
                ) : (
                  <div className="flex h-14 w-20 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-100 text-xs text-zinc-400">
                    No image
                  </div>
                )}
                <div className="min-w-0">
                  <p className="truncate font-display text-base font-bold text-zinc-950">
                    {cert.title}
                  </p>
                  <p className="text-xs text-zinc-500">
                    {cert.issuer} · <span className="font-mono tabular-nums">{cert.date}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={togglingId === cert.id}
                  onClick={() => handleToggleFolder(cert)}
                  title={cert.showInFolder ? 'Remove from folder preview' : 'Show in folder preview'}
                  className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors disabled:opacity-60 ${
                    cert.showInFolder
                      ? 'border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100'
                      : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950'
                  }`}
                >
                  {cert.showInFolder ? (
                    <FolderCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Folder className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{cert.showInFolder ? 'In Folder' : 'Folder'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => startEdit(cert)}
                  aria-label={`Edit ${cert.title}`}
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(cert)}
                  aria-label={`Delete ${cert.title}`}
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
