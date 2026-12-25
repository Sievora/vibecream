import {useEffect, useRef} from 'react';
import {createPortal} from 'react-dom';

export interface ConfettiOrigin {
  x: number;
  y: number;
  id: number;
}

interface ConfettiBurstProps {
  origin: ConfettiOrigin | null;
  onComplete?: () => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  color: string;
  rotation: number;
  vRot: number;
  tilt: number;
  vTilt: number;
  shape: 'rect' | 'strip' | 'dot';
  gravity: number;
  drag: number;
  life: number;
  maxLife: number;
}

const COLORS = [
  '#256b1c', // moss green
  '#9bc967', // sage tile
  '#114229', // deep pine
  '#e6b94c', // warm golden jojoba
  '#ded6b0', // butter cream label
  '#4f9e38', // fresh fern
  '#f5f5f1', // alabaster
  '#141512', // ink accent
];

/**
 * Full-viewport physics confetti burst originating from an exact button coordinate.
 * Renders in a pointer-events-none portal above drawers/modals and cleans up automatically.
 */
export function ConfettiBurst({origin, onComplete}: ConfettiBurstProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    if (!origin) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (prefersReducedMotion) {
      onCompleteRef.current?.();
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize, {passive: true});

    const particles: Particle[] = [];
    const count = 88;
    const shapes: Particle['shape'][] = ['rect', 'strip', 'rect', 'dot', 'strip'];

    for (let i = 0; i < count; i++) {
      // Fan predominantly upward & outward from the Confirm Order button
      const spread = (Math.random() - 0.5) * Math.PI * 1.15;
      const angle = -Math.PI / 2 + spread;
      const speed = 280 + Math.random() * 540;
      const shape = shapes[i % shapes.length];
      const w = shape === 'strip' ? 11 + Math.random() * 6 : shape === 'dot' ? 6 + Math.random() * 3 : 8 + Math.random() * 4;
      const h = shape === 'strip' ? 4 + Math.random() * 2 : shape === 'dot' ? w : 6 + Math.random() * 3;

      particles.push({
        x: origin.x + (Math.random() - 0.5) * 90,
        y: origin.y + (Math.random() - 0.5) * 14,
        vx: Math.cos(angle) * speed + (Math.random() - 0.5) * 90,
        vy: Math.sin(angle) * speed - Math.random() * 140,
        w,
        h,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 12,
        tilt: Math.random() * Math.PI * 2,
        vTilt: 6 + Math.random() * 10,
        shape,
        gravity: 560 + Math.random() * 260,
        drag: 0.968 + Math.random() * 0.014,
        life: 0,
        maxLife: 1.55 + Math.random() * 0.95,
      });
    }

    let rafId = 0;
    let lastTime = performance.now();

    const frame = (now: number) => {
      const dt = Math.min(0.032, Math.max(0.004, (now - lastTime) / 1000));
      lastTime = now;

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      let alive = 0;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) continue;
        alive++;

        const dragFactor = Math.pow(p.drag, dt * 60);
        p.vx *= dragFactor;
        p.vy = p.vy * dragFactor + p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rotation += p.vRot * dt;
        p.tilt += p.vTilt * dt;

        const progress = p.life / p.maxLife;
        const alpha = progress > 0.68 ? Math.max(0, 1 - (progress - 0.68) / 0.32) : 1;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.scale(1, Math.cos(p.tilt));
        ctx.fillStyle = p.color;

        if (p.shape === 'dot') {
          ctx.beginPath();
          ctx.arc(0, 0, p.w * 0.5, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        }

        ctx.restore();
      }

      if (alive > 0) {
        rafId = requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        onCompleteRef.current?.();
      }
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [origin]);

  if (!origin) return null;

  return createPortal(
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[80] h-full w-full"
    />,
    document.body,
  );
}
