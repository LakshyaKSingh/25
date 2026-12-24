"use client";

import { useEffect, useRef } from "react";

interface Snowflake {
  x: number;
  y: number;
  r: number;
  speedY: number;
  driftAmp: number;
  driftSpeed: number;
  phase: number;
  alpha: number;
  depth: number;
}

interface Sparkle {
  x: number;
  y: number;
  size: number;
  speedY: number;
  phase: number;
  pulseSpeed: number;
  maxAlpha: number;
}

export default function AmbientCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let rafId = 0;
    let isHidden = document.hidden;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const isMobile = width < 768;
    const snowCount = prefersReduced ? 16 : isMobile ? 38 : 66;
    const sparkleCount = prefersReduced ? 6 : isMobile ? 12 : 22;

    const snowflakes: Snowflake[] = Array.from({ length: snowCount }, () => {
      const depth = Math.random(); // 0 = far, 1 = near
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: 0.9 + depth * 2.1,
        speedY: 16 + depth * 30,
        driftAmp: 10 + depth * 18,
        driftSpeed: 0.35 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.16 + depth * 0.44,
        depth,
      };
    });

    const sparkles: Sparkle[] = Array.from({ length: sparkleCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: 1.2 + Math.random() * 1.8,
      speedY: 4 + Math.random() * 8,
      phase: Math.random() * Math.PI * 2,
      pulseSpeed: 0.8 + Math.random() * 1.4,
      maxAlpha: 0.22 + Math.random() * 0.42,
    }));

    let lastTime = performance.now();
    let elapsed = 0;

    const render = (now: number) => {
      if (isHidden) {
        lastTime = now;
        rafId = requestAnimationFrame(render);
        return;
      }

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;

      ctx.clearRect(0, 0, width, height);

      // Gentle falling snow
      for (let i = 0; i < snowflakes.length; i++) {
        const f = snowflakes[i];
        f.y += f.speedY * dt;
        const swayX = Math.sin(elapsed * f.driftSpeed + f.phase) * f.driftAmp * dt;
        f.x += swayX;

        if (f.y > height + 8) {
          f.y = -8;
          f.x = Math.random() * width;
        }
        if (f.x < -10) f.x = width + 10;
        if (f.x > width + 10) f.x = -10;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(250, 243, 224, ${f.alpha.toFixed(3)})`;
        ctx.fill();
      }

      // Faint floating golden sparkles
      for (let i = 0; i < sparkles.length; i++) {
        const s = sparkles[i];
        s.y -= s.speedY * dt;
        if (s.y < -10) {
          s.y = height + 10;
          s.x = Math.random() * width;
        }

        const pulse = (Math.sin(elapsed * s.pulseSpeed + s.phase) + 1) * 0.5;
        const alpha = pulse * s.maxAlpha;
        if (alpha < 0.03) continue;

        const r = s.size * (0.75 + pulse * 0.5);
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.fillStyle = `rgba(233, 196, 106, ${alpha.toFixed(3)})`;

        // Soft halo dot
        ctx.beginPath();
        ctx.arc(0, 0, r * 2.2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(244, 162, 97, ${(alpha * 0.25).toFixed(3)})`;
        ctx.fill();

        // Crisp 4-point tiny glint
        ctx.fillStyle = `rgba(250, 232, 178, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(0, -r * 1.8);
        ctx.quadraticCurveTo(0, 0, r * 1.8, 0);
        ctx.quadraticCurveTo(0, 0, 0, r * 1.8);
        ctx.quadraticCurveTo(0, 0, -r * 1.8, 0);
        ctx.quadraticCurveTo(0, 0, 0, -r * 1.8);
        ctx.fill();
        ctx.restore();
      }

      rafId = requestAnimationFrame(render);
    };

    const onVisibility = () => {
      isHidden = document.hidden;
    };

    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-20 pointer-events-none"
    />
  );
}
