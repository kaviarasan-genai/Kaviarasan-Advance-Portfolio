import { useEffect, useRef } from 'react';

interface HeroStarfieldProps {
  isDark: boolean;
}

interface StarParticle {
  x: number;
  y: number;
  z: number;
  baseSize: number;
  phase: number;
  speed: number;
  color: string;
}

const DARK_COLORS = ['#c4b5fd', '#f472b6', '#22d3ee', '#e9d5ff', '#ffffff'];
const LIGHT_COLORS = ['#7c3aed', '#db2777', '#0891b2', '#6d28d9'];

export function HeroStarfield({ isDark }: HeroStarfieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const themeRef = useRef(isDark);

  useEffect(() => {
    themeRef.current = isDark;
  }, [isDark]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let dpr = 1;

    const stars: StarParticle[] = [];
    const STAR_COUNT = 260;

    const seedStars = () => {
      stars.length = 0;
      const palette = themeRef.current ? DARK_COLORS : LIGHT_COLORS;
      for (let i = 0; i < STAR_COUNT; i++) {
        stars.push({
          x: (Math.random() - 0.5) * 2.2,
          y: (Math.random() - 0.5) * 2.2,
          z: 0.2 + Math.random() * 1.4,
          baseSize: 0.8 + Math.random() * 1.8,
          phase: Math.random() * Math.PI * 2,
          speed: 0.4 + Math.random() * 1.1,
          color: palette[i % palette.length],
        });
      }
    };

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      width = parent.clientWidth;
      height = parent.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    seedStars();
    resize();

    const pointer = { x: 0, y: 0, tx: 0, ty: 0, active: false, clientX: -999, clientY: -999 };
    let scrollFactor = 0;

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointer.tx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointer.ty = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      pointer.clientX = e.clientX - rect.left;
      pointer.clientY = e.clientY - rect.top;
      pointer.active =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;
    };

    const onScroll = () => {
      scrollFactor = Math.min(1, Math.max(0, window.scrollY / Math.max(window.innerHeight, 600)));
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', resize);
    onScroll();

    let rafId = 0;
    let t = 0;
    let lastNow = performance.now();

    const render = () => {
      const now = performance.now();
      const dt = Math.min((now - lastNow) / 1000, 0.05);
      lastNow = now;
      if (!prefersReduced) t += dt;

      pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 4.5);
      pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 4.5);

      ctx.clearRect(0, 0, width, height);

      const dark = themeRef.current;
      const palette = dark ? DARK_COLORS : LIGHT_COLORS;

      // Ambient dynamic lighting radial glows across the hero stage
      const g1 = ctx.createRadialGradient(
        width * (0.72 + pointer.x * 0.03),
        height * (0.48 + pointer.y * 0.03),
        10,
        width * 0.72,
        height * 0.48,
        Math.max(width, height) * 0.5,
      );
      g1.addColorStop(0, dark ? 'rgba(139, 92, 246, 0.14)' : 'rgba(124, 58, 237, 0.07)');
      g1.addColorStop(0.5, dark ? 'rgba(217, 70, 239, 0.06)' : 'rgba(217, 70, 239, 0.03)');
      g1.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, width, height);

      const g2 = ctx.createRadialGradient(
        width * (0.22 - pointer.x * 0.02),
        height * (0.35 - pointer.y * 0.02),
        10,
        width * 0.22,
        height * 0.35,
        Math.max(width, height) * 0.42,
      );
      g2.addColorStop(0, dark ? 'rgba(34, 211, 238, 0.09)' : 'rgba(8, 145, 178, 0.05)');
      g2.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.5;

      const nearby: Array<{ sx: number; sy: number }> = [];

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const depth = Math.max(0.25, s.z - scrollFactor * 0.22);
        const driftX = Math.sin(t * 0.12 + s.phase) * 0.015;
        const driftY = Math.cos(t * 0.1 + s.phase) * 0.015;

        const px = (s.x + driftX - pointer.x * 0.06 * (1.7 - depth)) / depth;
        const py = (s.y + driftY - pointer.y * 0.05 * (1.7 - depth) - scrollFactor * 0.18) / depth;

        const sx = cx + px * width * 0.55;
        const sy = cy + py * height * 0.55;

        if (sx < -20 || sx > width + 20 || sy < -20 || sy > height + 20) continue;

        const twinkle = 0.52 + 0.48 * Math.sin(t * s.speed * 2.1 + s.phase);
        const radius = (s.baseSize / depth) * (0.72 + twinkle * 0.35);

        ctx.globalAlpha = (dark ? 0.85 : 0.42) * twinkle;
        ctx.fillStyle = palette[i % palette.length];
        ctx.beginPath();
        ctx.arc(sx, sy, Math.max(0.6, radius), 0, Math.PI * 2);
        ctx.fill();

        // Crisp subtle flare on brightest foreground stars
        if (radius > 2.2 && dark) {
          ctx.globalAlpha = 0.24 * twinkle;
          ctx.beginPath();
          ctx.arc(sx, sy, radius * 2.3, 0, Math.PI * 2);
          ctx.fill();
        }

        if (pointer.active) {
          const dx = sx - pointer.clientX;
          const dy = sy - pointer.clientY;
          if (dx * dx + dy * dy < 155 * 155) {
            nearby.push({ sx, sy });
          }
        }
      }

      // Interactive constellation lines near pointer
      if (pointer.active && nearby.length > 0) {
        ctx.lineWidth = 0.8;
        for (let i = 0; i < Math.min(nearby.length, 16); i++) {
          const p = nearby[i];
          const dist = Math.hypot(p.sx - pointer.clientX, p.sy - pointer.clientY);
          ctx.globalAlpha = (1 - dist / 155) * (dark ? 0.28 : 0.18);
          ctx.strokeStyle = dark ? '#22d3ee' : '#7c3aed';
          ctx.beginPath();
          ctx.moveTo(pointer.clientX, pointer.clientY);
          ctx.lineTo(p.sx, p.sy);
          ctx.stroke();
        }
      }

      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 h-full w-full"
    />
  );
}
