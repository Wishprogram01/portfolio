import { Code2, GraduationCap, Layers } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { Certificate, Profile, Project, TechItem } from '../types/portfolio';
import { type FolderPreviewCard, GlassFolderCard } from './GlassFolderCard';
import { TopographicBg } from './TopographicBg';

export type PortfolioTab = 'projects' | 'certificates' | 'stack';

interface HeroAboutProps {
  profile: Profile;
  techStack: TechItem[];
  projects: Project[];
  certificates: Certificate[];
  onSelectPortfolioTab: (tab: PortfolioTab) => void;
}

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

const ACCENT_CYCLE: Array<NonNullable<FolderPreviewCard['accent']>> = [
  'cream',
  'light',
  'blue',
  'slate',
];

export function HeroAbout({
  profile,
  techStack,
  projects,
  certificates,
  onSelectPortfolioTab,
}: HeroAboutProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const showImage = Boolean(profile.photoUrl?.trim()) && !imgFailed;

  const schoolHeadline = profile.school.includes(',')
    ? profile.school.split(',').slice(-1)[0].trim()
    : profile.school;
  const schoolProgram = profile.school.includes(',')
    ? profile.school.split(',').slice(0, -1).join(',').trim()
    : profile.role;

  const projectCards = useMemo<FolderPreviewCard[]>(() => {
    const selected = projects.filter((p) => p.showInFolder);
    const source = selected.length > 0 ? selected : projects;
    return source.slice(0, 4).map((project, idx) => ({
      id: project.id,
      title: project.title,
      subtitle: project.techTags.join(' · ') || 'Web Project',
      imageUrl: project.imageUrl || undefined,
      accent: ACCENT_CYCLE[idx % ACCENT_CYCLE.length],
      items: project.techTags.slice(0, 3),
    }));
  }, [projects]);

  const certificateCards = useMemo<FolderPreviewCard[]>(() => {
    const selected = certificates.filter((c) => c.showInFolder);
    const source = selected.length > 0 ? selected : certificates;
    return source.slice(0, 4).map((cert, idx) => ({
      id: cert.id,
      title: cert.title,
      subtitle: `${cert.issuer} · ${cert.date}`,
      imageUrl: cert.imageUrl || undefined,
      accent: ACCENT_CYCLE[idx % ACCENT_CYCLE.length],
    }));
  }, [certificates]);

  const techStackCards = useMemo<FolderPreviewCard[]>(() => {
    const selected = techStack.filter((item) => item.showInFolder);
    const source = selected.length > 0 ? selected : techStack;
    const grouped = new Map<string, string[]>();
    for (const item of source) {
      const cat = item.category?.trim() || 'Skill';
      const list = grouped.get(cat) ?? [];
      list.push(item.name);
      grouped.set(cat, list);
    }
    return Array.from(grouped.entries())
      .slice(0, 4)
      .map(([category, names], idx) => ({
        id: `stack-group-${category}`,
        title: category,
        subtitle: `${names.length} ${names.length === 1 ? 'skill' : 'skills'}`,
        accent: ACCENT_CYCLE[idx % ACCENT_CYCLE.length],
        items: names,
      }));
  }, [techStack]);

  return (
    <section
      id="About"
      className="relative overflow-hidden bg-[#030712] pt-24 pb-24 text-white lg:pt-28 lg:pb-32"
    >
      <TopographicBg tone="dark" />

      <div className="relative z-10 mx-auto max-w-6xl px-6">
        {/* Centered Section Title */}
        <div className="mb-14 text-center lg:mb-20">
          <h2 className="font-display text-4xl font-bold tracking-tight text-[#f0f0ff] sm:text-5xl lg:text-6xl">
            About Me
          </h2>
        </div>

        {/* Iconic 3-column composition matching ekawahyu-portofolio.vercel.app */}
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-6">
          {/* Left Column: Hi, I'm + Large Name + Blue CTA */}
          <div className="order-2 flex flex-col items-start lg:order-1 lg:col-span-4">
            <span className="font-display text-4xl font-bold tracking-tight text-blue-500 sm:text-5xl lg:text-[54px]">
              Hi, I&apos;m
            </span>
            <h1 className="mt-1 font-display text-4xl leading-[1.06] font-extrabold tracking-tight text-white [text-wrap:balance] sm:text-5xl lg:text-[58px]">
              {profile.name}
            </h1>
            <div className="mt-8">
              <button
                type="button"
                onClick={() => onSelectPortfolioTab('stack')}
                className="inline-flex min-h-12 cursor-pointer items-center gap-2.5 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white whitespace-nowrap shadow-[0_6px_22px_rgba(37,99,235,0.35)] transition-colors duration-150 hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
              >
                <Layers className="h-4 w-4" aria-hidden="true" />
                View My Skill
              </button>
            </div>
          </div>

          {/* Center Column: Borderless floating portrait fading naturally into #030712 */}
          <div className="order-1 flex justify-center lg:order-2 lg:col-span-4">
            <div className="relative flex h-[380px] w-full max-w-[340px] items-end justify-center sm:h-[440px]">
              {showImage ? (
                <img
                  src={profile.photoUrl}
                  alt={`${profile.name} portrait`}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-cover object-top [mask-image:radial-gradient(ellipse_78%_84%_at_50%_42%,black_52%,transparent_100%)]"
                />
              ) : (
                <div className="flex h-72 w-72 flex-col items-center justify-center rounded-full border border-white/10 bg-[#0B1224]/80 text-center">
                  <span className="font-display text-5xl font-extrabold tracking-tight text-blue-500">
                    {getInitials(profile.name) || 'MD'}
                  </span>
                  <span className="mt-2 text-sm text-zinc-400">{profile.role}</span>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Bio + Education Summary + View Projects CTA */}
          <div className="order-3 flex flex-col items-start lg:col-span-4">
            <p className="text-base leading-relaxed text-zinc-200 sm:text-lg">
              {profile.bio}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-zinc-400 sm:text-base">
              {profile.role} · {profile.school}
            </p>
            <div className="mt-8">
              <button
                type="button"
                onClick={() => onSelectPortfolioTab('projects')}
                className="inline-flex min-h-12 cursor-pointer items-center gap-2.5 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white whitespace-nowrap shadow-[0_6px_22px_rgba(37,99,235,0.35)] transition-colors duration-150 hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
              >
                <Code2 className="h-4 w-4" aria-hidden="true" />
                View Projects
              </button>
            </div>
          </div>
        </div>

        {/* Education Timeline & Tech Stack Summary Strip */}
        <div className="mt-24 grid grid-cols-1 gap-12 border-t border-white/10 pt-16 lg:grid-cols-12 lg:gap-10">
          {/* Left: Education Timeline */}
          <div className="lg:col-span-5">
            <h3 className="font-display text-xl font-bold text-white">Education</h3>
            <div className="mt-7 flex items-start gap-4">
              <div
                aria-hidden="true"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white font-display text-sm font-bold text-[#030712] shadow-[0_0_24px_rgba(255,255,255,0.28)]"
              >
                1
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-base font-bold text-white">
                  <GraduationCap className="h-4 w-4 shrink-0 text-blue-400" aria-hidden="true" />
                  <span>{schoolHeadline || profile.school}</span>
                </div>
                <p className="mt-1.5 text-sm font-semibold text-zinc-200">
                  {schoolProgram}
                </p>
                <p className="mt-1 text-xs text-zinc-400">{profile.role}</p>
              </div>
            </div>
          </div>

          {/* Right: Core Tech Stack */}
          <div className="lg:col-span-7">
            <div className="flex items-baseline justify-between gap-4">
              <h3 className="font-display text-xl font-bold text-white">My Skill</h3>
              <span className="font-mono text-xs text-zinc-400 tabular-nums">
                {techStack.length} {techStack.length === 1 ? 'skill' : 'skills'}
              </span>
            </div>

            {techStack.length === 0 ? (
              <p className="mt-6 text-sm text-zinc-400">Skills coming soon.</p>
            ) : (
              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {techStack.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#0A1020]/80 px-4 py-3 transition-colors hover:border-blue-500/40"
                  >
                    <span className="truncate font-display text-sm font-semibold text-white">
                      {item.name}
                    </span>
                    <span className="shrink-0 text-[11px] text-zinc-400">
                      {item.category}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Iconic 3 Interactive Frosted Glass Folder Cards */}
        <div className="mt-20 grid grid-cols-1 gap-10 md:grid-cols-3 lg:gap-8">
          <GlassFolderCard
            count={projects.length}
            label="Projects"
            cards={projectCards}
            emptyMessage="Projects coming soon"
            onExploreAll={() => onSelectPortfolioTab('projects')}
          />
          <GlassFolderCard
            count={certificates.length}
            label="Certificates"
            cards={certificateCards}
            emptyMessage="Certificates coming soon"
            onExploreAll={() => onSelectPortfolioTab('certificates')}
          />
          <GlassFolderCard
            count={techStack.length}
            label="My Skill"
            cards={techStackCards}
            emptyMessage="Skills coming soon"
            onExploreAll={() => onSelectPortfolioTab('stack')}
          />
        </div>
      </div>
    </section>
  );
}
