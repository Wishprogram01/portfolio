import type {
  AuthStatus,
  Certificate,
  ContactLinks,
  GalleryPhoto,
  PortfolioContent,
  Profile,
  Project,
  TechItem,
} from '../types/portfolio';

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  headers.set('X-Requested-With', 'fetch');
  if (init?.body && !(init.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(url, {
    ...init,
    credentials: 'include',
    headers,
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      typeof payload?.error === 'string'
        ? payload.error
        : `Request failed with status ${res.status}`;
    throw new Error(message);
  }

  return payload as T;
}

export function fetchPortfolioContent(): Promise<PortfolioContent> {
  return requestJson<PortfolioContent>('/api/content');
}

export function fetchAuthStatus(): Promise<AuthStatus> {
  return requestJson<AuthStatus>('/api/auth/status');
}

export function setupAdminPassword(password: string): Promise<{ ok: true }> {
  return requestJson<{ ok: true }>('/api/auth/setup', {
    method: 'POST',
    body: JSON.stringify({ password }),
  });
}

export function loginAdmin(password: string): Promise<{ ok: true }> {
  return requestJson<{ ok: true }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ password }),
  });
}

export function logoutAdmin(): Promise<{ ok: true }> {
  return requestJson<{ ok: true }>('/api/auth/logout', {
    method: 'POST',
  });
}

export function saveProfile(profile: Profile): Promise<PortfolioContent> {
  return requestJson<PortfolioContent>('/api/admin/profile', {
    method: 'PUT',
    body: JSON.stringify(profile),
  });
}

export function createTechItem(data: Omit<TechItem, 'id'>): Promise<{ item: TechItem; content: PortfolioContent }> {
  return requestJson('/api/admin/tech-stack', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function updateTechItem(id: string, data: Omit<TechItem, 'id'>): Promise<PortfolioContent> {
  return requestJson(`/api/admin/tech-stack/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export function deleteTechItem(id: string): Promise<PortfolioContent> {
  return requestJson(`/api/admin/tech-stack/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export function createProject(
  data: Omit<Project, 'id' | 'createdAt'>
): Promise<{ project: Project; content: PortfolioContent }> {
  return requestJson('/api/admin/projects', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function updateProject(
  id: string,
  data: Omit<Project, 'id' | 'createdAt'>
): Promise<PortfolioContent> {
  return requestJson(`/api/admin/projects/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export function deleteProject(id: string): Promise<PortfolioContent> {
  return requestJson(`/api/admin/projects/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export function createCertificate(
  data: Omit<Certificate, 'id' | 'createdAt'>
): Promise<{ certificate: Certificate; content: PortfolioContent }> {
  return requestJson('/api/admin/certificates', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function updateCertificate(
  id: string,
  data: Omit<Certificate, 'id' | 'createdAt'>
): Promise<PortfolioContent> {
  return requestJson(`/api/admin/certificates/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export function deleteCertificate(id: string): Promise<PortfolioContent> {
  return requestJson(`/api/admin/certificates/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export function createGalleryPhoto(
  data: Omit<GalleryPhoto, 'id' | 'createdAt'>
): Promise<{ photo: GalleryPhoto; content: PortfolioContent }> {
  return requestJson('/api/admin/gallery', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function deleteGalleryPhoto(id: string): Promise<PortfolioContent> {
  return requestJson(`/api/admin/gallery/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export function saveContacts(contacts: ContactLinks): Promise<PortfolioContent> {
  return requestJson<PortfolioContent>('/api/admin/contacts', {
    method: 'PUT',
    body: JSON.stringify(contacts),
  });
}

export function uploadImageFile(
  file: File,
  folder: 'profile' | 'projects' | 'certificates' | 'gallery'
): Promise<{ url: string; mode: 'vercel-blob' | 'local-uploads' }> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('folder', folder);
  return requestJson('/api/admin/upload', {
    method: 'POST',
    body: formData,
  });
}
