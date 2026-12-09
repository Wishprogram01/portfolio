import { Folder, FolderCheck, Pencil, Plus, Trash2, X } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { createTechItem, deleteTechItem, updateTechItem } from '../../lib/api';
import type { PortfolioContent, TechItem } from '../../types/portfolio';

interface TechStackManagerProps {
  techStack: TechItem[];
  onUpdated: (content: PortfolioContent) => void;
}

const SUGGESTED_CATEGORIES = ['Frontend', 'Backend', 'Database', 'Framework', 'Systems', 'Tools'];

export function TechStackManager({ techStack, onUpdated }: TechStackManagerProps) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Frontend');
  const [showInFolder, setShowInFolder] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  function startEdit(item: TechItem) {
    setEditingId(item.id);
    setName(item.name);
    setCategory(item.category);
    setShowInFolder(Boolean(item.showInFolder));
    setStatus(null);
  }

  function cancelEdit() {
    setEditingId(null);
    setName('');
    setCategory('Frontend');
    setShowInFolder(false);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus(null);
    if (!name.trim()) {
      setStatus({ type: 'error', text: 'Skill name is required.' });
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        const updated = await updateTechItem(editingId, {
          name: name.trim(),
          category: category.trim() || 'Skill',
          showInFolder,
        });
        onUpdated(updated);
        setStatus({ type: 'success', text: 'Skill updated.' });
        cancelEdit();
      } else {
        const { content } = await createTechItem({
          name: name.trim(),
          category: category.trim() || 'Skill',
          showInFolder,
        });
        onUpdated(content);
        setStatus({ type: 'success', text: 'Skill added.' });
        setName('');
        setShowInFolder(false);
      }
    } catch (err) {
      setStatus({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to save skill.',
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleFolder(item: TechItem) {
    setStatus(null);
    setTogglingId(item.id);
    try {
      const nextValue = !item.showInFolder;
      const updated = await updateTechItem(item.id, {
        name: item.name,
        category: item.category,
        showInFolder: nextValue,
      });
      onUpdated(updated);
      setStatus({
        type: 'success',
        text: nextValue
          ? `${item.name} pinned to My Skill folder.`
          : `${item.name} removed from My Skill folder.`,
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

  async function handleDelete(item: TechItem) {
    setStatus(null);
    try {
      const updated = await deleteTechItem(item.id);
      onUpdated(updated);
      if (editingId === item.id) cancelEdit();
      setStatus({ type: 'success', text: `Removed ${item.name}.` });
    } catch (err) {
      setStatus({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to delete skill.',
      });
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-xl font-bold text-zinc-950">My Skill</h2>
        <p className="mt-1 text-sm text-zinc-600">
          Add, rename, or remove skills and categories shown on your site.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-4 rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 sm:grid-cols-12 sm:items-end"
        noValidate
      >
        <div className="sm:col-span-5">
          <label htmlFor="tech-name" className="block text-sm font-medium text-zinc-800">
            Skill Name
          </label>
          <input
            id="tech-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. TypeScript, UI Design"
            required
            className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-950 focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div className="sm:col-span-4">
          <label htmlFor="tech-category" className="block text-sm font-medium text-zinc-800">
            Category
          </label>
          <input
            id="tech-category"
            list="tech-category-options"
            type="text"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Frontend"
            className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-950 focus:border-blue-600 focus:outline-none"
          />
          <datalist id="tech-category-options">
            {SUGGESTED_CATEGORIES.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </div>

        <div className="flex gap-2 sm:col-span-3">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-10.5 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            {editingId ? 'Update' : 'Add'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={cancelEdit}
              aria-label="Cancel editing skill"
              className="inline-flex h-10.5 w-10.5 cursor-pointer items-center justify-center rounded-lg border border-zinc-300 bg-white text-zinc-600 hover:bg-zinc-100"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium text-zinc-800 sm:col-span-12">
          <input
            type="checkbox"
            checked={showInFolder}
            onChange={(e) => setShowInFolder(e.target.checked)}
            className="h-4 w-4 rounded border-zinc-300 text-blue-600 focus:ring-blue-500"
          />
          <span>Show in My Skill folder preview (others viewable via the &ldquo;...&rdquo; button)</span>
        </label>
      </form>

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

      {techStack.length === 0 ? (
        <p className="rounded-xl border border-zinc-200 bg-white px-6 py-8 text-center text-sm text-zinc-500">
          No skills added yet.
        </p>
      ) : (
        <ul className="divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-white">
          {techStack.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between gap-4 px-4 py-3"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-zinc-950">{item.name}</p>
                <p className="text-xs text-zinc-500">{item.category}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={togglingId === item.id}
                  onClick={() => handleToggleFolder(item)}
                  title={item.showInFolder ? 'Remove from folder preview' : 'Show in folder preview'}
                  className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors disabled:opacity-60 ${
                    item.showInFolder
                      ? 'border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100'
                      : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950'
                  }`}
                >
                  {item.showInFolder ? (
                    <FolderCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Folder className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{item.showInFolder ? 'In Folder' : 'Folder'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => startEdit(item)}
                  aria-label={`Edit ${item.name}`}
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item)}
                  aria-label={`Delete ${item.name}`}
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
