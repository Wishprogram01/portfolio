import { Trash2, Upload } from 'lucide-react';
import { type ChangeEvent, useState } from 'react';
import { createGalleryPhoto, deleteGalleryPhoto, uploadImageFile } from '../../lib/api';
import type { GalleryPhoto, PortfolioContent } from '../../types/portfolio';

interface GalleryManagerProps {
  gallery: GalleryPhoto[];
  onUpdated: (content: PortfolioContent) => void;
}

export function GalleryManager({ gallery, onUpdated }: GalleryManagerProps) {
  const [caption, setCaption] = useState('');
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  async function handleFileUpload(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    setStatus(null);
    setUploading(true);
    let latestContent: PortfolioContent | null = null;
    let uploadedCount = 0;

    try {
      for (const file of files) {
        const uploaded = await uploadImageFile(file, 'gallery');
        const fallbackCaption =
          files.length === 1 && caption.trim()
            ? caption.trim()
            : file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').slice(0, 120);
        const { content } = await createGalleryPhoto({
          imageUrl: uploaded.url,
          caption: fallbackCaption,
        });
        latestContent = content;
        uploadedCount += 1;
      }

      if (latestContent) {
        onUpdated(latestContent);
      }
      setCaption('');
      setStatus({
        type: 'success',
        text:
          uploadedCount === 1
            ? 'Photo added to scroll montage.'
            : `${uploadedCount} photos added to scroll montage.`,
      });
    } catch (err) {
      if (latestContent) {
        onUpdated(latestContent);
      }
      setStatus({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to upload gallery photo.',
      });
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  async function handleDelete(photo: GalleryPhoto) {
    setStatus(null);
    setDeletingId(photo.id);
    try {
      const updated = await deleteGalleryPhoto(photo.id);
      onUpdated(updated);
      setStatus({ type: 'success', text: 'Photo removed from montage.' });
    } catch (err) {
      setStatus({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to delete photo.',
      });
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-xl font-bold text-zinc-950">Photo Montage</h2>
        <p className="mt-1 text-sm text-zinc-600">
          Upload photos that zoom smoothly through the 3D scroll montage right before your Contact
          section. You can select multiple photos at once.
        </p>
      </div>

      <div className="flex flex-col gap-4 rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label htmlFor="gallery-caption" className="block text-sm font-medium text-zinc-800">
            Caption (optional, for single upload)
          </label>
          <input
            id="gallery-caption"
            type="text"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="e.g. Hackathon Team 2026"
            className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-950 focus:border-blue-600 focus:outline-none"
          />
        </div>

        <label className="inline-flex min-h-10.5 cursor-pointer items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700">
          <Upload className="h-4 w-4" aria-hidden="true" />
          <span>{uploading ? 'Uploading...' : 'Upload Photos'}</span>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            multiple
            onChange={handleFileUpload}
            disabled={uploading}
            className="sr-only"
          />
        </label>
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

      {gallery.length === 0 ? (
        <p className="rounded-xl border border-zinc-200 bg-white px-6 py-8 text-center text-sm text-zinc-500">
          No montage photos uploaded yet. Upload 4–8 photos for the best 3D scroll effect.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {gallery.map((photo) => (
            <div
              key={photo.id}
              className="group relative overflow-hidden rounded-xl border border-zinc-200 bg-white"
            >
              <div className="aspect-[4/5] w-full overflow-hidden bg-zinc-100">
                <img
                  src={photo.imageUrl}
                  alt={photo.caption || 'Montage photo'}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex items-center justify-between gap-2 px-3 py-2">
                <p className="truncate text-xs font-medium text-zinc-700">
                  {photo.caption || 'Untitled'}
                </p>
                <button
                  type="button"
                  disabled={deletingId === photo.id}
                  onClick={() => handleDelete(photo)}
                  aria-label={`Delete ${photo.caption || 'photo'}`}
                  className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-zinc-200 text-zinc-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
