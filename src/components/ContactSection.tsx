import {
  ArrowUpRight,
  Github,
  Instagram,
  Linkedin,
  Mail,
  MessageCircle,
} from 'lucide-react';
import { getActiveContacts, type ContactPlatform } from '../lib/validation';
import type { ContactLinks } from '../types/portfolio';
import { TopographicBg } from './TopographicBg';

interface ContactSectionProps {
  contacts: ContactLinks;
}

function ContactIcon({ platform }: { platform: ContactPlatform }) {
  switch (platform) {
    case 'email':
      return <Mail className="h-5 w-5" aria-hidden="true" />;
    case 'github':
      return <Github className="h-5 w-5" aria-hidden="true" />;
    case 'linkedin':
      return <Linkedin className="h-5 w-5" aria-hidden="true" />;
    case 'instagram':
      return <Instagram className="h-5 w-5" aria-hidden="true" />;
    case 'whatsapp':
      return <MessageCircle className="h-5 w-5" aria-hidden="true" />;
  }
}

export function ContactSection({ contacts }: ContactSectionProps) {
  const activeContacts = getActiveContacts(contacts);

  return (
    <section
      id="Contact"
      className="relative overflow-hidden bg-white pt-10 pb-24 text-zinc-950 lg:pt-16 lg:pb-28"
    >
      <TopographicBg tone="light" />

      <div className="relative z-10 mx-auto max-w-6xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-4xl font-bold tracking-tight text-zinc-950 sm:text-5xl">
            Contact Me
          </h2>
          <p className="mt-3 text-base text-zinc-600 [text-wrap:balance]">
            Reach out for web development collaborations, projects, or a quick conversation.
          </p>
        </div>

        {activeContacts.length === 0 ? (
          <div className="mx-auto mt-12 max-w-xl rounded-2xl border border-zinc-100 bg-white px-8 py-12 text-center shadow-[0_12px_36px_rgba(0,0,0,0.07)]">
            <p className="font-display text-lg font-bold text-zinc-900">
              Contact links coming soon
            </p>
            <p className="mt-2 text-sm text-zinc-600">
              Social profiles and email details will appear here once published.
            </p>
          </div>
        ) : (
          <div className="mx-auto mt-12 max-w-xl rounded-2xl border border-zinc-100 bg-white p-7 shadow-[0_12px_36px_rgba(0,0,0,0.07)] sm:p-9">
            <h3 className="font-display text-lg font-bold text-zinc-950">Find Me</h3>
            <ul className="mt-4 divide-y divide-zinc-100">
              {activeContacts.map((item) => {
                const isExternal = item.platform !== 'email';
                return (
                  <li key={item.platform}>
                    <a
                      href={item.href}
                      target={isExternal ? '_blank' : undefined}
                      rel={isExternal ? 'noopener noreferrer' : undefined}
                      className="group flex min-h-16 items-center justify-between gap-4 py-3.5 transition-colors hover:text-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                    >
                      <div className="flex min-w-0 items-center gap-4">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-zinc-950 text-white transition-colors group-hover:bg-blue-600">
                          <ContactIcon platform={item.platform} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-zinc-950 group-hover:text-blue-600">
                            {item.label}
                          </p>
                          <p className="truncate text-sm text-zinc-500">
                            {item.displayValue}
                          </p>
                        </div>
                      </div>
                      <ArrowUpRight
                        className="h-4 w-4 shrink-0 text-zinc-400 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-blue-600"
                        aria-hidden="true"
                      />
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
