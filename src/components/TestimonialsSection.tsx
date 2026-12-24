import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { DEFAULT_TESTIMONIALS, type TestimonialItem } from '../data/portfolioData';

const STORAGE_KEY = 'kp-testimonials-v1';

export function TestimonialsSection() {
  const [items, setItems] = useState<TestimonialItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as TestimonialItem[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fallback to default slots
    }
    return DEFAULT_TESTIMONIALS;
  });

  const [editing, setEditing] = useState<TestimonialItem | null>(null);
  const [isNew, setIsNew] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  const openAdd = () => {
    setIsNew(true);
    setEditing({
      id: `quote-${Date.now()}`,
      quote: '',
      author: '',
      role: '',
      organization: '',
      outcome: '',
      isDraft: false,
    });
  };

  const openEdit = (item: TestimonialItem) => {
    setIsNew(false);
    setEditing({ ...item });
  };

  const saveEdit = () => {
    if (!editing || !editing.quote.trim() || !editing.author.trim()) return;
    const finalized: TestimonialItem = {
      ...editing,
      quote: editing.quote.trim(),
      author: editing.author.trim(),
      role: editing.role.trim() || 'Collaborator',
      organization: editing.organization.trim() || 'Verified Contact',
      outcome: editing.outcome.trim() || 'Direct feedback',
      isDraft: false,
    };
    setItems((prev) => (isNew ? [finalized, ...prev] : prev.map((t) => (t.id === finalized.id ? finalized : t))));
    setEditing(null);
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <section id="testimonials" className="border-t border-slate-200/80 py-20 dark:border-white/10">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold text-cyan-700 dark:text-[#22D3EE]">
              Endorsements
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl dark:text-white">
              Editable Quote &amp; Feedback Slots
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              No fabricated client reviews—these slots are editable right in your browser so you can replace them with verified mentor, professor, or hiring-manager feedback anytime.
            </p>
          </div>
          <button
            type="button"
            onClick={openAdd}
            className="btn-neon-cyan inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold text-cyan-800 whitespace-nowrap shrink-0 dark:text-[#22D3EE]"
          >
            <Plus className="h-4 w-4" />
            Add Quote
          </button>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {items.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-[#0B1020]"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-mono text-[11px] text-cyan-700 dark:text-[#22D3EE]">
                    {item.isDraft ? 'Editable placeholder slot' : item.outcome}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(item)}
                      aria-label={`Edit quote from ${item.author}`}
                      className="rounded-md p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-cyan-700 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-[#22D3EE]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      aria-label={`Remove quote from ${item.author}`}
                      className="rounded-md p-1.5 text-slate-500 transition-colors hover:bg-rose-100 hover:text-rose-700 dark:text-slate-400 dark:hover:bg-rose-500/15 dark:hover:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <blockquote className="mt-4 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  &ldquo;{item.quote}&rdquo;
                </blockquote>
              </div>

              <footer className="mt-6 border-t border-slate-200 pt-4 dark:border-white/10">
                <div className="text-sm font-semibold text-[#0F172A] dark:text-white">{item.author}</div>
                <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {item.role} · {item.organization}
                </div>
              </footer>
            </article>
          ))}
        </div>

        {items.length === 0 && (
          <div className="mt-10 rounded-2xl border border-dashed border-slate-300 p-8 text-center dark:border-white/15">
            <p className="text-sm text-slate-600 dark:text-slate-400">No quotes saved yet. Add a real mentor or client testimonial to display here.</p>
          </div>
        )}
      </div>

      {/* Edit / Add modal */}
      {editing && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="quote-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          onClick={() => setEditing(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/15 dark:bg-[#0B1020]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 id="quote-modal-title" className="font-display text-lg font-bold text-[#0F172A] dark:text-white">
                {isNew ? 'Add endorsement quote' : 'Edit endorsement slot'}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                aria-label="Close quote editor"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <label htmlFor="q-text" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Quote
                </label>
                <textarea
                  id="q-text"
                  rows={3}
                  value={editing.quote}
                  onChange={(e) => setEditing({ ...editing, quote: e.target.value })}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#22D3EE] focus:outline-none dark:border-white/15 dark:bg-[#060914] dark:text-white"
                  placeholder="Concrete feedback on the project, engineering rigor, or impact..."
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="q-author" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Full name
                  </label>
                  <input
                    id="q-author"
                    type="text"
                    value={editing.author}
                    onChange={(e) => setEditing({ ...editing, author: e.target.value })}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#22D3EE] focus:outline-none dark:border-white/15 dark:bg-[#060914] dark:text-white"
                  />
                </div>
                <div>
                  <label htmlFor="q-role" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Role / Title
                  </label>
                  <input
                    id="q-role"
                    type="text"
                    value={editing.role}
                    onChange={(e) => setEditing({ ...editing, role: e.target.value })}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#22D3EE] focus:outline-none dark:border-white/15 dark:bg-[#060914] dark:text-white"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="q-org" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Organization
                  </label>
                  <input
                    id="q-org"
                    type="text"
                    value={editing.organization}
                    onChange={(e) => setEditing({ ...editing, organization: e.target.value })}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#22D3EE] focus:outline-none dark:border-white/15 dark:bg-[#060914] dark:text-white"
                  />
                </div>
                <div>
                  <label htmlFor="q-outcome" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Context / Outcome
                  </label>
                  <input
                    id="q-outcome"
                    type="text"
                    value={editing.outcome}
                    onChange={(e) => setEditing({ ...editing, outcome: e.target.value })}
                    placeholder="e.g. Capstone project review"
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#22D3EE] focus:outline-none dark:border-white/15 dark:bg-[#060914] dark:text-white"
                  />
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:text-slate-300 dark:hover:bg-white/10"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={saveEdit}
                disabled={!editing.quote.trim() || !editing.author.trim()}
                className="btn-neon-primary rounded-lg px-4 py-2 text-xs font-semibold text-white disabled:opacity-45"
              >
                Save Quote
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
