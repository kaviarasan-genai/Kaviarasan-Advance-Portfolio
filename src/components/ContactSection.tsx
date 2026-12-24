import { Check, CheckCircle2, Copy, ExternalLink, Mail, Send } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { PROFILE } from '../data/portfolioData';

interface Receipt {
  receiptId: string;
  receivedAt: string;
  emailDelivered: boolean;
  deliveryNote: string;
  mailtoUrl: string;
  gmailUrl: string;
  formattedSummary: string;
}

const OFFER_TOPICS = [
  'Generative AI Engineer Offer',
  'Full-Time AI / ML Engineer Role',
  'LLM / RAG Engineer Role',
  'Generative AI Internship Offer',
  'Interview Invitation',
  'Freelance / Project Collaboration',
];

function buildEmailLinks(params: {
  name: string;
  email: string;
  company: string;
  topic: string;
  compensation: string;
  message: string;
}) {
  const recipient = PROFILE.email;
  const senderLabel = params.company ? `${params.name} (${params.company})` : params.name;
  const subject = `[Offer / Hiring] ${params.topic} — ${senderLabel}`;
  const lines = [
    `From: ${params.name} <${params.email}>`,
    params.company ? `Company: ${params.company}` : null,
    `Role / Offer Type: ${params.topic}`,
    params.compensation ? `Location / Package: ${params.compensation}` : null,
    '',
    params.message,
  ].filter((line): line is string => line !== null);
  const body = lines.join('\n');

  const mailtoUrl = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(recipient)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  return {
    mailtoUrl,
    gmailUrl,
    formattedSummary: `To: ${recipient}\nSubject: ${subject}\n\n${body}`,
  };
}

export function ContactSection() {
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState(OFFER_TOPICS[0]);
  const [compensation, setCompensation] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const validateClient = () => {
    const next: Record<string, string> = {};
    if (name.trim().length < 2) next.name = 'Enter your name (at least 2 characters).';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = 'Enter a valid work or personal email address.';
    if (message.trim().length < 12) next.message = 'Share at least 12 characters about the offer, role, or next step.';
    return next;
  };

  const resetFormFields = () => {
    setName('');
    setCompany('');
    setEmail('');
    setCompensation('');
    setMessage('');
    setErrors({});
  };

  const handleCopySummary = async () => {
    if (!receipt) return;
    try {
      await navigator.clipboard.writeText(receipt.formattedSummary);
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      // Ignore clipboard restriction
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    const clientErrors = validateClient();
    setErrors(clientErrors);
    if (Object.keys(clientErrors).length > 0) return;

    const cleanName = name.trim();
    const cleanCompany = company.trim();
    const cleanEmail = email.trim();
    const cleanComp = compensation.trim();
    const cleanMessage = message.trim();

    const links = buildEmailLinks({
      name: cleanName,
      email: cleanEmail,
      company: cleanCompany,
      topic,
      compensation: cleanComp,
      message: cleanMessage,
    });

    const serverTopic = cleanCompany ? `${topic} (${cleanCompany})` : topic;
    const serverMessage = cleanComp ? `[Location / Package: ${cleanComp}]\n\n${cleanMessage}` : cleanMessage;

    setSubmitting(true);
    try {
      const resp = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: cleanName,
          email: cleanEmail,
          topic: serverTopic,
          message: serverMessage,
        }),
      });

      const contentType = resp.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const data = await resp.json();
        if (!resp.ok) {
          if (data.fieldErrors) setErrors(data.fieldErrors);
          setFormError(data.error || 'Could not submit right now. Please try again.');
          return;
        }
        setReceipt({
          receiptId: data.receiptId,
          receivedAt: data.receivedAt,
          emailDelivered: Boolean(data.emailDelivered),
          deliveryNote: data.deliveryNote,
          mailtoUrl: links.mailtoUrl,
          gmailUrl: links.gmailUrl,
          formattedSummary: links.formattedSummary,
        });
        resetFormFields();
        return;
      }

      // Static hosting (e.g. GitHub Pages) returns HTML 404 for /api/contact — offer direct send smoothly
      const fallbackId = `KP-${Date.now().toString(36).toUpperCase().slice(-6)}`;
      setReceipt({
        receiptId: fallbackId,
        receivedAt: new Date().toISOString(),
        emailDelivered: false,
        deliveryNote: `Your offer message is formatted and ready to send directly to ${PROFILE.email}. Click "Send via Gmail" or "Open Email App" below to deliver it immediately.`,
        mailtoUrl: links.mailtoUrl,
        gmailUrl: links.gmailUrl,
        formattedSummary: links.formattedSummary,
      });
      resetFormFields();
    } catch {
      const fallbackId = `KP-${Date.now().toString(36).toUpperCase().slice(-6)}`;
      setReceipt({
        receiptId: fallbackId,
        receivedAt: new Date().toISOString(),
        emailDelivered: false,
        deliveryNote: `Your offer message is formatted and ready to send directly to ${PROFILE.email}. Click "Send via Gmail" or "Open Email App" below to deliver it immediately.`,
        mailtoUrl: links.mailtoUrl,
        gmailUrl: links.gmailUrl,
        formattedSummary: links.formattedSummary,
      });
      resetFormFields();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="message" className="border-t border-slate-200/80 py-20 dark:border-white/10">
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left prompt */}
          <div className="space-y-4 lg:col-span-5">
            <p className="font-mono text-xs font-semibold text-cyan-700 dark:text-[#22D3EE]">
              HR &amp; Job Offers
            </p>
            <h2 className="font-display text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl dark:text-white">
              Send a Gen AI Engineer Offer
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {PROFILE.availability}. If you are a company HR, recruiter, or hiring manager looking to hire a Generative AI, LLM, or AI/ML Engineer, share your offer details, role, and location here—messages route straight to {PROFILE.email} with instant Gmail, email app, and copy options.
            </p>
          </div>

          {/* Right validated offer form */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-white/10 dark:bg-[#0B1020]">
              {receipt ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-2.5 text-emerald-700 dark:text-[#34D399]">
                    <CheckCircle2 className="h-5 w-5" />
                    <h3 className="font-display text-lg font-semibold">
                      {receipt.emailDelivered
                        ? `Offer sent — Receipt ${receipt.receiptId}`
                        : `Offer message ready — Ref ${receipt.receiptId}`}
                    </h3>
                  </div>
                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">{receipt.deliveryNote}</p>
                  <div className="flex flex-wrap gap-3 pt-2">
                    <a
                      href={receipt.gmailUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-neon-primary inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold text-white"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Send via Gmail
                    </a>
                    <a
                      href={receipt.mailtoUrl}
                      className="btn-neon-cyan inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold text-cyan-800 dark:text-[#22D3EE]"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      Open Email App
                    </a>
                    <button
                      type="button"
                      onClick={() => void handleCopySummary()}
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:text-slate-300 dark:hover:bg-white/10"
                    >
                      {copiedSummary ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#34D399]" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Copy Message
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setReceipt(null)}
                      className="rounded-lg border border-slate-300 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:text-slate-300 dark:hover:bg-white/10"
                    >
                      Send Another Offer
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact-name" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                        HR / Hiring Manager name
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
                        }}
                        placeholder="Priya Nair"
                        className="mt-1.5 w-full rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#22D3EE] focus:outline-none dark:border-white/15 dark:bg-[#060914] dark:text-white"
                      />
                      {errors.name && <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.name}</p>}
                    </div>

                    <div>
                      <label htmlFor="contact-company" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                        Company / Organization <span className="text-slate-400">(optional)</span>
                      </label>
                      <input
                        id="contact-company"
                        type="text"
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        placeholder="Acme AI Labs"
                        className="mt-1.5 w-full rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#22D3EE] focus:outline-none dark:border-white/15 dark:bg-[#060914] dark:text-white"
                      />
                    </div>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact-email" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                        Work / Contact email
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                        }}
                        placeholder="hr@company.com"
                        className="mt-1.5 w-full rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#22D3EE] focus:outline-none dark:border-white/15 dark:bg-[#060914] dark:text-white"
                      />
                      {errors.email && <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.email}</p>}
                    </div>

                    <div>
                      <label htmlFor="contact-compensation" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                        Location / CTC or Stipend <span className="text-slate-400">(optional)</span>
                      </label>
                      <input
                        id="contact-compensation"
                        type="text"
                        value={compensation}
                        onChange={(e) => setCompensation(e.target.value)}
                        placeholder="Chennai / Remote · Package"
                        className="mt-1.5 w-full rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#22D3EE] focus:outline-none dark:border-white/15 dark:bg-[#060914] dark:text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-topic" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Offer / Opportunity type
                    </label>
                    <select
                      id="contact-topic"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#22D3EE] focus:outline-none dark:border-white/15 dark:bg-[#060914] dark:text-white"
                    >
                      {OFFER_TOPICS.map((opt) => (
                        <option key={opt}>{opt}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="contact-message" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Offer message &amp; role details
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      value={message}
                      onChange={(e) => {
                        setMessage(e.target.value);
                        if (errors.message) setErrors((prev) => ({ ...prev, message: '' }));
                      }}
                      placeholder="Hi Kaviarasan, we'd like to discuss a Generative AI Engineer opportunity with our team..."
                      className="mt-1.5 w-full rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#22D3EE] focus:outline-none dark:border-white/15 dark:bg-[#060914] dark:text-white"
                    />
                    {errors.message && <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.message}</p>}
                  </div>

                  {formError && <p className="text-xs text-rose-600 dark:text-rose-400">{formError}</p>}

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      Routes directly to {PROFILE.email}
                    </span>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="btn-neon-primary inline-flex items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
                    >
                      <Send className="h-4 w-4" />
                      {submitting ? 'Preparing...' : 'Send Offer Message'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
