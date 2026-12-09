import crypto from 'node:crypto';
import express, { type NextFunction, type Request, type Response } from 'express';
import multer from 'multer';
import {
  buildClearSessionCookieHeader,
  buildSessionCookieHeader,
  createSessionToken,
  getSessionSecret,
  hashPassword,
  isTrustedMutationOrigin,
  parseCookies,
  SESSION_COOKIE_NAME,
  verifyPasswordHash,
  verifyPlainPassword,
  verifySessionToken,
} from '../lib/auth.js';
import {
  getStorageMode,
  readClaimedAdminHash,
  readPortfolioContent,
  saveClaimedAdminHashOnce,
  StorageConfigError,
  writePortfolioContent,
} from '../lib/storage.js';
import {
  getUploadMode,
  LOCAL_UPLOADS_DIR,
  MAX_UPLOAD_BYTES,
  saveUploadedImage,
} from '../lib/uploads.js';
import {
  validateCertificateInput,
  validateContactsInput,
  validateGalleryPhotoInput,
  validateProfileInput,
  validateProjectInput,
  validateTechItemInput,
} from '../lib/validation.js';
import type { AuthStatus } from '../types/portfolio.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_UPLOAD_BYTES, files: 1 },
});

function isAdminAuthenticated(req: Request): boolean {
  const cookies = parseCookies(req.headers.cookie);
  const token = cookies[SESSION_COOKIE_NAME];
  return verifySessionToken(token, getSessionSecret());
}

function checkCsrf(req: Request, res: Response, next: NextFunction): void {
  const trusted = isTrustedMutationOrigin({
    origin: req.headers.origin,
    host: req.headers.host,
    xForwardedHost:
      typeof req.headers['x-forwarded-host'] === 'string'
        ? req.headers['x-forwarded-host']
        : undefined,
    xRequestedWith:
      typeof req.headers['x-requested-with'] === 'string'
        ? req.headers['x-requested-with']
        : undefined,
  });

  if (!trusted) {
    res.status(403).json({ error: 'Cross-site request blocked.' });
    return;
  }
  next();
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  if (!isAdminAuthenticated(req)) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  next();
}

function respondServerError(res: Response, err: unknown, fallbackMessage: string): void {
  if (err instanceof StorageConfigError) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }
  res.status(500).json({ error: fallbackMessage });
}

export function createApp(): express.Express {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  // Serve locally uploaded files safely (local dev fallback)
  app.use(
    '/uploads',
    express.static(LOCAL_UPLOADS_DIR, {
      fallthrough: true,
      index: false,
      setHeaders: (res) => {
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      },
    })
  );

  // Public content endpoint
  app.get('/api/content', async (_req, res) => {
    try {
      const content = await readPortfolioContent();
      res.setHeader('Cache-Control', 'no-store');
      res.json(content);
    } catch (err) {
      console.error('Failed to read portfolio content:', err);
      res.status(500).json({ error: 'Failed to load portfolio content.' });
    }
  });

  // Auth status endpoint
  app.get('/api/auth/status', async (req, res) => {
    try {
      const envPassword = process.env.ADMIN_PASSWORD?.trim();
      const claimedHash = envPassword ? null : await readClaimedAdminHash();
      const passwordSource: AuthStatus['passwordSource'] = envPassword
        ? 'env'
        : claimedHash
          ? 'claimed'
          : 'unconfigured';

      const status: AuthStatus = {
        authenticated: isAdminAuthenticated(req),
        needsSetup: passwordSource === 'unconfigured',
        passwordSource,
        storageMode: getStorageMode(),
        uploadMode: getUploadMode(),
      };
      res.setHeader('Cache-Control', 'no-store');
      res.json(status);
    } catch (err) {
      console.error('Failed to read auth status:', err);
      res.status(500).json({ error: 'Failed to check authentication status.' });
    }
  });

  // First-run admin password setup (locked once ADMIN_PASSWORD env var is set or once claimed)
  app.post('/api/auth/setup', checkCsrf, async (req, res) => {
    try {
      if (process.env.ADMIN_PASSWORD?.trim()) {
        res.status(409).json({ error: 'Admin password is already configured via environment variable.' });
        return;
      }

      const password = typeof req.body?.password === 'string' ? req.body.password : '';
      if (password.length < 8 || password.length > 128) {
        res.status(400).json({ error: 'Password must be between 8 and 128 characters.' });
        return;
      }

      const hashed = hashPassword(password);
      const claimed = await saveClaimedAdminHashOnce(hashed);
      if (!claimed) {
        res.status(409).json({ error: 'Admin password has already been claimed. Please sign in.' });
        return;
      }

      const token = createSessionToken(getSessionSecret());
      res.setHeader('Set-Cookie', buildSessionCookieHeader(token));
      res.json({ ok: true });
    } catch (err) {
      console.error('Admin setup failed:', err);
      respondServerError(res, err, 'Failed to set up admin password.');
    }
  });

  // Admin password login
  app.post('/api/auth/login', checkCsrf, async (req, res) => {
    try {
      const password = typeof req.body?.password === 'string' ? req.body.password : '';
      if (!password) {
        res.status(400).json({ error: 'Password is required.' });
        return;
      }

      const envPassword = process.env.ADMIN_PASSWORD?.trim();
      let valid = false;

      if (envPassword) {
        valid = verifyPlainPassword(password, envPassword);
      } else {
        const claimedHash = await readClaimedAdminHash();
        if (!claimedHash) {
          res.status(400).json({ error: 'Admin password has not been configured yet.' });
          return;
        }
        valid = verifyPasswordHash(password, claimedHash);
      }

      if (!valid) {
        res.status(401).json({ error: 'Incorrect password.' });
        return;
      }

      const token = createSessionToken(getSessionSecret());
      res.setHeader('Set-Cookie', buildSessionCookieHeader(token));
      res.json({ ok: true });
    } catch (err) {
      console.error('Admin login failed:', err);
      res.status(500).json({ error: 'Login failed.' });
    }
  });

  // Admin logout
  app.post('/api/auth/logout', checkCsrf, (_req, res) => {
    res.setHeader('Set-Cookie', buildClearSessionCookieHeader());
    res.json({ ok: true });
  });

  // Protected: Update Profile
  app.put('/api/admin/profile', checkCsrf, requireAdmin, async (req, res) => {
    const validated = validateProfileInput(req.body);
    if (!validated.ok) {
      res.status(400).json({ error: validated.error });
      return;
    }
    try {
      const content = await readPortfolioContent();
      content.profile = validated.data;
      const saved = await writePortfolioContent(content);
      res.json(saved);
    } catch (err) {
      console.error('Profile update failed:', err);
      respondServerError(res, err, 'Failed to save profile.');
    }
  });

  // Protected: Tech Stack CRUD
  app.post('/api/admin/tech-stack', checkCsrf, requireAdmin, async (req, res) => {
    const validated = validateTechItemInput(req.body);
    if (!validated.ok) {
      res.status(400).json({ error: validated.error });
      return;
    }
    try {
      const content = await readPortfolioContent();
      const item = { id: `tech-${crypto.randomUUID()}`, ...validated.data };
      content.techStack.push(item);
      const saved = await writePortfolioContent(content);
      res.status(201).json({ item, content: saved });
    } catch (err) {
      console.error('Add tech failed:', err);
      respondServerError(res, err, 'Failed to add technology.');
    }
  });

  app.put('/api/admin/tech-stack/:id', checkCsrf, requireAdmin, async (req, res) => {
    const validated = validateTechItemInput(req.body);
    if (!validated.ok) {
      res.status(400).json({ error: validated.error });
      return;
    }
    try {
      const content = await readPortfolioContent();
      const idx = content.techStack.findIndex((t) => t.id === req.params.id);
      if (idx === -1) {
        res.status(404).json({ error: 'Technology item not found.' });
        return;
      }
      content.techStack[idx] = { id: content.techStack[idx].id, ...validated.data };
      const saved = await writePortfolioContent(content);
      res.json(saved);
    } catch (err) {
      console.error('Update tech failed:', err);
      respondServerError(res, err, 'Failed to update technology.');
    }
  });

  app.delete('/api/admin/tech-stack/:id', checkCsrf, requireAdmin, async (req, res) => {
    try {
      const content = await readPortfolioContent();
      const before = content.techStack.length;
      content.techStack = content.techStack.filter((t) => t.id !== req.params.id);
      if (content.techStack.length === before) {
        res.status(404).json({ error: 'Technology item not found.' });
        return;
      }
      const saved = await writePortfolioContent(content);
      res.json(saved);
    } catch (err) {
      console.error('Delete tech failed:', err);
      respondServerError(res, err, 'Failed to delete technology.');
    }
  });

  // Protected: Projects CRUD
  app.post('/api/admin/projects', checkCsrf, requireAdmin, async (req, res) => {
    const validated = validateProjectInput(req.body);
    if (!validated.ok) {
      res.status(400).json({ error: validated.error });
      return;
    }
    try {
      const content = await readPortfolioContent();
      const project = {
        id: `proj-${crypto.randomUUID()}`,
        ...validated.data,
        createdAt: new Date().toISOString(),
      };
      content.projects.unshift(project);
      const saved = await writePortfolioContent(content);
      res.status(201).json({ project, content: saved });
    } catch (err) {
      console.error('Create project failed:', err);
      respondServerError(res, err, 'Failed to create project.');
    }
  });

  app.put('/api/admin/projects/:id', checkCsrf, requireAdmin, async (req, res) => {
    const validated = validateProjectInput(req.body);
    if (!validated.ok) {
      res.status(400).json({ error: validated.error });
      return;
    }
    try {
      const content = await readPortfolioContent();
      const idx = content.projects.findIndex((p) => p.id === req.params.id);
      if (idx === -1) {
        res.status(404).json({ error: 'Project not found.' });
        return;
      }
      content.projects[idx] = {
        ...content.projects[idx],
        ...validated.data,
      };
      const saved = await writePortfolioContent(content);
      res.json(saved);
    } catch (err) {
      console.error('Update project failed:', err);
      respondServerError(res, err, 'Failed to update project.');
    }
  });

  app.delete('/api/admin/projects/:id', checkCsrf, requireAdmin, async (req, res) => {
    try {
      const content = await readPortfolioContent();
      const before = content.projects.length;
      content.projects = content.projects.filter((p) => p.id !== req.params.id);
      if (content.projects.length === before) {
        res.status(404).json({ error: 'Project not found.' });
        return;
      }
      const saved = await writePortfolioContent(content);
      res.json(saved);
    } catch (err) {
      console.error('Delete project failed:', err);
      respondServerError(res, err, 'Failed to delete project.');
    }
  });

  // Protected: Certificates CRUD
  app.post('/api/admin/certificates', checkCsrf, requireAdmin, async (req, res) => {
    const validated = validateCertificateInput(req.body);
    if (!validated.ok) {
      res.status(400).json({ error: validated.error });
      return;
    }
    try {
      const content = await readPortfolioContent();
      const certificate = {
        id: `cert-${crypto.randomUUID()}`,
        ...validated.data,
        createdAt: new Date().toISOString(),
      };
      content.certificates.unshift(certificate);
      const saved = await writePortfolioContent(content);
      res.status(201).json({ certificate, content: saved });
    } catch (err) {
      console.error('Create certificate failed:', err);
      respondServerError(res, err, 'Failed to create certificate.');
    }
  });

  app.put('/api/admin/certificates/:id', checkCsrf, requireAdmin, async (req, res) => {
    const validated = validateCertificateInput(req.body);
    if (!validated.ok) {
      res.status(400).json({ error: validated.error });
      return;
    }
    try {
      const content = await readPortfolioContent();
      const idx = content.certificates.findIndex((c) => c.id === req.params.id);
      if (idx === -1) {
        res.status(404).json({ error: 'Certificate not found.' });
        return;
      }
      content.certificates[idx] = {
        ...content.certificates[idx],
        ...validated.data,
      };
      const saved = await writePortfolioContent(content);
      res.json(saved);
    } catch (err) {
      console.error('Update certificate failed:', err);
      respondServerError(res, err, 'Failed to update certificate.');
    }
  });

  app.delete('/api/admin/certificates/:id', checkCsrf, requireAdmin, async (req, res) => {
    try {
      const content = await readPortfolioContent();
      const before = content.certificates.length;
      content.certificates = content.certificates.filter((c) => c.id !== req.params.id);
      if (content.certificates.length === before) {
        res.status(404).json({ error: 'Certificate not found.' });
        return;
      }
      const saved = await writePortfolioContent(content);
      res.json(saved);
    } catch (err) {
      console.error('Delete certificate failed:', err);
      respondServerError(res, err, 'Failed to delete certificate.');
    }
  });

  // Protected: Gallery Montage CRUD
  app.post('/api/admin/gallery', checkCsrf, requireAdmin, async (req, res) => {
    const validated = validateGalleryPhotoInput(req.body);
    if (!validated.ok) {
      res.status(400).json({ error: validated.error });
      return;
    }
    try {
      const content = await readPortfolioContent();
      const photo = {
        id: `gal-${crypto.randomUUID()}`,
        ...validated.data,
        createdAt: new Date().toISOString(),
      };
      content.gallery.push(photo);
      const saved = await writePortfolioContent(content);
      res.status(201).json({ photo, content: saved });
    } catch (err) {
      console.error('Create gallery photo failed:', err);
      respondServerError(res, err, 'Failed to add gallery photo.');
    }
  });

  app.delete('/api/admin/gallery/:id', checkCsrf, requireAdmin, async (req, res) => {
    try {
      const content = await readPortfolioContent();
      const before = content.gallery.length;
      content.gallery = content.gallery.filter((g) => g.id !== req.params.id);
      if (content.gallery.length === before) {
        res.status(404).json({ error: 'Gallery photo not found.' });
        return;
      }
      const saved = await writePortfolioContent(content);
      res.json(saved);
    } catch (err) {
      console.error('Delete gallery photo failed:', err);
      respondServerError(res, err, 'Failed to delete gallery photo.');
    }
  });

  // Protected: Update Contact Links
  app.put('/api/admin/contacts', checkCsrf, requireAdmin, async (req, res) => {
    const validated = validateContactsInput(req.body);
    if (!validated.ok) {
      res.status(400).json({ error: validated.error });
      return;
    }
    try {
      const content = await readPortfolioContent();
      content.contacts = validated.data;
      const saved = await writePortfolioContent(content);
      res.json(saved);
    } catch (err) {
      console.error('Contacts update failed:', err);
      respondServerError(res, err, 'Failed to save contact links.');
    }
  });

  // Protected: Upload Image (Vercel Blob or local public/uploads fallback)
  app.post(
    '/api/admin/upload',
    checkCsrf,
    requireAdmin,
    (req, res, next) => {
      upload.single('file')(req, res, (err) => {
        if (err) {
          const message =
            err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE'
              ? 'Image exceeds the 5MB size limit.'
              : 'Invalid file upload.';
          res.status(400).json({ error: message });
          return;
        }
        next();
      });
    },
    async (req, res) => {
      try {
        if (!req.file?.buffer) {
          res.status(400).json({ error: 'Please select an image file to upload.' });
          return;
        }
        const folderParam = req.body?.folder;
        const folder =
          folderParam === 'profile' || folderParam === 'certificates' || folderParam === 'gallery'
            ? folderParam
            : 'projects';
        const result = await saveUploadedImage(req.file.buffer, folder);
        res.status(201).json(result);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Image upload failed.';
        res.status(400).json({ error: message });
      }
    }
  );

  return app;
}
