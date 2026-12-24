import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Download,
  Film,
  Github,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Play,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { ContactSection } from './components/ContactSection';
import { HeroScene3D } from './components/HeroScene3D';
import { HeroStarfield } from './components/HeroStarfield';
import { Navbar } from './components/Navbar';
import { ProjectModal } from './components/ProjectModal';
import { ResumeDrawer } from './components/ResumeDrawer';
import { ScrollReveal } from './components/ScrollReveal';
import { TestimonialsSection } from './components/TestimonialsSection';
import {
  CERTIFICATIONS,
  EDUCATION,
  PROFILE,
  PROJECTS,
  RESUME_PDF_PATH,
  SKILL_CARDS,
  type ProjectCategory,
  type ProjectItem,
} from './data/portfolioData';

type FilterValue = 'All' | ProjectCategory;

const FILTER_OPTIONS: FilterValue[] = ['All', 'Generative AI', 'Computer Vision', 'Machine Learning'];
const VIDEO_STORAGE_KEY = 'kp-project-videos-v1';

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem('kp-theme') !== 'light';
    } catch {
      return true;
    }
  });

  const [filter, setFilter] = useState<FilterValue>('All');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [modalInitialTab, setModalInitialTab] = useState<'overview' | 'sandbox' | 'walkthrough'>('sandbox');
  const [modalInitialStep, setModalInitialStep] = useState<number>(0);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const [videoLinks, setVideoLinks] = useState<Record<string, string>>(() => {
    try {
      const raw = localStorage.getItem(VIDEO_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Record<string, string>) : {};
    } catch {
      return {};
    }
  });

  // Sync shareable ?demo=<id> URL parameter on initial load
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const demoId = params.get('demo');
      if (demoId) {
        const match = PROJECTS.find((p) => p.id === demoId);
        if (match) {
          setModalInitialTab('sandbox');
          setModalInitialStep(0);
          setSelectedProject(match);
        }
      }
    } catch {
      // Ignore malformed URLs
    }
  }, []);

  const openProject = (
    project: ProjectItem,
    tab: 'overview' | 'sandbox' | 'walkthrough' = 'sandbox',
    stepIndex = 0,
  ) => {
    setModalInitialTab(tab);
    setModalInitialStep(stepIndex);
    setSelectedProject(project);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('demo', project.id);
      window.history.replaceState({}, '', url.toString());
    } catch {
      // Ignore history API restriction
    }
  };

  const closeProject = () => {
    setSelectedProject(null);
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete('demo');
      window.history.replaceState({}, '', url.toString());
    } catch {
      // Ignore history API restriction
    }
  };

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem('kp-theme', isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage error
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', isDark ? '#050711' : '#F6F8FC');
  }, [isDark]);

  const saveVideoUrl = (projectId: string, url: string) => {
    setVideoLinks((prev) => {
      const next = { ...prev, [projectId]: url };
      try {
        localStorage.setItem(VIDEO_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage error
      }
      return next;
    });
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const flagshipProjects = useMemo(() => PROJECTS.filter((p) => p.featured), []);

  const archiveProjects = useMemo(() => {
    if (filter === 'All') return PROJECTS.filter((p) => !p.featured);
    return PROJECTS.filter((p) => p.category === filter);
  }, [filter]);

  const primaryEducation = EDUCATION[0];
  const secondaryEducation = EDUCATION.slice(1);

  return (
    <div id="top" className="min-h-screen bg-[#F6F8FC] text-[#0F172A] transition-colors duration-200 dark:bg-[#050711] dark:text-[#F8FAFC]">
      <Navbar isDark={isDark} onToggleTheme={() => setIsDark((prev) => !prev)} />

      <main>
        {/* Full-Page Starfield Hero Section with 3D Circle Floating in Right Column */}
        <section className="relative overflow-hidden pt-12 pb-16 sm:pt-16 sm:pb-24 kp-subtle-grid">
          <HeroStarfield isDark={isDark} />

          <div className="relative z-10 mx-auto max-w-6xl px-6">
            <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
              {/* Left typography column */}
              <div className="flex flex-col justify-center lg:col-span-6">
                <p className="font-mono text-xs font-semibold tracking-wide sm:text-sm">
                  <span className="text-cyan-700 dark:text-[#22D3EE]">{PROFILE.role}</span>
                  <span className="mx-2 text-slate-400 dark:text-slate-500">·</span>
                  <span className="text-slate-600 dark:text-slate-300">{PROFILE.location}</span>
                </p>

                <h1 className="mt-4 font-display text-[clamp(2.25rem,4.4vw,3.5rem)] font-bold leading-[1.06] tracking-tight text-[#0F172A] dark:text-white">
                  {PROFILE.headline}
                </h1>

                <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
                  {PROFILE.bio}
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <a
                    href={PROFILE.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white/90 px-4 py-2.5 text-sm font-semibold text-[#0F172A] whitespace-nowrap shrink-0 transition-all hover:-translate-y-0.5 hover:border-violet-500 dark:border-white/20 dark:bg-[#0B1020]/90 dark:text-white dark:hover:border-fuchsia-400"
                  >
                    <Github className="h-4 w-4" />
                    GitHub
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-75" />
                  </a>

                  <a
                    href={PROFILE.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-neon-primary inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0"
                  >
                    <Linkedin className="h-4 w-4" />
                    LinkedIn
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-90" />
                  </a>

                  <a
                    href="#flagship"
                    className="btn-neon-cyan inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-cyan-800 whitespace-nowrap shrink-0 dark:text-[#22D3EE]"
                  >
                    <Play className="h-3.5 w-3.5" />
                    Live Demos
                  </a>
                </div>

                <p className="mt-5 font-mono text-xs font-medium text-emerald-700 dark:text-[#34D399]">
                  {PROFILE.availability}
                </p>
              </div>

              {/* Right 3D Geodesic Circle Stage (floating cleanly over full-hero starfield) */}
              <div className="lg:col-span-6">
                <HeroScene3D isDark={isDark} />
              </div>
            </div>
          </div>
        </section>

        {/* Flagship Engineering Section — Distinct Bespoke UI Previews for H.O.N.E.Y. & DriverGuard AI */}
        <section id="flagship" className="border-t border-slate-200/80 py-20 dark:border-white/10">
          <div className="mx-auto max-w-6xl px-6">
            <ScrollReveal>
              <div className="grid gap-6 md:grid-cols-12 md:items-end">
                <div className="md:col-span-7">
                  <p className="font-mono text-xs font-semibold text-cyan-700 dark:text-[#22D3EE]">
                    Flagship Engineering
                  </p>
                  <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl dark:text-white">
                    Production-Oriented{' '}
                    <span className="cyan-violet-ink">AI &amp; Vision Systems</span>
                  </h2>
                </div>
                <p className="text-sm leading-relaxed text-slate-600 md:col-span-5 dark:text-slate-400">
                  Full interactive AI dashboards combining modular Python architecture, conversational LLM orchestration, and real-time OpenCV/CNN monitoring.
                </p>
              </div>
            </ScrollReveal>

            <div className="mt-10 grid gap-8 lg:grid-cols-2">
              {flagshipProjects.map((project, idx) => {
                const isHoney = project.id === 'honey-assistant';
                const cardBorder = isHoney
                  ? 'border-emerald-300 hover:border-emerald-500 dark:border-emerald-400/35 dark:hover:border-emerald-400/70'
                  : 'border-cyan-300 hover:border-cyan-500 dark:border-[#22D3EE]/35 dark:hover:border-[#22D3EE]/75';

                return (
                  <ScrollReveal key={project.id} delayMs={idx * 70}>
                    <article
                      className={`group flex h-full flex-col justify-between overflow-hidden rounded-2xl border bg-white transition-all dark:bg-[#0B1020] ${cardBorder}`}
                    >
                      <div>
                        {/* Interactive UI Design Preview Banner (from uploaded H.O.N.E.Y. & DriverGuard UI screens) */}
                        {project.image && (
                          <button
                            type="button"
                            onClick={() => openProject(project, 'sandbox')}
                            className="relative block aspect-[16/9] w-full overflow-hidden bg-[#040812] text-left focus-visible:outline-2 focus-visible:outline-fuchsia-500"
                          >
                            <img
                              src={project.image}
                              alt={project.imageAlt ?? project.title}
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#0B1020] via-black/20 to-transparent" />
                            <div className="absolute right-4 bottom-3.5 left-4 flex flex-wrap items-center justify-between gap-2">
                              <span className="font-mono text-xs font-semibold text-white drop-shadow">
                                {isHoney ? 'H.O.N.E.Y. Live Voice HUD' : 'DriverGuard AI Live Monitor'}
                              </span>
                              <span className="btn-neon-primary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-white">
                                <Play className="h-3.5 w-3.5" />
                                Launch Interactive UI
                              </span>
                            </div>
                          </button>
                        )}

                        <div className="p-6 sm:p-7">
                          {/* Numbered Index & Stack Meta */}
                          <div className="font-mono text-xs text-slate-500 dark:text-slate-400">
                            <span className="font-semibold text-cyan-700 dark:text-[#22D3EE]">
                              {project.indexLabel ?? String(idx + 1).padStart(2, '0')}
                            </span>
                            <span className="mx-2">·</span>
                            <span>{project.tech.slice(0, 4).join(' · ')}</span>
                          </div>

                          <h3 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#0F172A] dark:text-white">
                            <button
                              type="button"
                              onClick={() => openProject(project, 'sandbox')}
                              className="text-left transition-colors hover:text-fuchsia-600 dark:hover:text-[#22D3EE]"
                            >
                              {project.title}
                            </button>
                          </h3>

                          <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                            {project.summary}
                          </p>

                          {/* Interactive 4-stage schematic box */}
                          {project.pipelineStages && (
                            <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-white/10 dark:bg-[#060914]">
                              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                                {project.pipelineStages.map((stage, stageIndex) => {
                                  const stageAccent =
                                    stage.highlight === 'violet'
                                      ? 'border-violet-500/60 bg-violet-500/10 hover:border-fuchsia-400 dark:border-violet-500/60 dark:bg-violet-500/15'
                                      : stage.highlight === 'cyan'
                                      ? 'border-cyan-500/60 bg-cyan-500/10 hover:border-[#22D3EE] dark:border-[#22D3EE]/60 dark:bg-[#22D3EE]/10'
                                      : 'border-slate-200 bg-white hover:border-slate-300 dark:border-white/10 dark:bg-[#0B1020] dark:hover:border-white/25';

                                  const stepColor =
                                    stage.highlight === 'violet'
                                      ? 'text-violet-700 dark:text-fuchsia-300'
                                      : 'text-cyan-700 dark:text-[#22D3EE]';

                                  return (
                                    <button
                                      key={stage.step}
                                      type="button"
                                      onClick={() => openProject(project, 'walkthrough', stageIndex)}
                                      className={`rounded-lg border px-2.5 py-2 text-left transition-colors ${stageAccent}`}
                                      title={`Inspect ${stage.title} in Walkthrough`}
                                    >
                                      <div className={`font-mono text-[10px] font-semibold ${stepColor}`}>
                                        {stage.step}
                                      </div>
                                      <div className="mt-0.5 text-xs font-semibold text-[#0F172A] dark:text-white">
                                        {stage.title}
                                      </div>
                                      <div className="mt-0.5 text-[10px] leading-tight text-slate-500 dark:text-slate-400">
                                        {stage.subtitle}
                                      </div>
                                    </button>
                                  );
                                })}
                              </div>

                              {project.pipelineFooter && (
                                <div className="mt-3 border-t border-slate-200/80 pt-2.5 text-center font-mono text-[11px] text-slate-500 dark:border-white/10 dark:text-slate-400">
                                  {project.pipelineFooter}
                                </div>
                              )}
                            </div>
                          )}

                          <ul className="mt-5 space-y-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                            {project.highlights.map((bullet) => (
                              <li key={bullet} className="flex gap-2.5">
                                <span
                                  className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${
                                    isHoney ? 'bg-emerald-400' : 'bg-[#22D3EE]'
                                  }`}
                                />
                                <span>{bullet}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-6 py-4 sm:px-7 dark:border-white/10">
                        <button
                          type="button"
                          onClick={() => openProject(project, 'sandbox')}
                          className="btn-neon-primary inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold text-white"
                        >
                          {isHoney ? 'Open H.O.N.E.Y. HUD' : 'Open DriverGuard Monitor'}
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>

                        <div className="flex items-center gap-4 text-xs font-medium text-slate-600 dark:text-slate-300">
                          <button
                            type="button"
                            onClick={() => openProject(project, 'walkthrough', 0)}
                            className="inline-flex items-center gap-1 transition-colors hover:text-fuchsia-500 dark:hover:text-[#22D3EE]"
                          >
                            <Film className="h-3.5 w-3.5" />
                            Video &amp; Walkthrough
                          </button>
                          <a
                            href={project.githubRepo}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 transition-colors hover:text-[#0F172A] dark:hover:text-white"
                          >
                            <Github className="h-3.5 w-3.5" />
                            Code
                          </a>
                        </div>
                      </div>
                    </article>
                  </ScrollReveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* Applied AI & ML Archive — 8 Distinct Model Simulators */}
        <section id="projects" className="border-t border-slate-200/80 py-20 dark:border-white/10">
          <div className="mx-auto max-w-6xl px-6">
            <ScrollReveal>
              <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
                <div className="max-w-2xl">
                  <p className="font-mono text-xs font-semibold text-fuchsia-700 dark:text-fuchsia-300">
                    Applied ML &amp; DL Model Archive
                  </p>
                  <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl dark:text-white">
                    8 Model-Specific Live Simulators
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    Each archive project launches its own interactive model sandbox (CNN activations, Random Forest tree votes, Logistic sigmoid curve, Decision Tree path, Naive Bayes/SVM scanner, Linear waterfall, KNN recommender &amp; cluster plot) with shareable <code className="font-mono text-xs">?demo=</code> links.
                  </p>
                </div>

                {/* Category Filter */}
                <div className="inline-flex max-w-full flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 dark:border-white/10 dark:bg-[#0B1020]">
                  {FILTER_OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setFilter(opt)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-all ${
                        filter === opt
                          ? 'btn-neon-primary text-white'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-[#0F172A] dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            </ScrollReveal>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {archiveProjects.map((project, idx) => (
                <ScrollReveal key={project.id} delayMs={Math.min(idx * 35, 180)}>
                  <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all hover:border-fuchsia-400 dark:border-white/10 dark:bg-[#0B1020] dark:hover:border-fuchsia-400/60">
                    {project.image && (
                      <button
                        type="button"
                        onClick={() => openProject(project, 'sandbox')}
                        className="block aspect-[4/3] w-full overflow-hidden bg-[#060914]"
                      >
                        <img
                          src={project.image}
                          alt={project.imageAlt ?? project.title}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                        />
                      </button>
                    )}
                    <div className="flex flex-1 flex-col p-5">
                      <div className="font-mono text-[11px] font-medium text-cyan-700 dark:text-[#22D3EE]">
                        {project.category} · {project.headlineMetric}
                      </div>
                      <h3 className="mt-2 font-display text-base font-semibold leading-snug text-[#0F172A] dark:text-white">
                        <button
                          type="button"
                          onClick={() => openProject(project, 'sandbox')}
                          className="text-left transition-colors hover:text-fuchsia-600 dark:hover:text-fuchsia-300"
                        >
                          {project.shortTitle}
                        </button>
                      </h3>
                      <p className="mt-2 flex-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                        {project.summary}
                      </p>
                      <p className="mt-3 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        {project.tech.slice(0, 3).join(' · ')}
                      </p>
                      <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-200/80 pt-3 text-xs dark:border-white/10">
                        <button
                          type="button"
                          onClick={() => openProject(project, 'sandbox')}
                          className="btn-neon-cyan rounded-md px-2.5 py-1 text-[11px] font-semibold text-cyan-800 dark:text-[#22D3EE]"
                        >
                          Live Model Demo
                        </button>
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => openProject(project, 'walkthrough', 0)}
                            className="text-slate-500 transition-colors hover:text-fuchsia-500 dark:text-slate-400 dark:hover:text-fuchsia-300"
                          >
                            Video
                          </button>
                          <a
                            href={project.githubRepo}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-0.5 text-slate-500 transition-colors hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-white"
                          >
                            Repo
                            <ArrowUpRight className="h-3 w-3" />
                          </a>
                        </div>
                      </div>
                    </div>
                  </article>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* Core Technical Skills (4x2 Grid) */}
        <section id="skills" className="border-t border-slate-200/80 py-20 dark:border-white/10">
          <div className="mx-auto max-w-6xl px-6">
            <ScrollReveal>
              <div className="grid gap-6 md:grid-cols-12 md:items-end">
                <div className="md:col-span-6">
                  <p className="font-mono text-xs font-semibold text-cyan-700 dark:text-[#22D3EE]">
                    Technical Stack
                  </p>
                  <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl dark:text-white">
                    Core Technical Skills
                  </h2>
                </div>
                <p className="text-sm leading-relaxed text-slate-600 md:col-span-6 dark:text-slate-400">
                  Hands-on foundation spanning Python software engineering, classical ML, neural architectures, computer vision, and generative AI pipelines.
                </p>
              </div>
            </ScrollReveal>

            <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {SKILL_CARDS.map((card, idx) => (
                <ScrollReveal key={card.name} delayMs={Math.min(idx * 35, 180)}>
                  <div className="h-full rounded-xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-[#0B1020]">
                    <h3 className="border-b border-slate-200 pb-3 font-display text-sm font-bold text-[#0F172A] dark:border-white/10 dark:text-white">
                      {card.name}
                    </h3>
                    <ul className="mt-4 space-y-2 text-sm text-slate-600 dark:text-slate-300">
                      {card.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* Background & Connect Hub */}
        <section id="contact" className="border-t border-slate-200/80 py-20 dark:border-white/10">
          <div className="mx-auto max-w-6xl px-6">
            <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
              {/* Left Column: Education & Certifications */}
              <div className="lg:col-span-6">
                <ScrollReveal>
                  <p className="font-mono text-xs font-semibold text-cyan-700 dark:text-[#22D3EE]">
                    Background
                  </p>
                  <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl dark:text-white">
                    Education &amp; Certifications
                  </h2>

                  <div className="mt-8">
                    <div className="font-mono text-xs font-semibold text-violet-700 dark:text-fuchsia-300">
                      {primaryEducation.period}
                    </div>
                    <h3 className="mt-1 font-display text-lg font-bold text-[#0F172A] dark:text-white">
                      {primaryEducation.degree}
                    </h3>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                      {primaryEducation.institution}
                    </p>
                    <p className="mt-2 font-mono text-xs text-slate-500 dark:text-slate-400">
                      {secondaryEducation.map((edu) => `${edu.period} (${edu.institution})`).join(' · ')}
                    </p>
                  </div>

                  <div className="mt-7 border-t border-slate-200 pt-7 dark:border-white/10">
                    <h3 className="font-display text-sm font-bold text-[#0F172A] dark:text-white">
                      Certifications
                    </h3>
                    <div className="mt-4 space-y-3">
                      {CERTIFICATIONS.map((cert) => (
                        <div
                          key={cert.title}
                          className="flex flex-wrap items-baseline justify-between gap-2 text-sm"
                        >
                          <span className="text-slate-700 dark:text-slate-200">{cert.title}</span>
                          <span className="font-mono text-xs text-cyan-700 dark:text-[#22D3EE]">
                            {cert.provider} · {cert.year}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-7 space-y-3 border-t border-slate-200 pt-7 text-sm leading-relaxed dark:border-white/10">
                    <p className="text-slate-600 dark:text-slate-300">
                      <span className="font-semibold text-[#0F172A] dark:text-white">Target Roles: </span>
                      {PROFILE.targetRoles.join(' · ')}
                    </p>
                    <p className="text-slate-600 dark:text-slate-300">
                      <span className="font-semibold text-[#0F172A] dark:text-white">Languages: </span>
                      {PROFILE.languages.join(' · ')}
                    </p>
                  </div>
                </ScrollReveal>
              </div>

              {/* Right Column: Connect Card */}
              <div className="lg:col-span-6">
                <ScrollReveal delayMs={60}>
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-white/10 dark:bg-[#0B1020]">
                    <p className="font-mono text-xs font-semibold text-cyan-700 dark:text-[#22D3EE]">
                      Connect
                    </p>
                    <h3 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#0F172A] dark:text-white">
                      Open to AI / ML &amp; Generative AI Roles
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      Immediate joiner available for full-time engineering roles and internships. Reach out directly via email, phone, GitHub, or LinkedIn.
                    </p>

                    <div className="mt-6 space-y-3">
                      <a
                        href={PROFILE.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 transition-colors hover:border-fuchsia-400 dark:border-white/10 dark:bg-[#060914] dark:hover:border-fuchsia-400/60"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <Github className="h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400" />
                          <div className="min-w-0">
                            <div className="text-[11px] text-slate-500 dark:text-slate-400">GitHub</div>
                            <div className="truncate text-sm font-semibold text-[#0F172A] dark:text-white">
                              github.com/kaviarasan-genai
                            </div>
                          </div>
                        </div>
                        <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400" />
                      </a>

                      <a
                        href={PROFILE.linkedinUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 transition-colors hover:border-[#22D3EE] dark:border-white/10 dark:bg-[#060914] dark:hover:border-[#22D3EE]/60"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <Linkedin className="h-4 w-4 shrink-0 text-cyan-700 dark:text-[#22D3EE]" />
                          <div className="min-w-0">
                            <div className="text-[11px] text-slate-500 dark:text-slate-400">LinkedIn</div>
                            <div className="truncate text-sm font-semibold text-[#0F172A] dark:text-white">
                              linkedin.com/in/kavi0211
                            </div>
                          </div>
                        </div>
                        <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400" />
                      </a>

                      <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-white/10 dark:bg-[#060914]">
                        <a
                          href={`mailto:${PROFILE.email}`}
                          className="flex min-w-0 flex-1 items-center gap-3 hover:opacity-85"
                        >
                          <Mail className="h-4 w-4 shrink-0 text-violet-700 dark:text-fuchsia-300" />
                          <div className="min-w-0">
                            <div className="text-[11px] text-slate-500 dark:text-slate-400">Email</div>
                            <div className="truncate text-sm font-semibold text-[#0F172A] dark:text-white">
                              {PROFILE.email}
                            </div>
                          </div>
                        </a>
                        <button
                          type="button"
                          onClick={() => void copyEmail()}
                          className="btn-neon-cyan inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-cyan-800 dark:text-[#22D3EE]"
                        >
                          {copiedEmail ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-[#34D399]" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              Copy
                            </>
                          )}
                        </button>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <a
                          href={`tel:${PROFILE.phone}`}
                          className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 transition-colors hover:border-[#22D3EE] dark:border-white/10 dark:bg-[#060914] dark:hover:border-[#22D3EE]/60"
                        >
                          <Phone className="h-4 w-4 shrink-0 text-cyan-700 dark:text-[#22D3EE]" />
                          <div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400">Phone</div>
                            <div className="font-mono text-sm font-semibold tabular-nums text-[#0F172A] dark:text-white">
                              {PROFILE.phone}
                            </div>
                          </div>
                        </a>

                        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-white/10 dark:bg-[#060914]">
                          <MapPin className="h-4 w-4 shrink-0 text-[#34D399]" />
                          <div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400">Location</div>
                            <div className="text-sm font-semibold text-[#0F172A] dark:text-white">
                              {PROFILE.location}
                            </div>
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setResumeOpen(true)}
                        className="btn-neon-primary flex w-full items-center justify-between gap-4 rounded-xl px-4 py-3.5 text-left text-white"
                      >
                        <div className="flex items-center gap-3">
                          <Download className="h-4 w-4 shrink-0" />
                          <div>
                            <div className="text-[11px] text-fuchsia-100/85">Resume PDF</div>
                            <div className="text-sm font-semibold">Kavi_Gen_AI_Resume.pdf</div>
                          </div>
                        </div>
                        <ArrowUpRight className="h-4 w-4 shrink-0 opacity-90" />
                      </button>
                    </div>
                  </div>
                </ScrollReveal>
              </div>
            </div>
          </div>
        </section>

        <TestimonialsSection />
        <ContactSection />
      </main>

      <footer className="border-t border-slate-200/80 py-10 dark:border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-6 sm:flex-row sm:items-center">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            © {new Date().getFullYear()} {PROFILE.name} · {PROFILE.location}
          </div>
          <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-slate-500 dark:text-slate-400">
            <button
              type="button"
              onClick={() => setResumeOpen(true)}
              className="transition-colors hover:text-[#0F172A] dark:hover:text-white"
            >
              Preview Resume
            </button>
            <a
              href={RESUME_PDF_PATH}
              download="Kavi_Gen_AI_Resume.pdf"
              className="transition-colors hover:text-[#0F172A] dark:hover:text-white"
            >
              Download PDF
            </a>
            <a href={`mailto:${PROFILE.email}`} className="inline-flex items-center gap-1 transition-colors hover:text-[#0F172A] dark:hover:text-white">
              <Mail className="h-3.5 w-3.5" />
              Email
            </a>
            <a href={PROFILE.githubUrl} target="_blank" rel="noreferrer" className="transition-colors hover:text-[#0F172A] dark:hover:text-white">
              GitHub
            </a>
            <a href={PROFILE.linkedinUrl} target="_blank" rel="noreferrer" className="transition-colors hover:text-[#0F172A] dark:hover:text-white">
              LinkedIn
            </a>
          </div>
        </div>
      </footer>

      <ProjectModal
        project={selectedProject}
        initialTab={modalInitialTab}
        initialStep={modalInitialStep}
        savedVideoUrl={selectedProject ? (videoLinks[selectedProject.id] ?? '') : ''}
        onSaveVideoUrl={saveVideoUrl}
        onClose={closeProject}
      />

      <ResumeDrawer open={resumeOpen} onClose={() => setResumeOpen(false)} />
    </div>
  );
}
