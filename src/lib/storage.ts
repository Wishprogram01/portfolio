import fs from 'node:fs/promises';
import path from 'node:path';
import { neon } from '@neondatabase/serverless';
import type { PortfolioContent } from '../types/portfolio.js';

export const DEFAULT_PORTFOLIO_CONTENT: PortfolioContent = {
  profile: {
    name: 'Muhd Darwisy Amsyar',
    role: 'Web Developer',
    school: 'Diploma Komputeran, Semester 2 (current), Kolej Vokasional Sungai Petani 1',
    bio: 'I love exploring new technology.',
    photoUrl: '/src/assets/images/hero_developer_portrait_1796561352064.jpg',
  },
  techStack: [
    { id: 'tech-html', name: 'HTML', category: 'Frontend' },
    { id: 'tech-css', name: 'CSS', category: 'Frontend' },
    { id: 'tech-js', name: 'JavaScript', category: 'Frontend' },
    { id: 'tech-php', name: 'PHP', category: 'Backend' },
    { id: 'tech-java', name: 'Java', category: 'Backend' },
    { id: 'tech-mysql', name: 'MySQL', category: 'Database' },
    { id: 'tech-rust', name: 'Rust', category: 'Systems' },
    { id: 'tech-laravel', name: 'Laravel', category: 'Framework' },
    { id: 'tech-nextjs', name: 'Next.js', category: 'Framework' },
  ],
  projects: [],
  certificates: [],
  contacts: {
    email: '',
    github: '',
    linkedin: '',
    instagram: '',
    whatsapp: '',
  },
};

const DATA_DIR = path.resolve(process.cwd(), 'data');
const CONTENT_FILE = path.join(DATA_DIR, 'content.json');
const ADMIN_AUTH_FILE = path.join(DATA_DIR, '.admin-auth.json');

let pgInitialized = false;

export function getStorageMode(): 'postgres' | 'local-json' {
  return process.env.DATABASE_URL?.trim() ? 'postgres' : 'local-json';
}

function getSqlClient() {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) return null;
  return neon(url);
}

async function ensurePostgresTable(): Promise<void> {
  if (pgInitialized) return;
  const sql = getSqlClient();
  if (!sql) return;

  await sql`
    CREATE TABLE IF NOT EXISTS portfolio_store (
      key TEXT PRIMARY KEY,
      value JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  pgInitialized = true;
}

function normalizeLoadedContent(raw: unknown): PortfolioContent {
  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_PORTFOLIO_CONTENT);
  }
  const obj = raw as Partial<PortfolioContent>;
  return {
    profile: {
      name: obj.profile?.name ?? DEFAULT_PORTFOLIO_CONTENT.profile.name,
      role: obj.profile?.role ?? DEFAULT_PORTFOLIO_CONTENT.profile.role,
      school: obj.profile?.school ?? DEFAULT_PORTFOLIO_CONTENT.profile.school,
      bio: obj.profile?.bio ?? DEFAULT_PORTFOLIO_CONTENT.profile.bio,
      photoUrl: obj.profile?.photoUrl ?? DEFAULT_PORTFOLIO_CONTENT.profile.photoUrl,
    },
    techStack: Array.isArray(obj.techStack)
      ? obj.techStack
      : structuredClone(DEFAULT_PORTFOLIO_CONTENT.techStack),
    projects: Array.isArray(obj.projects) ? obj.projects : [],
    certificates: Array.isArray(obj.certificates) ? obj.certificates : [],
    contacts: {
      email: obj.contacts?.email ?? '',
      github: obj.contacts?.github ?? '',
      linkedin: obj.contacts?.linkedin ?? '',
      instagram: obj.contacts?.instagram ?? '',
      whatsapp: obj.contacts?.whatsapp ?? '',
    },
  };
}

async function atomicWriteJson(targetPath: string, data: unknown): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tempPath = `${targetPath}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tempPath, JSON.stringify(data, null, 2) + '\n', 'utf8');
  await fs.rename(tempPath, targetPath);
}

export async function readPortfolioContent(): Promise<PortfolioContent> {
  const sql = getSqlClient();
  if (sql) {
    await ensurePostgresTable();
    const rows = await sql`
      SELECT value FROM portfolio_store WHERE key = 'portfolio_content' LIMIT 1
    `;
    if (rows.length > 0 && rows[0]?.value) {
      return normalizeLoadedContent(rows[0].value);
    }
    const seed = structuredClone(DEFAULT_PORTFOLIO_CONTENT);
    await sql`
      INSERT INTO portfolio_store (key, value, updated_at)
      VALUES ('portfolio_content', ${JSON.stringify(seed)}::jsonb, NOW())
      ON CONFLICT (key) DO NOTHING
    `;
    return seed;
  }

  try {
    const raw = await fs.readFile(CONTENT_FILE, 'utf8');
    return normalizeLoadedContent(JSON.parse(raw));
  } catch {
    const seed = structuredClone(DEFAULT_PORTFOLIO_CONTENT);
    try {
      await atomicWriteJson(CONTENT_FILE, seed);
    } catch {
      // Read-only filesystem fallback if local dir isn't writable
    }
    return seed;
  }
}

export async function writePortfolioContent(content: PortfolioContent): Promise<PortfolioContent> {
  const normalized = normalizeLoadedContent(content);
  const sql = getSqlClient();
  if (sql) {
    await ensurePostgresTable();
    await sql`
      INSERT INTO portfolio_store (key, value, updated_at)
      VALUES ('portfolio_content', ${JSON.stringify(normalized)}::jsonb, NOW())
      ON CONFLICT (key) DO UPDATE
      SET value = EXCLUDED.value, updated_at = NOW()
    `;
    return normalized;
  }

  await atomicWriteJson(CONTENT_FILE, normalized);
  return normalized;
}

export async function readClaimedAdminHash(): Promise<string | null> {
  const sql = getSqlClient();
  if (sql) {
    await ensurePostgresTable();
    const rows = await sql`
      SELECT value FROM portfolio_store WHERE key = 'admin_auth_hash' LIMIT 1
    `;
    const hash = rows[0]?.value?.passwordHash;
    return typeof hash === 'string' && hash.includes(':') ? hash : null;
  }

  try {
    const raw = await fs.readFile(ADMIN_AUTH_FILE, 'utf8');
    const parsed = JSON.parse(raw) as { passwordHash?: unknown };
    return typeof parsed.passwordHash === 'string' && parsed.passwordHash.includes(':')
      ? parsed.passwordHash
      : null;
  } catch {
    return null;
  }
}

export async function saveClaimedAdminHashOnce(passwordHash: string): Promise<boolean> {
  const sql = getSqlClient();
  if (sql) {
    await ensurePostgresTable();
    const inserted = await sql`
      INSERT INTO portfolio_store (key, value, updated_at)
      VALUES ('admin_auth_hash', ${JSON.stringify({ passwordHash })}::jsonb, NOW())
      ON CONFLICT (key) DO NOTHING
      RETURNING key
    `;
    return inserted.length > 0;
  }

  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    const handle = await fs.open(ADMIN_AUTH_FILE, 'wx');
    try {
      await handle.writeFile(JSON.stringify({ passwordHash }, null, 2) + '\n', 'utf8');
    } finally {
      await handle.close();
    }
    return true;
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === 'EEXIST') {
      return false;
    }
    throw err;
  }
}
