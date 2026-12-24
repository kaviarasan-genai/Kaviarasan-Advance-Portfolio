import { Download, ExternalLink, FileText, X } from 'lucide-react';
import { useEffect } from 'react';
import { RESUME_PDF_PATH } from '../data/portfolioData';

interface ResumeDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function ResumeDrawer({ open, onClose }: ResumeDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="resume-drawer-title"
      className="fixed inset-0 z-50 flex justify-end bg-black/75"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-3xl flex-col border-l border-slate-200 bg-white shadow-2xl dark:border-white/15 dark:bg-[#0B1020]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4 dark:border-white/10">
          <div className="flex min-w-0 items-center gap-2.5">
            <FileText className="h-4 w-4 shrink-0 text-cyan-700 dark:text-[#22D3EE]" />
            <h2
              id="resume-drawer-title"
              className="truncate font-display text-base font-semibold text-[#0F172A] sm:text-lg dark:text-white"
            >
              Kaviarasan P — Kavi_Gen_AI_Resume.pdf
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={RESUME_PDF_PATH}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-neon-cyan inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-cyan-800 whitespace-nowrap dark:text-[#22D3EE]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Open in New Tab
            </a>
            <a
              href={RESUME_PDF_PATH}
              download="Kavi_Gen_AI_Resume.pdf"
              className="btn-neon-primary inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold text-white whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              Download PDF
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close resume preview"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:border-cyan-500 hover:text-cyan-700 dark:border-white/15 dark:text-slate-300 dark:hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="relative flex-1 overflow-hidden bg-[#060914]">
          <object
            data={`${RESUME_PDF_PATH}#view=FitH`}
            type="application/pdf"
            aria-label="Kaviarasan P Resume PDF"
            className="h-full w-full"
          >
            <div className="flex h-full flex-col items-center justify-center px-6 text-center">
              <div className="max-w-md rounded-2xl border border-white/15 bg-[#0B1020] p-8 shadow-xl">
                <FileText className="mx-auto h-10 w-10 text-[#22D3EE]" />
                <h3 className="mt-4 font-display text-xl font-bold text-white">
                  Resume PDF Ready to View
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  Your browser blocked the inline PDF viewer inside this panel. Use either option below to view or save the resume directly.
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <a
                    href={RESUME_PDF_PATH}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-neon-cyan inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-[#22D3EE]"
                  >
                    <ExternalLink className="h-4 w-4" />
                    Open in New Tab
                  </a>
                  <a
                    href={RESUME_PDF_PATH}
                    download="Kavi_Gen_AI_Resume.pdf"
                    className="btn-neon-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white"
                  >
                    <Download className="h-4 w-4" />
                    Download PDF
                  </a>
                </div>
              </div>
            </div>
          </object>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-6 py-2.5 text-xs text-slate-600 dark:border-white/10 dark:bg-[#080C18] dark:text-slate-400">
          <span>If Chrome blocks inline preview, click &ldquo;Open in New Tab&rdquo; above.</span>
          <a
            href={RESUME_PDF_PATH}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-cyan-700 underline underline-offset-4 hover:text-cyan-600 dark:text-[#22D3EE]"
          >
            Open PDF directly ↗
          </a>
        </div>
      </div>
    </div>
  );
}
