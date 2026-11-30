// Fond animé « sous la surface » : rayons de lumière filtrant depuis la surface,
// particules en suspension (neige marine), et le pointeur agit comme un émetteur
// optique qui illumine et repousse doucement les particules proches.
// Décoratif uniquement (canvas aria-hidden) ; figé si prefers-reduced-motion.

type Particle = { x: number; y: number; vx: number; vy: number; r: number; phase: number };

export function startOceanField(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = { x: -9999, y: -9999, tx: -9999, ty: -9999, active: false };
  let particles: Particle[] = [];
  let w = 0;
  let h = 0;
  let dpr = 1;
  let raf = 0;
  let colors = readColors();
  let rayGradient: CanvasGradient | null = null;

  function makeRayGradient() {
    rayGradient = ctx!.createLinearGradient(0, 0, 0, h * 0.9);
    rayGradient.addColorStop(0, `rgba(${colors.ray}, 1)`);
    rayGradient.addColorStop(1, `rgba(${colors.ray}, 0)`);
  }

  function readColors() {
    const s = getComputedStyle(document.documentElement);
    return { particle: s.getPropertyValue('--field-particle').trim(), ray: s.getPropertyValue('--field-ray').trim() };
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    makeRayGradient();
    // Densité adaptée à la surface d'écran (≈ 1 particule / 11 000 px², bornée)
    const count = Math.max(40, Math.min(170, Math.round((w * h) / 11000)));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.08,
      vy: 0.04 + Math.random() * 0.12, // la neige marine descend lentement
      r: 0.6 + Math.random() * 1.6,
      phase: Math.random() * Math.PI * 2,
    }));
    if (reduced.matches) draw(0);
  }

  function drawRays(t: number) {
    // Rayons obliques venant de la surface, qui ondulent lentement
    const rays = 5;
    for (let i = 0; i < rays; i++) {
      const sway = Math.sin(t * 0.00012 + i * 1.7) * w * 0.04;
      const x0 = (w * (i + 0.5)) / rays + sway;
      const spread = w * (0.06 + 0.03 * Math.sin(t * 0.0002 + i));
      ctx!.globalAlpha = 0.056 + 0.04 * Math.sin(t * 0.00025 + i * 2.1);
      ctx!.fillStyle = rayGradient!;
      ctx!.beginPath();
      ctx!.moveTo(x0 - spread * 0.3, 0);
      ctx!.lineTo(x0 + spread * 0.3, 0);
      ctx!.lineTo(x0 + spread * 2.2 - w * 0.12, h * 0.9);
      ctx!.lineTo(x0 - spread * 0.6 - w * 0.12, h * 0.9);
      ctx!.closePath();
      ctx!.fill();
    }
    ctx!.globalAlpha = 1;
  }

  function draw(t: number) {
    ctx!.clearRect(0, 0, w, h);
    drawRays(t);

    // Le faisceau suit le pointeur avec un léger retard (lissage)
    pointer.x += (pointer.tx - pointer.x) * 0.12;
    pointer.y += (pointer.ty - pointer.y) * 0.12;
    const R = Math.min(260, Math.max(160, w * 0.18));

    if (pointer.active) {
      const halo = ctx!.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, R);
      halo.addColorStop(0, `rgba(${colors.ray}, 0.10)`);
      halo.addColorStop(1, `rgba(${colors.ray}, 0)`);
      ctx!.fillStyle = halo;
      ctx!.fillRect(pointer.x - R, pointer.y - R, R * 2, R * 2);
    }

    for (const p of particles) {
      if (!reduced.matches) {
        p.phase += 0.01;
        p.x += p.vx + Math.sin(p.phase) * 0.12;
        p.y += p.vy;
        const dx = p.x - pointer.x;
        const dy = p.y - pointer.y;
        const d2 = dx * dx + dy * dy;
        if (pointer.active && d2 < R * R) {
          const f = (1 - Math.sqrt(d2) / R) * 0.6;
          p.x += (dx / (Math.sqrt(d2) + 1)) * f;
          p.y += (dy / (Math.sqrt(d2) + 1)) * f;
        }
        if (p.y > h + 5) { p.y = -5; p.x = Math.random() * w; }
        if (p.x < -5) p.x = w + 5;
        if (p.x > w + 5) p.x = -5;
      }
      const d = Math.hypot(p.x - pointer.x, p.y - pointer.y);
      const lit = pointer.active ? Math.max(0, 1 - d / R) : 0;
      const alpha = 0.25 + 0.2 * Math.sin(p.phase) + lit * 0.7;
      ctx!.beginPath();
      ctx!.arc(p.x, p.y, p.r * (1 + lit * 0.8), 0, Math.PI * 2);
      ctx!.fillStyle = `rgba(${colors.particle}, ${Math.min(1, alpha)})`;
      ctx!.fill();
    }
  }

  function loop(t: number) {
    draw(t);
    raf = requestAnimationFrame(loop);
  }

  function start() {
    cancelAnimationFrame(raf);
    if (reduced.matches || document.hidden) draw(0);
    else raf = requestAnimationFrame(loop);
  }

  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener(
    'pointermove',
    (e) => {
      pointer.tx = e.clientX;
      pointer.ty = e.clientY;
      if (!pointer.active) { pointer.x = e.clientX; pointer.y = e.clientY; }
      pointer.active = true;
    },
    { passive: true },
  );
  document.documentElement.addEventListener('pointerleave', () => (pointer.active = false));
  document.addEventListener('visibilitychange', () => (document.hidden ? cancelAnimationFrame(raf) : start()));
  reduced.addEventListener('change', start);
  // Le thème change → relire les couleurs
  new MutationObserver(() => {
    colors = readColors();
    makeRayGradient();
    if (reduced.matches) draw(0);
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  resize();
  const go = () => ('requestIdleCallback' in window ? requestIdleCallback(start, { timeout: 2000 }) : setTimeout(start, 600));
  if (document.readyState === 'complete') go();
  else window.addEventListener('load', go, { once: true });
}