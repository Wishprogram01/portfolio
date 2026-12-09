import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { put } from '@vercel/blob';
import { detectImageExtension } from './validation.js';

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5MB
export const LOCAL_UPLOADS_DIR = path.resolve(process.cwd(), 'public', 'uploads');

export function getUploadMode(): 'vercel-blob' | 'local-uploads' {
  return process.env.BLOB_READ_WRITE_TOKEN?.trim() ? 'vercel-blob' : 'local-uploads';
}

export async function saveUploadedImage(
  buffer: Buffer,
  folder: 'profile' | 'projects' | 'certificates' | 'gallery' = 'projects'
): Promise<{ url: string; mode: 'vercel-blob' | 'local-uploads' }> {
  if (!buffer || buffer.length === 0) {
    throw new Error('Uploaded file is empty.');
  }
  if (buffer.length > MAX_UPLOAD_BYTES) {
    throw new Error('Image must be 5MB or smaller.');
  }

  const detected = detectImageExtension(buffer);
  if (!detected) {
    throw new Error('Unsupported image format. Please upload PNG, JPG, WebP, or GIF.');
  }

  const safeFolder = ['profile', 'projects', 'certificates', 'gallery'].includes(folder)
    ? folder
    : 'projects';
  const filename = `${safeFolder}-${crypto.randomUUID()}.${detected.ext}`;

  if (process.env.BLOB_READ_WRITE_TOKEN?.trim()) {
    const blob = await put(`portfolio/${filename}`, buffer, {
      access: 'public',
      contentType: detected.mime,
      addRandomSuffix: true,
    });
    return { url: blob.url, mode: 'vercel-blob' };
  }

  try {
    await fs.mkdir(LOCAL_UPLOADS_DIR, { recursive: true });
    const resolvedTarget = path.resolve(LOCAL_UPLOADS_DIR, filename);
    if (!resolvedTarget.startsWith(LOCAL_UPLOADS_DIR + path.sep)) {
      throw new Error('Invalid upload destination path.');
    }

    await fs.writeFile(resolvedTarget, buffer);
    return { url: `/uploads/${filename}`, mode: 'local-uploads' };
  } catch (err) {
    const code = (err as NodeJS.ErrnoException | null)?.code;
    if (code === 'EROFS' || code === 'EACCES' || code === 'EPERM') {
      throw new Error(
        'Server filesystem is read-only. Connect Vercel Blob (BLOB_READ_WRITE_TOKEN) in Vercel Storage and redeploy to enable image uploads.'
      );
    }
    throw err;
  }
}
