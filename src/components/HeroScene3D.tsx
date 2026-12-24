import { ChevronDown, ChevronUp, Pause, Play, RotateCcw } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

interface HeroScene3DProps {
  isDark: boolean;
}

type SceneMode = 'core' | 'split' | 'wire';

interface FloatingBadge {
  label: string;
  radius: number;
  phi: number;
  theta: number;
  speed: number;
  accent: 'violet' | 'magenta';
}

const FLOATING_BADGES: FloatingBadge[] = [
  { label: 'LLMs & Agents', radius: 2.38, phi: 1.05, theta: 0.4, speed: 0.16, accent: 'violet' },
  { label: 'OpenCV · 12 FPS', radius: 2.46, phi: 1.78, theta: 2.1, speed: -0.14, accent: 'magenta' },
  { label: 'TensorFlow / Keras', radius: 2.42, phi: 1.18, theta: 3.85, speed: 0.12, accent: 'violet' },
  { label: 'Python · RAG', radius: 2.32, phi: 2.02, theta: 5.2, speed: -0.15, accent: 'magenta' },
  { label: 'Scikit-learn', radius: 2.52, phi: 0.72, theta: 2.95, speed: 0.11, accent: 'violet' },
];

// Reusable math objects outside animation loop (zero per-frame GC allocations)
const _v = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _dummy = new THREE.Object3D();
const _color = new THREE.Color();

function createGlowSpriteTexture(inner: string, mid: string): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
    grad.addColorStop(0, inner);
    grad.addColorStop(0.32, mid);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function HeroScene3D({ isDark }: HeroScene3DProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const badgeRefs = useRef<Array<HTMLDivElement | null>>([]);

  const [mode, setMode] = useState<SceneMode>('core');
  const [paused, setPaused] = useState(false);
  const [dockOpen, setDockOpen] = useState(true);
  const [webglError, setWebglError] = useState(false);

  const themeRef = useRef(isDark);
  const modeRef = useRef<SceneMode>(mode);
  const pausedRef = useRef(paused);
  const resetSignalRef = useRef(0);

  useEffect(() => {
    themeRef.current = isDark;
  }, [isDark]);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas');
        const gl = probe.getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: true,
      });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));

    const getSize = () => ({
      width: Math.max(container.clientWidth, 300),
      height: Math.max(container.clientHeight, 360),
    });

    const initialSize = getSize();
    renderer.setSize(initialSize.width, initialSize.height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    renderer.setClearColor(0x000000, 0);

    const camera = new THREE.PerspectiveCamera(40, initialSize.width / initialSize.height, 0.1, 100);
    camera.position.set(0, 0.15, 7.2);

    // Subtle crisp lighting for orbital bands & metallic beads
    const ambient = new THREE.AmbientLight(0xc4b5fd, 0.7);
    scene.add(ambient);

    const violetLight = new THREE.PointLight(0x8b5cf6, 18, 18, 1.5);
    violetLight.position.set(-4.5, 3, 4);
    scene.add(violetLight);

    const magentaLight = new THREE.PointLight(0xec4899, 16, 18, 1.5);
    magentaLight.position.set(4.5, -2.2, 3.5);
    scene.add(magentaLight);

    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const textures: THREE.Texture[] = [];

    // Main draggable globe group
    const globeGroup = new THREE.Group();
    scene.add(globeGroup);

    // 1. Radiant Glowing Core Halo (soft layered sprite + inner crystalline pulse core)
    const coreGlowTex = createGlowSpriteTexture('rgba(255,255,255,0.95)', 'rgba(168,85,247,0.52)');
    const haloMat = new THREE.SpriteMaterial({
      map: coreGlowTex,
      color: 0xd946ef,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const haloSprite = new THREE.Sprite(haloMat);
    haloSprite.scale.set(2.55, 2.55, 1);
    globeGroup.add(haloSprite);
    materials.push(haloMat);
    textures.push(coreGlowTex);

    const innerGlowTex = createGlowSpriteTexture('rgba(255,255,255,1)', 'rgba(236,72,153,0.75)');
    const innerHaloMat = new THREE.SpriteMaterial({
      map: innerGlowTex,
      color: 0xf472b6,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const innerHalo = new THREE.Sprite(innerHaloMat);
    innerHalo.scale.set(1.25, 1.25, 1);
    globeGroup.add(innerHalo);
    materials.push(innerHaloMat);
    textures.push(innerGlowTex);

    const coreGeo = new THREE.IcosahedronGeometry(0.42, 1);
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0xf5d0fe,
      transparent: true,
      opacity: 0.95,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    globeGroup.add(coreMesh);
    geometries.push(coreGeo);
    materials.push(coreMat);

    // 2. Crisp Geodesic Wireframe Sphere (LineSegments from EdgesGeometry for razor-clean look)
    const icoBaseGeo = new THREE.IcosahedronGeometry(1.42, 2);
    const geoEdges = new THREE.EdgesGeometry(icoBaseGeo, 1);
    const geoLineMat = new THREE.LineBasicMaterial({
      color: 0xa78bfa,
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
    });
    const geodesicLines = new THREE.LineSegments(geoEdges, geoLineMat);
    globeGroup.add(geodesicLines);
    geometries.push(icoBaseGeo, geoEdges);
    materials.push(geoLineMat);

    // Subtle secondary inner wireframe shell for 3D depth parallax
    const innerIcoBase = new THREE.IcosahedronGeometry(0.96, 1);
    const innerEdges = new THREE.EdgesGeometry(innerIcoBase, 1);
    const innerLineMat = new THREE.LineBasicMaterial({
      color: 0xf472b6,
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
    });
    const innerGeodesic = new THREE.LineSegments(innerEdges, innerLineMat);
    globeGroup.add(innerGeodesic);
    geometries.push(innerIcoBase, innerEdges);
    materials.push(innerLineMat);

    // Glowing vertices sitting exactly on the outer geodesic sphere (1 draw call)
    const posAttr = icoBaseGeo.getAttribute('position');
    const uniqueVerts: THREE.Vector3[] = [];
    const seen = new Set<string>();
    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const y = posAttr.getY(i);
      const z = posAttr.getZ(i);
      const key = `${x.toFixed(2)},${y.toFixed(2)},${z.toFixed(2)}`;
      if (!seen.has(key)) {
        seen.add(key);
        uniqueVerts.push(new THREE.Vector3(x, y, z));
      }
    }
    const vertGeo = new THREE.SphereGeometry(0.028, 8, 8);
    const vertMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const vertInstances = new THREE.InstancedMesh(vertGeo, vertMat, uniqueVerts.length);
    for (let i = 0; i < uniqueVerts.length; i++) {
      _dummy.position.copy(uniqueVerts[i]);
      const pulse = i % 5 === 0 ? 1.45 : 0.85;
      _dummy.scale.setScalar(pulse);
      _dummy.updateMatrix();
      vertInstances.setMatrixAt(i, _dummy.matrix);
      _color.setHex(i % 3 === 0 ? 0xf472b6 : i % 2 === 0 ? 0xc4b5fd : 0x8b5cf6);
      vertInstances.setColorAt(i, _color);
    }
    if (vertInstances.instanceColor) vertInstances.instanceColor.needsUpdate = true;
    globeGroup.add(vertInstances);
    geometries.push(vertGeo);
    materials.push(vertMat);

    // 3. Dual Tilted Rotating Orbital Rings with sleek metallic profile + travelling beacon nodes
    const ring1Pivot = new THREE.Group();
    ring1Pivot.rotation.set(Math.PI * 0.36, 0.25, 0.18);
    const ring1Geo = new THREE.TorusGeometry(1.92, 0.014, 14, 144);
    const ring1Mat = new THREE.MeshBasicMaterial({
      color: 0xa855f7,
      transparent: true,
      opacity: 0.78,
    });
    const ring1Mesh = new THREE.Mesh(ring1Geo, ring1Mat);
    ring1Pivot.add(ring1Mesh);

    const ring1AccentGeo = new THREE.TorusGeometry(1.92, 0.005, 8, 144);
    const ring1AccentMat = new THREE.MeshBasicMaterial({
      color: 0xf5d0fe,
      transparent: true,
      opacity: 0.65,
    });
    ring1Pivot.add(new THREE.Mesh(ring1AccentGeo, ring1AccentMat));

    const beaconGeo = new THREE.SphereGeometry(0.055, 14, 14);
    const beacon1Mat = new THREE.MeshBasicMaterial({ color: 0xe879f9 });
    const beacon1a = new THREE.Mesh(beaconGeo, beacon1Mat);
    beacon1a.position.set(1.92, 0, 0);
    const beacon1b = new THREE.Mesh(beaconGeo, beacon1Mat);
    beacon1b.position.set(-1.92, 0, 0);
    beacon1b.scale.setScalar(0.72);
    ring1Pivot.add(beacon1a, beacon1b);
    globeGroup.add(ring1Pivot);

    const ring2Pivot = new THREE.Group();
    ring2Pivot.rotation.set(Math.PI * -0.28, -0.45, -0.32);
    const ring2Geo = new THREE.TorusGeometry(2.16, 0.012, 14, 160);
    const ring2Mat = new THREE.MeshBasicMaterial({
      color: 0xec4899,
      transparent: true,
      opacity: 0.72,
    });
    const ring2Mesh = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2Pivot.add(ring2Mesh);

    const beacon2Mat = new THREE.MeshBasicMaterial({ color: 0xc4b5fd });
    const beacon2a = new THREE.Mesh(beaconGeo, beacon2Mat);
    beacon2a.position.set(0, 2.16, 0);
    const beacon2b = new THREE.Mesh(beaconGeo, beacon2Mat);
    beacon2b.position.set(0, -2.16, 0);
    beacon2b.scale.setScalar(0.78);
    ring2Pivot.add(beacon2a, beacon2b);
    globeGroup.add(ring2Pivot);

    geometries.push(ring1Geo, ring1AccentGeo, ring2Geo, beaconGeo);
    materials.push(ring1Mat, ring1AccentMat, ring2Mat, beacon1Mat, beacon2Mat);

    // Interactive Drag / Touch Damping Physics + Pointer Parallax
    let isDragging = false;
    let lastX = 0;
    let lastY = 0;
    let rotX = 0.18;
    let rotY = 0.35;
    let velX = 0;
    let velY = 0;
    const parallax = { x: 0, y: 0, tx: 0, ty: 0 };
    let scrollProgress = 0;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      velX = 0;
      velY = 0;
      container.setPointerCapture?.(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        parallax.tx = THREE.MathUtils.clamp(((e.clientX - rect.left) / rect.width) * 2 - 1, -1.2, 1.2);
        parallax.ty = THREE.MathUtils.clamp(-((e.clientY - rect.top) / rect.height) * 2 + 1, -1.2, 1.2);
      }

      if (!isDragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      velY = dx * 0.0075;
      velX = dy * 0.0065;
      rotY += velY;
      rotX = THREE.MathUtils.clamp(rotX + velX, -1.15, 1.15);
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      container.releasePointerCapture?.(e.pointerId);
    };

    const onScroll = () => {
      const maxScroll = Math.max(window.innerHeight * 1.1, 600);
      scrollProgress = THREE.MathUtils.clamp(window.scrollY / maxScroll, 0, 1);
    };

    const onResize = () => {
      const { width, height } = getSize();
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };

    container.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    onScroll();

    let frameId = 0;
    let disposed = false;
    let simTime = 0;
    let lastNow = performance.now();
    let seenReset = resetSignalRef.current;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      gl.flush();
      const poll = () => {
        if (disposed) {
          gl.deleteSync(sync);
          return;
        }
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      if (disposed) return;

      const now = performance.now();
      const dt = Math.min((now - lastNow) / 1000, 0.08);
      lastNow = now;

      if (resetSignalRef.current !== seenReset) {
        seenReset = resetSignalRef.current;
        rotX = 0.18;
        rotY = 0.35;
        velX = 0;
        velY = 0;
      }

      if (!pausedRef.current && !prefersReduced) {
        simTime += dt;
      }

      // Theme sync (transparent stage over full-hero starfield)
      const darkMode = themeRef.current;
      geoLineMat.color.setHex(darkMode ? 0xa78bfa : 0x6d28d9);
      geoLineMat.opacity = darkMode ? 0.44 : 0.4;
      geoLineMat.blending = darkMode ? THREE.AdditiveBlending : THREE.NormalBlending;
      innerLineMat.color.setHex(darkMode ? 0xf472b6 : 0xbe185d);
      innerLineMat.blending = darkMode ? THREE.AdditiveBlending : THREE.NormalBlending;
      ring1Mat.color.setHex(darkMode ? 0xa855f7 : 0x7c3aed);
      ring2Mat.color.setHex(darkMode ? 0xec4899 : 0xdb2777);
      coreMat.color.setHex(darkMode ? 0xf5d0fe : 0x7c3aed);
      haloMat.blending = darkMode ? THREE.AdditiveBlending : THREE.NormalBlending;
      haloMat.opacity = darkMode ? 0.85 : 0.28;
      innerHaloMat.blending = darkMode ? THREE.AdditiveBlending : THREE.NormalBlending;
      innerHaloMat.opacity = darkMode ? 0.8 : 0.24;

      // Damping inertia when released
      if (!isDragging) {
        rotY += velY;
        rotX = THREE.MathUtils.clamp(rotX + velX, -1.15, 1.15);
        const decay = Math.exp(-4.8 * dt);
        velX *= decay;
        velY *= decay;
        if (!pausedRef.current && !prefersReduced) {
          rotY += dt * 0.19;
        }
      }

      parallax.x = THREE.MathUtils.damp(parallax.x, parallax.tx, 3.8, dt);
      parallax.y = THREE.MathUtils.damp(parallax.y, parallax.ty, 3.8, dt);

      globeGroup.rotation.y = rotY;
      globeGroup.rotation.x = rotX + scrollProgress * 0.28;

      // Mode transitions (Core / Explode / Wireframe)
      const activeMode = modeRef.current;
      const explode = activeMode === 'split' ? 1 : 0;
      const isWire = activeMode === 'wire';

      geodesicLines.scale.setScalar(THREE.MathUtils.damp(geodesicLines.scale.x, 1 + explode * 0.18, 5.5, dt));
      vertInstances.scale.setScalar(THREE.MathUtils.damp(vertInstances.scale.x, 1 + explode * 0.18, 5.5, dt));
      innerGeodesic.scale.setScalar(THREE.MathUtils.damp(innerGeodesic.scale.x, 1 + explode * 0.34, 5.5, dt));
      ring1Pivot.scale.setScalar(THREE.MathUtils.damp(ring1Pivot.scale.x, 1 + explode * 0.22, 5.5, dt));
      ring2Pivot.scale.setScalar(THREE.MathUtils.damp(ring2Pivot.scale.x, 1 + explode * 0.28, 5.5, dt));

      haloSprite.visible = !isWire;
      innerHalo.visible = !isWire;
      coreMesh.visible = !isWire;
      geoLineMat.opacity = isWire ? 0.85 : darkMode ? 0.44 : 0.4;
      innerLineMat.opacity = isWire ? 0.72 : darkMode ? 0.34 : 0.3;

      // Breathing core pulse
      const pulse = 1 + Math.sin(simTime * 2.1) * 0.065;
      coreMesh.scale.setScalar(pulse);
      innerHalo.scale.set(1.28 * pulse, 1.28 * pulse, 1);
      haloSprite.scale.set(2.55 * (0.96 + Math.sin(simTime * 1.4) * 0.05), 2.55 * (0.96 + Math.sin(simTime * 1.4) * 0.05), 1);

      // Dual tilted orbital rings rotation
      ring1Pivot.rotation.z = 0.18 + simTime * 0.42;
      ring2Pivot.rotation.z = -0.32 - simTime * 0.34;
      innerGeodesic.rotation.y = -simTime * 0.28;
      innerGeodesic.rotation.x = simTime * 0.15;

      // Subtle parallax on camera
      camera.position.x = THREE.MathUtils.damp(camera.position.x, parallax.x * 0.35, 3.5, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, 0.15 + parallax.y * 0.25 + scrollProgress * 0.4, 3.5, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, 7.2 + scrollProgress * 1.1, 3.5, dt);
      camera.lookAt(0, scrollProgress * 0.12, 0);

      renderer.render(scene, camera);

      // Project 3D orbital badge anchors straight to DOM refs (zero React re-renders!)
      const w = container.clientWidth;
      const h = container.clientHeight;
      for (let i = 0; i < FLOATING_BADGES.length; i++) {
        const el = badgeRefs.current[i];
        if (!el) continue;
        const b = FLOATING_BADGES[i];
        const angle = b.theta + simTime * b.speed;
        const r = b.radius * (1 + explode * 0.16);
        _v.set(
          r * Math.sin(b.phi) * Math.cos(angle),
          r * Math.cos(b.phi) * 0.82,
          r * Math.sin(b.phi) * Math.sin(angle)
        );
        // Apply slight globe tilt so badges orbit around the interactive sphere naturally
        _v.applyEuler(globeGroup.rotation);
        _v2.copy(_v).project(camera);

        const sx = (_v2.x * 0.5 + 0.5) * w;
        const sy = (-_v2.y * 0.5 + 0.5) * h;
        const depthNorm = THREE.MathUtils.clamp((_v.z + 2.6) / 5.2, 0, 1);
        const opacity = activeMode === 'wire' ? 0.25 : THREE.MathUtils.lerp(0.32, 0.98, depthNorm);
        const scale = THREE.MathUtils.lerp(0.84, 1.02, depthNorm);

        el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(2);
        el.style.zIndex = depthNorm > 0.5 ? '20' : '5';
      }

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      container.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);

      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={wrapperRef}
      className="relative flex h-[400px] w-full flex-col overflow-visible sm:h-[460px] lg:h-full lg:min-h-[500px]"
    >
      {/* Dedicated isolated WebGL canvas mount */}
      <div
        ref={mountRef}
        className="h-full w-full cursor-grab touch-none active:cursor-grabbing"
        aria-label="Interactive 3D geodesic sphere stage — drag to spin"
      />

      {/* 3D-projected floating HTML labels orbiting in perspective */}
      {!webglError && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {FLOATING_BADGES.map((badge, idx) => (
            <div
              key={badge.label}
              ref={(el) => {
                badgeRefs.current[idx] = el;
              }}
              style={{ transform: 'translate3d(-500px, -500px, 0)' }}
              className={`absolute top-0 left-0 whitespace-nowrap rounded-md border px-2.5 py-1 font-mono text-[10px] font-medium tracking-tight ${
                badge.accent === 'violet'
                  ? 'border-violet-400/50 bg-[#0d0a1f]/88 text-violet-200 dark:border-violet-400/45 dark:bg-[#0b091a]/88 dark:text-violet-200'
                  : 'border-fuchsia-400/50 bg-[#1a0a1f]/88 text-fuchsia-200 dark:border-fuchsia-400/45 dark:bg-[#16081a]/88 dark:text-fuchsia-200'
              }`}
            >
              {badge.label}
            </div>
          ))}
        </div>
      )}

      {webglError && (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
          <div className="h-24 w-24 rounded-full bg-gradient-to-tr from-violet-600 via-fuchsia-500 to-pink-500 opacity-80" />
          <p className="mt-4 text-sm text-[#453F61] dark:text-[#C8C3E6]">
            Interactive 3D stage requires WebGL acceleration.
          </p>
        </div>
      )}

      {/* Subtle static corner cue */}
      <div className="pointer-events-none absolute top-4 left-4 z-30 text-xs font-medium text-[#4A436B] dark:text-[#A9A3CC]">
        Drag globe to orbit · Scroll to zoom
      </div>

      {/* Preserved impressive collapsible bottom control dock */}
      <div className="absolute bottom-4 left-1/2 z-30 flex -translate-x-1/2 flex-col items-center gap-1.5">
        <button
          type="button"
          onClick={() => setDockOpen((prev) => !prev)}
          className="inline-flex items-center gap-1 rounded-md border border-violet-300/70 bg-[#f8f7fc]/92 px-2.5 py-1 text-[11px] font-medium text-[#342E52] transition-colors hover:text-violet-700 dark:border-white/15 dark:bg-[#111022]/92 dark:text-[#C8C3E6] dark:hover:text-white"
        >
          {dockOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
          {dockOpen ? 'Hide Controls' : 'Show Controls'}
        </button>

        {dockOpen && (
          <div className="flex items-center gap-1 rounded-xl border border-violet-300/70 bg-[#f8f7fc]/94 p-1 dark:border-white/15 dark:bg-[#111022]/94">
            {([
              { id: 'core', label: 'Core' },
              { id: 'split', label: 'Explode' },
              { id: 'wire', label: 'Wireframe' },
            ] as const).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMode(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  mode === tab.id
                    ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white'
                    : 'text-[#4A436B] hover:bg-violet-100 dark:text-[#B8B2D8] dark:hover:bg-white/10 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? 'Resume 3D motion' : 'Pause 3D motion'}
              title={paused ? 'Resume rotation' : 'Pause rotation'}
              className="ml-0.5 inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#4A436B] transition-colors hover:bg-violet-100 hover:text-violet-700 dark:text-[#B8B2D8] dark:hover:bg-white/10 dark:hover:text-white"
            >
              {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            </button>

            <button
              type="button"
              onClick={() => {
                resetSignalRef.current += 1;
              }}
              aria-label="Reset 3D view"
              title="Reset view"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#4A436B] transition-colors hover:bg-violet-100 hover:text-violet-700 dark:text-[#B8B2D8] dark:hover:bg-white/10 dark:hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
