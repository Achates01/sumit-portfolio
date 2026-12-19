import { useEffect, useRef } from 'react';

export type BackdropScene = 'mesh' | 'waves' | 'matrix';

interface InteractiveMotionBackdropProps {
  isDark: boolean;
  scene: BackdropScene;
  playing: boolean;
  speed: number;
  cursorReactive: boolean;
  vivid: boolean;
  timeRef: React.MutableRefObject<number>;
  onTimeUpdate: (seconds: number) => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
}

interface Pulse {
  x: number;
  y: number;
  radius: number;
  alpha: number;
}

const LOOP_DURATION = 30;

export function InteractiveMotionBackdrop({
  isDark,
  scene,
  playing,
  speed,
  cursorReactive,
  vivid,
  timeRef,
  onTimeUpdate,
}: InteractiveMotionBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const propsRef = useRef({
    isDark,
    scene,
    playing,
    speed,
    cursorReactive,
    vivid,
  });

  useEffect(() => {
    propsRef.current = { isDark, scene, playing, speed, cursorReactive, vivid };
  }, [isDark, scene, playing, speed, cursorReactive, vivid]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let dpr = 1;

    const particles: Particle[] = Array.from({ length: 64 }, (_, i) => ({
      x: ((i * 73) % 100) / 100,
      y: ((i * 41) % 100) / 100,
      vx: (((i % 5) - 2) * 0.00018) || 0.00012,
      vy: (((i % 7) - 3) * 0.00015) || -0.00011,
      size: 1.2 + (i % 3) * 0.7,
      phase: i * 0.45,
    }));

    const pulses: Pulse[] = [];
    const pointer = { x: -1, y: -1, active: false };

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      width = parent.clientWidth || window.innerWidth;
      height = parent.clientHeight || 680;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };

    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom
      ) {
        pointer.x = e.clientX - rect.left;
        pointer.y = e.clientY - rect.top;
        pointer.active = true;
      } else {
        pointer.active = false;
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!propsRef.current.cursorReactive) return;
      const rect = canvas.getBoundingClientRect();
      if (
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom
      ) {
        pulses.push({
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
          radius: 8,
          alpha: 0.75,
        });
        if (pulses.length > 6) pulses.shift();
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });

    let rafId = 0;
    let lastTs = performance.now();
    let uiEmitAccumulator = 0;

    const draw = (now: number) => {
      const dt = Math.min((now - lastTs) / 1000, 0.08);
      lastTs = now;

      const cfg = propsRef.current;
      if (cfg.playing && !prefersReduced) {
        timeRef.current = (timeRef.current + dt * cfg.speed) % LOOP_DURATION;
        uiEmitAccumulator += dt;
        if (uiEmitAccumulator >= 0.12) {
          uiEmitAccumulator = 0;
          onTimeUpdate(timeRef.current);
        }
      }

      const t = timeRef.current;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const alphaScale = cfg.vivid ? 1.55 : 0.85;
      const primaryRgb = cfg.isDark ? '59, 130, 246' : '37, 99, 235';
      const secondaryRgb = cfg.isDark ? '148, 163, 184' : '100, 116, 139';
      const amberRgb = cfg.isDark ? '245, 158, 11' : '217, 119, 6';

      // Subtle atmospheric radial gradient keyed to time + pointer
      const driftX = width * (0.28 + Math.sin((t / LOOP_DURATION) * Math.PI * 2) * 0.14);
      const driftY = height * (0.36 + Math.cos((t / LOOP_DURATION) * Math.PI * 2) * 0.12);
      const focusX = cfg.cursorReactive && pointer.active ? pointer.x : driftX;
      const focusY = cfg.cursorReactive && pointer.active ? pointer.y : driftY;

      const glow = ctx.createRadialGradient(focusX, focusY, 10, focusX, focusY, width * 0.48);
      glow.addColorStop(0, `rgba(${primaryRgb}, ${0.12 * alphaScale})`);
      glow.addColorStop(0.55, `rgba(${primaryRgb}, ${0.03 * alphaScale})`);
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      if (cfg.scene === 'mesh') {
        const pxList: { x: number; y: number; s: number; p: number }[] = [];
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          const nx =
            ((p.x + p.vx * t * 60 + Math.sin(t * 0.42 + p.phase) * 0.035 + 1) % 1) * width;
          const ny =
            ((p.y + p.vy * t * 60 + Math.cos(t * 0.36 + p.phase) * 0.035 + 1) % 1) * height;

          let fx = nx;
          let fy = ny;
          if (cfg.cursorReactive && pointer.active) {
            const dx = pointer.x - nx;
            const dy = pointer.y - ny;
            const dist = Math.hypot(dx, dy);
            if (dist > 1 && dist < 170) {
              const pull = (1 - dist / 170) * 26;
              fx += (dx / dist) * pull;
              fy += (dy / dist) * pull;
            }
          }
          pxList.push({ x: fx, y: fy, s: p.size, p: p.phase });
        }

        // Connect nearby nodes
        ctx.lineWidth = 1;
        for (let i = 0; i < pxList.length; i++) {
          const a = pxList[i];
          for (let j = i + 1; j < pxList.length; j++) {
            const b = pxList[j];
            const dist = Math.hypot(a.x - b.x, a.y - b.y);
            if (dist < 135) {
              const op = (1 - dist / 135) * 0.16 * alphaScale;
              ctx.strokeStyle = `rgba(${primaryRgb}, ${op})`;
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.stroke();
            }
          }
        }

        for (let i = 0; i < pxList.length; i++) {
          const pt = pxList[i];
          ctx.fillStyle =
            i % 9 === 0
              ? `rgba(${amberRgb}, ${0.42 * alphaScale})`
              : `rgba(${primaryRgb}, ${0.35 * alphaScale})`;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.s, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (cfg.scene === 'waves') {
        const bands = 7;
        for (let b = 0; b < bands; b++) {
          ctx.beginPath();
          const baseY = height * (0.18 + b * 0.11);
          const amp = 18 + b * 4;
          const freq = 0.0045 + b * 0.0007;
          const speedOffset = t * (0.85 + b * 0.14);

          for (let x = 0; x <= width; x += 14) {
            let pointerBump = 0;
            if (cfg.cursorReactive && pointer.active) {
              const dx = x - pointer.x;
              const dy = baseY - pointer.y;
              const d = Math.hypot(dx, dy);
              if (d < 190) {
                pointerBump = Math.sin((1 - d / 190) * Math.PI) * (pointer.y < baseY ? 28 : -28);
              }
            }
            const y =
              baseY +
              Math.sin(x * freq + speedOffset + b) * amp +
              Math.cos(x * freq * 0.5 - speedOffset * 0.7) * (amp * 0.45) +
              pointerBump;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }

          ctx.strokeStyle =
            b % 3 === 0
              ? `rgba(${primaryRgb}, ${0.22 * alphaScale})`
              : `rgba(${secondaryRgb}, ${0.14 * alphaScale})`;
          ctx.lineWidth = b % 3 === 0 ? 1.6 : 1;
          ctx.stroke();
        }
      } else {
        // Spatial Matrix scene
        const spacing = 44;
        for (let x = spacing / 2; x < width; x += spacing) {
          for (let y = spacing / 2; y < height; y += spacing) {
            const wave = Math.sin(x * 0.015 + y * 0.015 - t * 1.6);
            let boost = 0;
            if (cfg.cursorReactive && pointer.active) {
              const dist = Math.hypot(x - pointer.x, y - pointer.y);
              if (dist < 150) boost = (1 - dist / 150) * 0.65;
            }
            const radius = 1.1 + Math.max(0, wave) * 1.2 + boost * 2.1;
            const op = (0.08 + Math.max(0, wave) * 0.16 + boost * 0.35) * alphaScale;
            ctx.fillStyle = boost > 0.25 ? `rgba(${primaryRgb}, ${op})` : `rgba(${secondaryRgb}, ${op})`;
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // Click shockwave ripples
      for (let i = pulses.length - 1; i >= 0; i--) {
        const pulse = pulses[i];
        pulse.radius += 190 * dt;
        pulse.alpha -= 0.75 * dt;
        if (pulse.alpha <= 0) {
          pulses.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(${primaryRgb}, ${pulse.alpha * 0.5 * alphaScale})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(pulse.x, pulse.y, pulse.radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [onTimeUpdate, timeRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full"
    />
  );
}
