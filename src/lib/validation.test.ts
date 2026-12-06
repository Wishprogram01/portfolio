import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildSafeSocialHref,
  detectImageExtension,
  getActiveContacts,
  isSafeExternalUrl,
  isSafeImageUrl,
  validateCertificateInput,
  validateContactsInput,
  validateProfileInput,
  validateProjectInput,
} from './validation';

test('URL validators allow https/http and reject javascript/data schemes', () => {
  assert.equal(isSafeExternalUrl('https://github.com/darwisy'), true);
  assert.equal(isSafeExternalUrl('http://example.com'), true);
  assert.equal(isSafeExternalUrl(''), true);
  assert.equal(isSafeExternalUrl('javascript:alert(1)'), false);
  assert.equal(isSafeExternalUrl('data:text/html,<script>alert(1)</script>'), false);

  assert.equal(isSafeImageUrl('/uploads/photo-123.png'), true);
  assert.equal(isSafeImageUrl('/src/assets/images/hero.jpg'), true);
  assert.equal(isSafeImageUrl('/uploads/../secret.json'), false);
  assert.equal(isSafeImageUrl('javascript:alert(1)'), false);
});

test('validateProfileInput rejects empty required fields and accepts valid profile', () => {
  const invalid = validateProfileInput({ name: '', role: 'Web Developer' });
  assert.equal(invalid.ok, false);

  const valid = validateProfileInput({
    name: 'Muhd Darwisy Amsyar',
    role: 'Web Developer',
    school: 'Diploma Komputeran, Semester 2, Kolej Vokasional Sungai Petani 1',
    bio: 'I love exploring new technology.',
    photoUrl: '/uploads/profile-1.png',
  });
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.equal(valid.data.name, 'Muhd Darwisy Amsyar');
  }
});

test('validateProjectInput parses comma-separated tags and blocks unsafe URLs', () => {
  const okRes = validateProjectInput({
    title: 'Portfolio App',
    description: 'Built with TypeScript and Postgres.',
    techTags: 'Next.js, Laravel, MySQL',
    imageUrl: '/uploads/p1.jpg',
    liveUrl: 'https://example.vercel.app',
    githubUrl: 'https://github.com/user/repo',
  });
  assert.equal(okRes.ok, true);
  if (okRes.ok) {
    assert.deepEqual(okRes.data.techTags, ['Next.js', 'Laravel', 'MySQL']);
  }

  const badUrl = validateProjectInput({
    title: 'Bad Link',
    description: 'Attempts unsafe protocol',
    liveUrl: 'javascript:alert(1)',
  });
  assert.equal(badUrl.ok, false);
});

test('validateCertificateInput requires title, issuer, and date', () => {
  const missingDate = validateCertificateInput({
    title: 'Web Dev Cert',
    issuer: 'KVSP1',
    date: '',
  });
  assert.equal(missingDate.ok, false);

  const valid = validateCertificateInput({
    title: 'Web Dev Cert',
    issuer: 'KVSP1',
    date: 'Dec 2026',
    imageUrl: '',
  });
  assert.equal(valid.ok, true);
});

test('getActiveContacts returns only filled links with safe normalized hrefs', () => {
  const result = getActiveContacts({
    email: 'darwisy@example.com',
    github: 'darwisy-dev',
    linkedin: '',
    instagram: '@darwisy.code',
    whatsapp: '+60 12-345 6789',
  });

  assert.equal(result.length, 4);
  assert.equal(result[0].href, 'mailto:darwisy@example.com');
  assert.equal(result[1].href, 'https://github.com/darwisy-dev');
  assert.equal(result[2].href, 'https://instagram.com/darwisy.code');
  assert.equal(result[3].href, 'https://wa.me/60123456789');

  assert.equal(buildSafeSocialHref('github', 'javascript:alert(1)'), null);

  const badEmail = validateContactsInput({
    email: 'not-an-email',
    github: '',
    linkedin: '',
    instagram: '',
    whatsapp: '',
  });
  assert.equal(badEmail.ok, false);
});

test('detectImageExtension verifies real image headers and rejects SVG/text', () => {
  const pngHeader = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
  const jpgHeader = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
  const svgText = new TextEncoder().encode('<svg onload=alert(1)></svg>');

  assert.deepEqual(detectImageExtension(pngHeader), { ext: 'png', mime: 'image/png' });
  assert.deepEqual(detectImageExtension(jpgHeader), { ext: 'jpg', mime: 'image/jpeg' });
  assert.equal(detectImageExtension(svgText), null);
});
