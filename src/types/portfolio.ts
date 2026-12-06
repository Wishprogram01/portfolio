export interface Profile {
  name: string;
  role: string;
  school: string;
  bio: string;
  photoUrl: string;
}

export interface TechItem {
  id: string;
  name: string;
  category: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  techTags: string[];
  imageUrl: string;
  liveUrl: string;
  githubUrl: string;
  createdAt: string;
}

export interface Certificate {
  id: string;
  title: string;
  issuer: string;
  date: string;
  imageUrl: string;
  createdAt: string;
}

export interface ContactLinks {
  email: string;
  github: string;
  linkedin: string;
  instagram: string;
  whatsapp: string;
}

export interface PortfolioContent {
  profile: Profile;
  techStack: TechItem[];
  projects: Project[];
  certificates: Certificate[];
  contacts: ContactLinks;
}

export interface AuthStatus {
  authenticated: boolean;
  needsSetup: boolean;
  passwordSource: 'env' | 'claimed' | 'unconfigured';
  storageMode: 'postgres' | 'vercel-blob' | 'local-json';
  uploadMode: 'vercel-blob' | 'local-uploads';
}
