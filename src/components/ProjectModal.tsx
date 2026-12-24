import { ArrowUpRight, Check, ExternalLink, Film, Github, Link2, Pause, Play, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ProjectItem } from '../data/portfolioData';
import { ProjectSandbox } from './ProjectSandbox';

interface ProjectModalProps {
  project: ProjectItem | null;
  initialTab?: 'overview' | 'sandbox' | 'walkthrough';
  initialStep?: number;
  savedVideoUrl: string;
  onSaveVideoUrl: (projectId: string, url: string) => void;
  onClose: () => void;
}

type ModalTab = 'overview' | 'sandbox' | 'walkthrough';

function toEmbedUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.hostname.includes('youtube.com')) {
      const id = parsed.searchParams.get('v');
      return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
    }
    if (parsed.hostname === 'youtu.be') {
      const id = parsed.pathname.replace('/', '');
      return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
    }
    if (parsed.hostname.includes('loom.com') && parsed.pathname.includes('/share/')) {
      return `https://www.loom.com/embed/${parsed.pathname.split('/share/')[1]}`;
    }
    return null;
  } catch {
    return null;
  }
}

export function ProjectModal({
  project,
  initialTab = 'sandbox',
  initialStep = 0,
  savedVideoUrl,
  onSaveVideoUrl,
  onClose,
}: ProjectModalProps) {
  const [tab, setTab] = useState<ModalTab>(initialTab);
  const [activeStep, setActiveStep] = useState(initialStep);
  const [autoPlayWalkthrough, setAutoPlayWalkthrough] = useState(false);
  const [videoDraft, setVideoDraft] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);
  const [copiedDemo, setCopiedDemo] = useState(false);

  useEffect(() => {
    setTab(initialTab);
    setActiveStep(initialStep);
    setAutoPlayWalkthrough(false);
    setVideoDraft(savedVideoUrl);
    setSavedNotice(false);
    setCopiedDemo(false);
  }, [project, initialTab, initialStep, savedVideoUrl]);

  useEffect(() => {
    if (!project) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [project, onClose]);

  // Guided auto-playing storyboard player when Play Walkthrough is toggled
  useEffect(() => {
    if (!project || tab !== 'walkthrough' || !autoPlayWalkthrough) return;
    const id = window.setInterval(() => {
      setActiveStep((prev) => (prev + 1) % Math.max(project.walkthrough.length, 1));
    }, 3200);
    return () => window.clearInterval(id);
  }, [project, tab, autoPlayWalkthrough]);

  if (!project) return null;

  const embedSrc = toEmbedUrl(savedVideoUrl);
  const safeStepIndex = Math.min(Math.max(activeStep, 0), Math.max(project.walkthrough.length - 1, 0));

  const handleSaveVideo = () => {
    onSaveVideoUrl(project.id, videoDraft.trim());
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2200);
  };

  const handleCopyDemoLink = async () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}?demo=${encodeURIComponent(project.id)}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedDemo(true);
      window.setTimeout(() => setCopiedDemo(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const modalMaxWidth = project.featured ? 'max-w-5xl' : 'max-w-3xl';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className={`relative flex max-h-[92vh] w-full ${modalMaxWidth} flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-white/15 dark:bg-[#0B1020]`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-4 dark:border-white/10">
          <div className="min-w-0">
            <div className="font-mono text-xs font-medium text-cyan-700 dark:text-[#22D3EE]">
              {project.featured ? 'Flagship System' : 'Applied AI / ML'} · {project.category} · {project.headlineMetric}
            </div>
            <h2
              id="project-modal-title"
              className="mt-1 font-display text-xl font-bold tracking-tight text-[#0F172A] sm:text-2xl dark:text-white"
            >
              {project.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:border-fuchsia-400 hover:text-fuchsia-600 dark:border-white/15 dark:text-slate-300 dark:hover:border-fuchsia-400 dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Segmented tabs */}
        <div className="flex items-center gap-1.5 border-b border-slate-200 px-6 py-2.5 dark:border-white/10">
          {([
            { id: 'sandbox', label: project.featured ? 'Interactive Flagship HUD' : 'Live Model Demo' },
            { id: 'overview', label: 'Overview' },
            { id: 'walkthrough', label: 'Video & Walkthrough' },
          ] as const).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-all ${
                tab === item.id
                  ? 'btn-neon-primary text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-[#0F172A] dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="overflow-y-auto px-5 py-5 sm:px-6 sm:py-6">
          {tab === 'sandbox' && <ProjectSandbox project={project} />}

          {tab === 'overview' && (
            <div className="space-y-6">
              {project.image && (
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-[#060914] dark:border-white/10">
                  <img
                    src={project.image}
                    alt={project.imageAlt ?? project.title}
                    referrerPolicy="no-referrer"
                    className="aspect-[16/9] w-full object-cover"
                  />
                </div>
              )}

              <p className="text-[15px] leading-relaxed text-slate-700 dark:text-slate-300">{project.summary}</p>

              <div className="grid grid-cols-2 gap-4 border-y border-slate-200 py-4 sm:grid-cols-4 dark:border-white/10">
                {project.metrics.map((metric) => (
                  <div key={metric.label}>
                    <div className="text-xs text-slate-500 dark:text-slate-400">{metric.label}</div>
                    <div className="mt-1 font-mono text-base font-medium tabular-nums text-[#0F172A] dark:text-white">
                      {metric.value}
                    </div>
                  </div>
                ))}
              </div>

              <div>
                <h3 className="text-sm font-semibold text-[#0F172A] dark:text-white">Engineering highlights</h3>
                <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {project.highlights.map((bullet) => (
                    <li key={bullet} className="flex gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-fuchsia-400" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="text-xs text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-[#0F172A] dark:text-white">Stack: </span>
                {project.tech.join(' · ')}
              </div>
            </div>
          )}

          {tab === 'walkthrough' && (
            <div className="space-y-6">
              {embedSrc ? (
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-black dark:border-white/10">
                  <iframe
                    src={embedSrc}
                    title={`${project.shortTitle} video walkthrough`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="aspect-video w-full"
                  />
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1.5">
                      <Film className="h-3.5 w-3.5 text-[#22D3EE]" />
                      Guided Architecture Storyboard
                    </span>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setAutoPlayWalkthrough((p) => !p)}
                        className="btn-neon-cyan inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold text-cyan-800 dark:text-[#22D3EE]"
                      >
                        {autoPlayWalkthrough ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                        {autoPlayWalkthrough ? 'Pause Reel' : 'Play Walkthrough'}
                      </button>
                      <span className="font-mono tabular-nums">
                        Step {safeStepIndex + 1} / {project.walkthrough.length}
                      </span>
                    </div>
                  </div>

                  {/* Interactive step selector */}
                  <div className="grid gap-2 sm:grid-cols-2">
                    {project.walkthrough.map((step, index) => (
                      <button
                        key={step.title}
                        type="button"
                        onClick={() => {
                          setActiveStep(index);
                          setAutoPlayWalkthrough(false);
                        }}
                        className={`rounded-xl border p-3.5 text-left transition-all ${
                          safeStepIndex === index
                            ? 'border-fuchsia-400/75 bg-gradient-to-r from-violet-600/15 to-fuchsia-600/15 dark:border-fuchsia-400/65'
                            : 'border-slate-200 hover:border-slate-300 dark:border-white/10 dark:hover:border-white/25'
                        }`}
                      >
                        <div className="font-mono text-[11px] text-cyan-700 dark:text-[#22D3EE]">{step.duration}</div>
                        <div className="mt-0.5 text-sm font-semibold text-[#0F172A] dark:text-white">{step.title}</div>
                      </button>
                    ))}
                  </div>

                  {project.walkthrough[safeStepIndex] && (
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-white/10 dark:bg-[#060914]">
                      <div className="font-mono text-xs text-fuchsia-700 dark:text-fuchsia-300">
                        {project.walkthrough[safeStepIndex].duration}
                      </div>
                      <h4 className="mt-1 font-display text-lg font-semibold text-[#0F172A] dark:text-white">
                        {project.walkthrough[safeStepIndex].title}
                      </h4>
                      <p className="mt-2 text-sm font-medium text-slate-800 dark:text-slate-200">
                        {project.walkthrough[safeStepIndex].summary}
                      </p>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                        {project.walkthrough[safeStepIndex].detail}
                      </p>
                    </div>
                  )}
                </div>
              )}

              <div className="border-t border-slate-200 pt-4 dark:border-white/10">
                <label
                  htmlFor="walkthrough-url"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Optional: embed a YouTube or Loom video walkthrough URL (saved locally in this browser)
                </label>
                <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                  <input
                    id="walkthrough-url"
                    type="url"
                    value={videoDraft}
                    onChange={(e) => setVideoDraft(e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=..."
                    className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-fuchsia-400 focus:outline-none dark:border-white/15 dark:bg-[#060914] dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={handleSaveVideo}
                    className="btn-neon-cyan inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold text-cyan-800 dark:text-[#22D3EE]"
                  >
                    {savedNotice ? <Check className="h-3.5 w-3.5" /> : <ExternalLink className="h-3.5 w-3.5" />}
                    {savedNotice ? 'Saved' : 'Save Video Link'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-6 py-4 dark:border-white/10">
          <a
            href={project.githubRepo}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 transition-colors hover:text-[#22D3EE] dark:text-slate-300 dark:hover:text-white"
          >
            <Github className="h-4 w-4" />
            GitHub Repository
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>

          <button
            type="button"
            onClick={() => void handleCopyDemoLink()}
            className="btn-neon-primary inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold text-white"
          >
            {copiedDemo ? <Check className="h-3.5 w-3.5" /> : <Link2 className="h-3.5 w-3.5" />}
            {copiedDemo ? 'Demo Link Copied' : `Copy ?demo=${project.id}`}
          </button>
        </div>
      </div>
    </div>
  );
}
