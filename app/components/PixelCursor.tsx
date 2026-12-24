import { useEffect, useRef, useState } from "react";

/*
  Hover-only pixel trail for the profile (hero) section. The canvas is a child
  of `.hero` and sits beneath its text and images, so particles only show in
  the hero background. It listens for pointer movement on the hero only —
  moving into About or any later section produces nothing. It never renders on
  touch/keyboard-only devices, under reduced motion, or without JavaScript,
  and clears itself when the pointer leaves the hero.
*/

const CELL = 4;
const MAX_PARTICLES = 56;
const IDLE_SPAWN_MS = 300;

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  born: number;
  life: number;
  weight: number;
  tone: 0 | 1;
};

type Palette = {
  accent: string;
  ink: string;
  alpha: number;
};

export default function PixelCursor() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setEnabled(fine.matches && !reduced.matches);
    update();
    fine.addEventListener("change", update);
    reduced.addEventListener("change", update);
    return () => {
      fine.removeEventListener("change", update);
      reduced.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    const hero = canvas?.parentElement;
    if (!canvas || !hero) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = hero.clientWidth;
    let height = hero.clientHeight;
    let raf = 0;
    let running = false;
    let particles: Particle[] = [];
    let trail = 0;
    let lastSpawn = 0;
    let palette: Palette = { accent: "#9ece6a", ink: "#c0caf5", alpha: 0.28 };

    const pointer = {
      x: 0,
      y: 0,
      px: 0,
      py: 0,
      inside: false,
      lastMove: 0,
    };

    const readPalette = () => {
      const cs = getComputedStyle(document.documentElement);
      const light = document.documentElement.dataset.theme === "light";
      palette = {
        accent:
          cs.getPropertyValue("--accent").trim() || (light ? "#205ea6" : "#9ece6a"),
        ink: cs.getPropertyValue("--ink").trim() || (light ? "#100f0f" : "#c0caf5"),
        alpha: light ? 0.22 : 0.28,
      };
    };

    const resize = () => {
      width = hero.clientWidth;
      height = hero.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;
      if (!running) ctx.clearRect(0, 0, width, height);
    };

    const spawn = (now: number, thrust = 0) => {
      if (particles.length >= MAX_PARTICLES) return;
      const angle = Math.random() * Math.PI * 2;
      const radius = 9 + Math.random() * 20;
      const drift = 0.14 + Math.random() * 0.4 + thrust;
      particles.push({
        x: pointer.x + Math.cos(angle) * radius + (Math.random() - 0.5) * 8,
        y: pointer.y + Math.sin(angle) * radius * 0.72 + (Math.random() - 0.5) * 8,
        vx: Math.cos(angle) * drift * 0.62 + (pointer.x - pointer.px) * 0.045,
        vy: Math.sin(angle) * drift * 0.62 - 0.08 + (pointer.y - pointer.py) * 0.03,
        born: now,
        life: 620 + Math.random() * 520,
        weight: 0.55 + Math.random() * 0.45,
        tone: Math.random() < 0.72 ? 0 : 1,
      });
    };

    const clear = () => {
      particles = [];
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      running = false;
      ctx.clearRect(0, 0, width, height);
    };

    const frame = (now: number) => {
      raf = 0;
      running = false;
      ctx.clearRect(0, 0, width, height);

      if (pointer.inside && now - lastSpawn > IDLE_SPAWN_MS) {
        lastSpawn = now;
        if (particles.length < 24) spawn(now);
      }

      let alive = 0;
      for (const p of particles) {
        const age = now - p.born;
        if (age >= p.life) continue;
        alive++;

        // Gentle repulsion from the pointer makes the trail feel alive.
        const dx = p.x - pointer.x;
        const dy = p.y - pointer.y;
        const d2 = dx * dx + dy * dy;
        if (d2 > 0.01 && d2 < 58 * 58) {
          const d = Math.sqrt(d2);
          const force = (1 - d / 58) * 0.05;
          p.vx += (dx / d) * force;
          p.vy += (dy / d) * force;
        }

        p.vx *= 0.962;
        p.vy = p.vy * 0.962 - 0.011;
        p.x += p.vx;
        p.y += p.vy;

        const t = age / p.life;
        const envelope =
          t < 0.18 ? t / 0.18 : 1 - Math.max(0, (t - 0.52) / 0.48);
        const alpha = palette.alpha * p.weight * Math.max(0, envelope);
        if (alpha <= 0.002) continue;

        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.tone === 0 ? palette.accent : palette.ink;
        // Snap to a 4px grid so the motion itself looks pixelated.
        const sx = Math.round(p.x / CELL) * CELL;
        const sy = Math.round(p.y / CELL) * CELL;
        if (sx < -CELL || sy < -CELL || sx > width || sy > height) continue;
        ctx.fillRect(sx, sy, CELL, CELL);
      }
      ctx.globalAlpha = 1;

      if (alive === 0) particles = [];
      else particles = particles.filter((p) => now - p.born < p.life);

      if (pointer.inside || particles.length > 0) {
        running = true;
        raf = requestAnimationFrame(frame);
      }
    };

    const start = () => {
      if (running) return;
      running = true;
      lastSpawn = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const onHide = () => {
      pointer.inside = false;
      trail = 0;
      clear();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const rect = hero.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) {
        onHide();
        return;
      }
      const now = performance.now();

      if (!pointer.inside) {
        pointer.x = x;
        pointer.y = y;
        pointer.px = x;
        pointer.py = y;
        pointer.inside = true;
        pointer.lastMove = now;
        trail = 0;
        readPalette();
        start();
        spawn(now, 0.1);
        return;
      }

      const dx = x - pointer.x;
      const dy = y - pointer.y;
      const dist = Math.hypot(dx, dy);
      if (dist === 0) return;

      pointer.px = pointer.x;
      pointer.py = pointer.y;
      pointer.x = x;
      pointer.y = y;
      pointer.lastMove = now;
      trail += dist;

      const thrust = Math.min(0.45, dist * 0.012);
      while (trail >= 15) {
        trail -= 15;
        spawn(now, thrust);
      }
      start();
    };

    const onVisibility = () => {
      if (document.hidden) onHide();
    };

    resize();
    readPalette();
    ctx.clearRect(0, 0, width, height);

    const themeObserver = new MutationObserver(readPalette);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(hero);

    hero.addEventListener("pointermove", onPointerMove, { passive: true });
    hero.addEventListener("pointerleave", onHide);
    hero.addEventListener("pointercancel", onHide);
    window.addEventListener("blur", onHide);
    window.addEventListener("resize", resize);
    window.addEventListener("scroll", onHide, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      themeObserver.disconnect();
      resizeObserver.disconnect();
      hero.removeEventListener("pointermove", onPointerMove);
      hero.removeEventListener("pointerleave", onHide);
      hero.removeEventListener("pointercancel", onHide);
      window.removeEventListener("blur", onHide);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onHide);
      document.removeEventListener("visibilitychange", onVisibility);
      if (raf) cancelAnimationFrame(raf);
      ctx.clearRect(0, 0, width, height);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      className="pixel-cursor"
      aria-hidden="true"
      data-pixel-cursor=""
    />
  );
}
