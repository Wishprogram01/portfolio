import { type FormEvent, useEffect, useState } from 'react';
import { saveContacts } from '../../lib/api';
import type { ContactLinks, PortfolioContent } from '../../types/portfolio';

interface ContactsFormProps {
  contacts: ContactLinks;
  onUpdated: (content: PortfolioContent) => void;
}

export function ContactsForm({ contacts, onUpdated }: ContactsFormProps) {
  const [email, setEmail] = useState(contacts.email);
  const [github, setGithub] = useState(contacts.github);
  const [linkedin, setLinkedin] = useState(contacts.linkedin);
  const [instagram, setInstagram] = useState(contacts.instagram);
  const [whatsapp, setWhatsapp] = useState(contacts.whatsapp);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    setEmail(contacts.email);
    setGithub(contacts.github);
    setLinkedin(contacts.linkedin);
    setInstagram(contacts.instagram);
    setWhatsapp(contacts.whatsapp);
  }, [contacts]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus(null);
    setSaving(true);
    try {
      const updated = await saveContacts({
        email: email.trim(),
        github: github.trim(),
        linkedin: linkedin.trim(),
        instagram: instagram.trim(),
        whatsapp: whatsapp.trim(),
      });
      onUpdated(updated);
      setStatus({ type: 'success', text: 'Contact links saved.' });
    } catch (err) {
      setStatus({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to save contact links.',
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      <div>
        <h2 className="font-display text-xl font-bold text-zinc-950">Contact Links</h2>
        <p className="mt-1 text-sm text-zinc-600">
          Only filled fields will appear on the public Contact section. Leave any field empty to hide it.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-email" className="block text-sm font-medium text-zinc-800">
            Email
          </label>
          <input
            id="contact-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-950 focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="contact-github" className="block text-sm font-medium text-zinc-800">
            GitHub (username or URL)
          </label>
          <input
            id="contact-github"
            type="text"
            value={github}
            onChange={(e) => setGithub(e.target.value)}
            placeholder="https://github.com/username"
            className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-950 focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="contact-linkedin" className="block text-sm font-medium text-zinc-800">
            LinkedIn (username or URL)
          </label>
          <input
            id="contact-linkedin"
            type="text"
            value={linkedin}
            onChange={(e) => setLinkedin(e.target.value)}
            placeholder="https://linkedin.com/in/username"
            className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-950 focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="contact-instagram" className="block text-sm font-medium text-zinc-800">
            Instagram (handle or URL)
          </label>
          <input
            id="contact-instagram"
            type="text"
            value={instagram}
            onChange={(e) => setInstagram(e.target.value)}
            placeholder="@username"
            className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-950 focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="contact-whatsapp" className="block text-sm font-medium text-zinc-800">
            WhatsApp (international number or wa.me URL)
          </label>
          <input
            id="contact-whatsapp"
            type="text"
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            placeholder="+60123456789"
            className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-950 focus:border-blue-600 focus:outline-none"
          />
        </div>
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
          disabled={saving}
          className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {saving ? 'Saving...' : 'Save Contact Links'}
        </button>
      </div>
    </form>
  );
}
