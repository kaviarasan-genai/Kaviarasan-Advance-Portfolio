# Kaviarasan P — Generative AI & ML Engineer Portfolio

Interactive developer portfolio built with React, TypeScript, Tailwind CSS, Motion, and Three.js.

## Features

- **Interactive 3D Hero Stage**: Geodesic wireframe sphere with glowing core, dual tilted rotating orbital rings, smooth touch/mouse drag damping physics, 3D-projected floating HTML badges, and a twinkling parallax starfield.
- **Flagship Systems**: H.O.N.E.Y. Personal AI Voice Assistant and Driver Drowsiness Detection System with animated pipeline diagrams.
- **Applied AI & ML Archive**: Filterable showcase across 8 machine learning, deep learning, NLP, and recommendation projects.
- **Interactive Live Demos**: Built-in browser simulators for all 10 projects with shareable `?demo=<id>` URLs.
- **Resume & Social Links**: Direct GitHub (`kaviarasan-genai`), LinkedIn (`kavi0211`), email copy, and `Kavi_Gen_AI_Resume.pdf` download.

## Local Development

```bash
bun install
bun run dev
```

## Production Build

```bash
bun run build
```

## Deploying to GitHub Pages

1. Push all project files (including `.github/workflows/deploy.yml`, `src/`, `public/`, `index.html`, `package.json`, `bun.lock`, `tsconfig.json`, and `vite.config.ts`) to your `main` branch.
2. In your GitHub repository, open **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**.
3. The included workflow builds `./dist` and publishes it automatically to GitHub Pages.
