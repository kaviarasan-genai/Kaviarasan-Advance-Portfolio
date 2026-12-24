import { Download, Menu, Moon, Sun, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { RESUME_PDF_PATH } from '../data/portfolioData';

interface NavbarProps {
  isDark: boolean;
  onToggleTheme: () => void;
}

const NAV_LINKS = [
  { label: 'Flagship', href: '#flagship' },
  { label: 'Projects', href: '#projects' },
  { label: 'Skills', href: '#skills' },
  { label: 'Contact', href: '#contact' },
];

export function Navbar({ isDark, onToggleTheme }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);

  useEffect(() => {
    let rafId = 0;
    const updateProgress = () => {
      const doc = document.documentElement;
      const total = Math.max(doc.scrollHeight - window.innerHeight, 1);
      setScrollPct(Math.min(1, Math.max(0, window.scrollY / total)));
    };
    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateProgress);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    updateProgress();
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-[#F6F8FC]/95 dark:border-white/10 dark:bg-[#050711]/95">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-6">
        {/* Zone 1: Single-line wordmark */}
        <a
          href="#top"
          className="font-display text-lg font-bold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0 transition-opacity hover:opacity-80 dark:text-white"
        >
          Kaviarasan P
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="group relative text-sm font-medium text-slate-600 whitespace-nowrap shrink-0 transition-colors hover:text-[#0F172A] dark:text-slate-300 dark:hover:text-white"
            >
              {item.label}
              <span className="absolute -bottom-1 left-0 h-px w-0 bg-gradient-to-r from-[#8B5CF6] to-[#22D3EE] transition-all duration-200 group-hover:w-full" />
            </a>
          ))}
        </nav>

        {/* Zone 3: Theme switch + Cyan-bordered Download Resume */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-300 text-slate-700 transition-colors hover:border-cyan-500 hover:text-cyan-700 dark:border-white/15 dark:text-slate-300 dark:hover:border-[#22D3EE]/60 dark:hover:text-[#22D3EE]"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <a
            href={RESUME_PDF_PATH}
            download="Kavi_Gen_AI_Resume.pdf"
            className="btn-neon-cyan hidden sm:inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold text-cyan-800 whitespace-nowrap shrink-0 dark:text-[#22D3EE]"
          >
            <Download className="h-3.5 w-3.5" />
            Download Resume
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-300 text-slate-800 md:hidden dark:border-white/15 dark:text-white"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Scroll-linked bottom progress indicator */}
      <div className="relative h-[2px] w-full bg-slate-200/70 dark:bg-white/5">
        <div
          style={{ transform: `scaleX(${scrollPct})`, transformOrigin: 'left' }}
          className="h-full w-full bg-gradient-to-r from-violet-600 via-fuchsia-500 to-[#22D3EE] will-change-transform"
        />
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-slate-200/80 bg-[#F6F8FC] px-6 py-4 md:hidden dark:border-white/10 dark:bg-[#0B1020]"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center text-sm font-medium text-slate-700 transition-colors hover:text-cyan-700 dark:text-slate-300 dark:hover:text-[#22D3EE]"
              >
                {item.label}
              </a>
            ))}
            <a
              href={RESUME_PDF_PATH}
              download="Kavi_Gen_AI_Resume.pdf"
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#22D3EE]/50 bg-[#22D3EE]/10 px-4 py-2 text-sm font-semibold text-cyan-800 dark:text-[#22D3EE]"
            >
              <Download className="h-4 w-4" />
              Download Resume
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
