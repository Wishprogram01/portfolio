import type {
  Certificate,
  ContactLinks,
  GalleryPhoto,
  Profile,
  Project,
  TechItem,
} from '../types/portfolio.js';

export type ValidationResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export function sanitizeText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, maxLength);
}

export function isSafeExternalUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isSafeImageUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/uploads/') || trimmed.startsWith('/src/assets/')) {
    return !trimmed.includes('..') && !trimmed.includes('\\') && /^\/[a-zA-Z0-9/_\-.]+$/.test(trimmed);
  }
  return isSafeExternalUrl(trimmed);
}

export function isValidEmail(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed) && trimmed.length <= 200;
}

export function validateProfileInput(input: unknown): ValidationResult<Profile> {
  if (!input || typeof input !== 'object') {
    return { ok: false, error: 'Invalid profile payload.' };
  }
  const body = input as Record<string, unknown>;
  const name = sanitizeText(body.name, 120);
  const role = sanitizeText(body.role, 120);
  const school = sanitizeText(body.school, 240);
  const bio = sanitizeText(body.bio, 600);
  const photoUrl = sanitizeText(body.photoUrl, 500);
  const heroImageUrl = sanitizeText(body.heroImageUrl, 500);

  if (!name) return { ok: false, error: 'Name is required.' };
  if (!role) return { ok: false, error: 'Role is required.' };
  if (!isSafeImageUrl(photoUrl)) {
    return { ok: false, error: 'Photo URL must be a valid http(s) URL or uploaded image path.' };
  }
  if (!isSafeImageUrl(heroImageUrl)) {
    return { ok: false, error: 'Hero background URL must be a valid http(s) URL or uploaded image path.' };
  }

  return {
    ok: true,
    data: { name, role, school, bio, photoUrl, heroImageUrl },
  };
}

export function validateTechItemInput(input: unknown): ValidationResult<Omit<TechItem, 'id'>> {
  if (!input || typeof input !== 'object') {
    return { ok: false, error: 'Invalid technology payload.' };
  }
  const body = input as Record<string, unknown>;
  const name = sanitizeText(body.name, 60);
  const category = sanitizeText(body.category, 60) || 'Technology';
  const showInFolder = Boolean(body.showInFolder);

  if (!name) return { ok: false, error: 'Technology name is required.' };

  return {
    ok: true,
    data: { name, category, showInFolder },
  };
}

export function parseTechTags(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    return raw
      .map((item) => sanitizeText(item, 40))
      .filter(Boolean)
      .slice(0, 12);
  }
  if (typeof raw === 'string') {
    return raw
      .split(',')
      .map((item) => sanitizeText(item, 40))
      .filter(Boolean)
      .slice(0, 12);
  }
  return [];
}

export function validateProjectInput(
  input: unknown
): ValidationResult<Omit<Project, 'id' | 'createdAt'>> {
  if (!input || typeof input !== 'object') {
    return { ok: false, error: 'Invalid project payload.' };
  }
  const body = input as Record<string, unknown>;
  const title = sanitizeText(body.title, 120);
  const description = sanitizeText(body.description, 1200);
  const techTags = parseTechTags(body.techTags);
  const imageUrl = sanitizeText(body.imageUrl, 500);
  const liveUrl = sanitizeText(body.liveUrl, 500);
  const githubUrl = sanitizeText(body.githubUrl, 500);
  const showInFolder = Boolean(body.showInFolder);

  if (!title) return { ok: false, error: 'Project title is required.' };
  if (!description) return { ok: false, error: 'Project description is required.' };
  if (!isSafeImageUrl(imageUrl)) {
    return { ok: false, error: 'Project image URL must be a valid http(s) URL or uploaded image path.' };
  }
  if (!isSafeExternalUrl(liveUrl)) {
    return { ok: false, error: 'Live URL must start with https:// or http://.' };
  }
  if (!isSafeExternalUrl(githubUrl)) {
    return { ok: false, error: 'GitHub URL must start with https:// or http://.' };
  }

  return {
    ok: true,
    data: { title, description, techTags, imageUrl, liveUrl, githubUrl, showInFolder },
  };
}

export function validateCertificateInput(
  input: unknown
): ValidationResult<Omit<Certificate, 'id' | 'createdAt'>> {
  if (!input || typeof input !== 'object') {
    return { ok: false, error: 'Invalid certificate payload.' };
  }
  const body = input as Record<string, unknown>;
  const title = sanitizeText(body.title, 160);
  const issuer = sanitizeText(body.issuer, 140);
  const date = sanitizeText(body.date, 60);
  const imageUrl = sanitizeText(body.imageUrl, 500);
  const showInFolder = Boolean(body.showInFolder);

  if (!title) return { ok: false, error: 'Certificate title is required.' };
  if (!issuer) return { ok: false, error: 'Issuer is required.' };
  if (!date) return { ok: false, error: 'Date is required.' };
  if (!isSafeImageUrl(imageUrl)) {
    return { ok: false, error: 'Certificate image URL must be a valid http(s) URL or uploaded image path.' };
  }

  return {
    ok: true,
    data: { title, issuer, date, imageUrl, showInFolder },
  };
}

export function validateGalleryPhotoInput(
  input: unknown
): ValidationResult<Omit<GalleryPhoto, 'id' | 'createdAt'>> {
  if (!input || typeof input !== 'object') {
    return { ok: false, error: 'Invalid gallery photo payload.' };
  }
  const body = input as Record<string, unknown>;
  const imageUrl = sanitizeText(body.imageUrl, 500);
  const caption = sanitizeText(body.caption, 140);

  if (!imageUrl) {
    return { ok: false, error: 'Please upload a photo.' };
  }
  if (!isSafeImageUrl(imageUrl)) {
    return { ok: false, error: 'Photo URL must be a valid http(s) URL or uploaded image path.' };
  }

  return {
    ok: true,
    data: { imageUrl, caption },
  };
}

export function validateContactsInput(input: unknown): ValidationResult<ContactLinks> {
  if (!input || typeof input !== 'object') {
    return { ok: false, error: 'Invalid contact links payload.' };
  }
  const body = input as Record<string, unknown>;
  const email = sanitizeText(body.email, 200);
  const github = sanitizeText(body.github, 300);
  const linkedin = sanitizeText(body.linkedin, 300);
  const instagram = sanitizeText(body.instagram, 300);
  const whatsapp = sanitizeText(body.whatsapp, 120);

  if (!isValidEmail(email)) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }
  if (github && !buildSafeSocialHref('github', github)) {
    return { ok: false, error: 'GitHub must be a valid username or https:// URL.' };
  }
  if (linkedin && !buildSafeSocialHref('linkedin', linkedin)) {
    return { ok: false, error: 'LinkedIn must be a valid username or https:// URL.' };
  }
  if (instagram && !buildSafeSocialHref('instagram', instagram)) {
    return { ok: false, error: 'Instagram must be a valid handle or https:// URL.' };
  }
  if (whatsapp && !buildSafeSocialHref('whatsapp', whatsapp)) {
    return { ok: false, error: 'WhatsApp must be a phone number or valid https://wa.me/ URL.' };
  }

  return {
    ok: true,
    data: { email, github, linkedin, instagram, whatsapp },
  };
}

export type ContactPlatform = keyof ContactLinks;

export interface ResolvedContactItem {
  platform: ContactPlatform;
  label: string;
  displayValue: string;
  href: string;
}

export function buildSafeSocialHref(platform: ContactPlatform, rawValue: string): string | null {
  const trimmed = rawValue.trim();
  if (!trimmed) return null;

  if (platform === 'email') {
    return isValidEmail(trimmed) ? `mailto:${trimmed}` : null;
  }

  if (/^https?:\/\//i.test(trimmed)) {
    return isSafeExternalUrl(trimmed) ? trimmed : null;
  }

  // Block any other explicit scheme (e.g. javascript:, data:)
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) {
    return null;
  }

  if (platform === 'whatsapp') {
    const digits = trimmed.replace(/[^\d]/g, '');
    return digits.length >= 7 && digits.length <= 16 ? `https://wa.me/${digits}` : null;
  }

  const handle = trimmed.replace(/^@+/, '').trim();
  if (!/^[a-zA-Z0-9._/-]{1,100}$/.test(handle)) return null;

  if (platform === 'github') return `https://github.com/${handle}`;
  if (platform === 'linkedin') return `https://linkedin.com/in/${handle}`;
  if (platform === 'instagram') return `https://instagram.com/${handle}`;
  return null;
}

function formatContactDisplay(platform: ContactPlatform, rawValue: string): string {
  const trimmed = rawValue.trim();
  if (platform === 'email' || platform === 'whatsapp') return trimmed;
  try {
    if (/^https?:\/\//i.test(trimmed)) {
      const url = new URL(trimmed);
      const path = url.pathname.replace(/^\/+|\/+$/g, '');
      return path ? `@${path.replace(/^in\//, '')}` : url.hostname;
    }
  } catch {
    return trimmed;
  }
  return trimmed.startsWith('@') ? trimmed : `@${trimmed}`;
}

const CONTACT_LABELS: Record<ContactPlatform, string> = {
  email: 'Email',
  github: 'GitHub',
  linkedin: 'LinkedIn',
  instagram: 'Instagram',
  whatsapp: 'WhatsApp',
};

export function getActiveContacts(contacts: ContactLinks): ResolvedContactItem[] {
  const order: ContactPlatform[] = ['email', 'github', 'linkedin', 'instagram', 'whatsapp'];
  const items: ResolvedContactItem[] = [];

  for (const platform of order) {
    const raw = contacts[platform]?.trim() ?? '';
    if (!raw) continue;
    const href = buildSafeSocialHref(platform, raw);
    if (!href) continue;
    items.push({
      platform,
      label: CONTACT_LABELS[platform],
      displayValue: formatContactDisplay(platform, raw),
      href,
    });
  }

  return items;
}

export function detectImageExtension(
  buffer: Uint8Array
): { ext: 'jpg' | 'png' | 'webp' | 'gif'; mime: string } | null {
  if (buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { ext: 'jpg', mime: 'image/jpeg' };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { ext: 'png', mime: 'image/png' };
  }

  // GIF: GIF87a or GIF89a
  if (
    buffer[0] === 0x47 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x38 &&
    (buffer[4] === 0x37 || buffer[4] === 0x39) &&
    buffer[5] === 0x61
  ) {
    return { ext: 'gif', mime: 'image/gif' };
  }

  // WebP: RIFF....WEBP
  if (
    buffer[0] === 0x52 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x46 &&
    buffer[8] === 0x57 &&
    buffer[9] === 0x45 &&
    buffer[10] === 0x42 &&
    buffer[11] === 0x50
  ) {
    return { ext: 'webp', mime: 'image/webp' };
  }

  return null;
}
