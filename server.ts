import express from 'express';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '120kb' }));

// Lightweight in-memory cache to avoid exhausting GitHub unauthenticated rate limits
interface CacheEntry {
  expiresAt: number;
  payload: unknown;
  status: number;
}
const githubCache = new Map<string, CacheEntry>();
const CACHE_TTL_MS = 5 * 60 * 1000;

// Lightweight per-IP rate limit map for contact submissions
const contactHits = new Map<string, number[]>();
const CONTACT_WINDOW_MS = 10 * 60 * 1000;
const CONTACT_MAX_PER_WINDOW = 8;

const GITHUB_USERNAME_RE = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/\0/g, '').trim().slice(0, maxLen);
}

app.get('/api/github/:username', async (req, res) => {
  const username = sanitizeText(req.params.username, 40);
  if (!GITHUB_USERNAME_RE.test(username)) {
    res.status(400).json({ error: 'Enter a valid GitHub username (letters, numbers, hyphens).' });
    return;
  }

  const cacheKey = username.toLowerCase();
  const cached = githubCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    res.status(cached.status).json(cached.payload);
    return;
  }

  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'kaviarasan-portfolio-app',
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  try {
    const profileResp = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
      headers,
      signal: AbortSignal.timeout(8000),
    });

    if (profileResp.status === 404) {
      const payload = {
        status: 'not_found',
        username,
        message: `No public GitHub account was found for "${username}". If you recently created or renamed it, check the spelling or test another public handle.`,
        profile: null,
        repos: [],
        events: [],
        fetchedAt: new Date().toISOString(),
      };
      githubCache.set(cacheKey, { status: 200, payload, expiresAt: Date.now() + CACHE_TTL_MS });
      res.status(200).json(payload);
      return;
    }

    if (profileResp.status === 403 || profileResp.status === 429) {
      res.status(429).json({
        status: 'rate_limited',
        username,
        message: 'GitHub API rate limit reached. Try again shortly or configure a server-side GITHUB_TOKEN secret.',
      });
      return;
    }

    if (!profileResp.ok) {
      res.status(502).json({
        status: 'error',
        username,
        message: `GitHub responded with HTTP ${profileResp.status}.`,
      });
      return;
    }

    const profileData = await profileResp.json();

    const [reposResp, eventsResp] = await Promise.all([
      fetch(`https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=12`, {
        headers,
        signal: AbortSignal.timeout(8000),
      }),
      fetch(`https://api.github.com/users/${encodeURIComponent(username)}/events/public?per_page=8`, {
        headers,
        signal: AbortSignal.timeout(8000),
      }),
    ]);

    const rawRepos = reposResp.ok ? ((await reposResp.json()) as Array<Record<string, unknown>>) : [];
    const rawEvents = eventsResp.ok ? ((await eventsResp.json()) as Array<Record<string, unknown>>) : [];

    const repos = Array.isArray(rawRepos)
      ? rawRepos.map((r) => ({
          id: r.id,
          name: r.name,
          fullName: r.full_name,
          description: r.description ?? '',
          htmlUrl: r.html_url,
          homepage: r.homepage ?? '',
          language: r.language ?? 'Text',
          stars: typeof r.stargazers_count === 'number' ? r.stargazers_count : 0,
          forks: typeof r.forks_count === 'number' ? r.forks_count : 0,
          openIssues: typeof r.open_issues_count === 'number' ? r.open_issues_count : 0,
          defaultBranch: r.default_branch ?? 'main',
          updatedAt: r.updated_at,
          fork: Boolean(r.fork),
        }))
      : [];

    const events = Array.isArray(rawEvents)
      ? rawEvents.slice(0, 8).map((ev) => ({
          id: ev.id,
          type: ev.type,
          repoName: (ev.repo as { name?: string } | undefined)?.name ?? '',
          createdAt: ev.created_at,
        }))
      : [];

    // Check workflow files for top 3 non-fork repos only (to stay gentle on rate limits)
    const workflows: Array<{ repo: string; name: string; status: string; conclusion: string; htmlUrl: string; updatedAt: string }> = [];
    const candidateRepos = repos.filter((r) => !r.fork).slice(0, 3);
    await Promise.all(
      candidateRepos.map(async (repo) => {
        try {
          const runsResp = await fetch(
            `https://api.github.com/repos/${encodeURIComponent(String(repo.fullName))}/actions/runs?per_page=2`,
            { headers, signal: AbortSignal.timeout(6000) }
          );
          if (!runsResp.ok) return;
          const runsData = (await runsResp.json()) as { workflow_runs?: Array<Record<string, unknown>> };
          for (const run of runsData.workflow_runs ?? []) {
            workflows.push({
              repo: String(repo.name),
              name: String(run.name ?? 'CI Workflow'),
              status: String(run.status ?? 'unknown'),
              conclusion: String(run.conclusion ?? 'pending'),
              htmlUrl: String(run.html_url ?? repo.htmlUrl),
              updatedAt: String(run.updated_at ?? ''),
            });
          }
        } catch {
          // Skip individual repo run errors gracefully
        }
      })
    );

    const payload = {
      status: 'ready',
      username,
      profile: {
        login: profileData.login,
        name: profileData.name ?? profileData.login,
        avatarUrl: profileData.avatar_url,
        htmlUrl: profileData.html_url,
        bio: profileData.bio ?? '',
        publicRepos: profileData.public_repos ?? 0,
        followers: profileData.followers ?? 0,
        following: profileData.following ?? 0,
        location: profileData.location ?? '',
      },
      repos,
      events,
      workflows,
      fetchedAt: new Date().toISOString(),
    };

    githubCache.set(cacheKey, { status: 200, payload, expiresAt: Date.now() + CACHE_TTL_MS });
    res.status(200).json(payload);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to reach GitHub right now.';
    res.status(502).json({ status: 'error', username, message });
  }
});

app.post('/api/contact', async (req, res) => {
  const ip = String(req.headers['x-forwarded-for'] ?? req.socket.remoteAddress ?? 'unknown').split(',')[0].trim();
  const now = Date.now();
  const recent = (contactHits.get(ip) ?? []).filter((t) => now - t < CONTACT_WINDOW_MS);
  if (recent.length >= CONTACT_MAX_PER_WINDOW) {
    res.status(429).json({ error: 'Too many submissions from this connection. Please try again in a few minutes.' });
    return;
  }
  recent.push(now);
  contactHits.set(ip, recent);

  const name = sanitizeText(req.body?.name, 100);
  const email = sanitizeText(req.body?.email, 160);
  const topic = sanitizeText(req.body?.topic, 80) || 'Role / Collaboration';
  const message = sanitizeText(req.body?.message, 2500);

  const fieldErrors: Record<string, string> = {};
  if (name.length < 2) fieldErrors.name = 'Please enter your name (at least 2 characters).';
  if (!EMAIL_RE.test(email)) fieldErrors.email = 'Please enter a valid email address.';
  if (message.length < 12) fieldErrors.message = 'Please share a brief message (at least 12 characters).';

  if (Object.keys(fieldErrors).length > 0) {
    res.status(400).json({ error: 'Please review the highlighted fields.', fieldErrors });
    return;
  }

  const recipient = 'kaviarasan021104@gmail.com';
  const subject = `[Portfolio Inquiry] ${topic} — ${name}`;
  const mailtoUrl = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
    `From: ${name} <${email}>\nTopic: ${topic}\n\n${message}`
  )}`;

  let emailDelivered = false;
  let deliveryNote = 'Message validated and queued. Configure RESEND_API_KEY in server secrets for direct email delivery, or click the mailto button to send directly from your email client.';

  const resendKey = process.env.RESEND_API_KEY;
  if (resendKey) {
    try {
      const emailResp = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: process.env.CONTACT_FROM_EMAIL || 'Portfolio <onboarding@resend.dev>',
          to: [recipient],
          reply_to: email,
          subject,
          text: `Name: ${name}\nEmail: ${email}\nTopic: ${topic}\n\n${message}`,
        }),
        signal: AbortSignal.timeout(8000),
      });

      if (emailResp.ok) {
        emailDelivered = true;
        deliveryNote = `Email notification sent directly to ${recipient}.`;
      } else {
        deliveryNote = 'Email provider rejected the dispatch. Use the direct email link below so your note reaches Kaviarasan immediately.';
      }
    } catch {
      deliveryNote = 'Could not reach the email provider right now. Use the direct email link below to deliver your message.';
    }
  }

  res.status(200).json({
    ok: true,
    receiptId: `KP-${now.toString(36).toUpperCase().slice(-6)}`,
    receivedAt: new Date(now).toISOString(),
    emailDelivered,
    deliveryNote,
    mailtoUrl,
  });
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';
  const port = Number(process.env.PORT) || 3000;

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
