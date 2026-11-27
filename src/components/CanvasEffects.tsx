import { useEffect, useRef } from 'react';
import { useAppSelector } from '../store/hooks';
import { selectPaused } from '../store/uiSlice';

interface Bubble {
  x: number;
  y: number;
  r: number;
  v: number;
  a: number;
  p: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  decay: number;
  bubble: boolean;
  color: string;
  rot: number;
}

const SPARKLE_COLORS = ['#fff', '#c4b5fd', '#93c5fd', '#fde9ae'];

const rand = (a: number, b: number): number => a + Math.random() * (b - a);

export function CanvasEffects() {
  const paused = useAppSelector(selectPaused);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(paused);
  const particlesRef = useRef<Particle[]>([]);

  useEffect(() => {
    pausedRef.current = paused;
    if (paused) {
      particlesRef.current = [];
    }
  }, [paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let dpr = 1;
    let lastEmit = 0;
    let animationId = 0;

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const bubbles: Bubble[] = Array.from({ length: 42 }, () => ({
      x: rand(0, 1),
      y: rand(0, h),
      r: rand(3, 31),
      v: rand(0.18, 0.75),
      a: rand(0.1, 0.28),
      p: rand(0, 6),
    }));

    const emit = (x: number, y: number, burst: boolean) => {
      const count = burst ? 55 : 3;
      for (let i = 0; i < count; i++) {
        const angle = rand(0, 6.283);
        const velocity = rand(0.4, burst ? 6 : 1.5);
        particlesRef.current.push({
          x,
          y,
          vx: Math.cos(angle) * velocity,
          vy: Math.sin(angle) * velocity,
          r: rand(1.4, burst ? 5 : 3.5),
          life: 1,
          decay: rand(0.014, 0.035),
          bubble: burst && Math.random() < 0.35,
          color: SPARKLE_COLORS[Math.floor(rand(0, 4))],
          rot: rand(0, 6),
        });
      }
    };

    const drawBubble = (x: number, y: number, r: number, a: number) => {
      ctx.save();
      ctx.globalAlpha = a;
      const gradient = ctx.createRadialGradient(
        x - r * 0.35,
        y - r * 0.4,
        0,
        x,
        y,
        r,
      );
      gradient.addColorStop(0, '#dce9ff88');
      gradient.addColorStop(0.65, '#968bff12');
      gradient.addColorStop(1, '#c4b5fd66');
      ctx.fillStyle = gradient;
      ctx.strokeStyle = '#e1dcff';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 6.283);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };

    const frame = () => {
      ctx.clearRect(0, 0, w, h);

      if (!pausedRef.current) {
        for (const b of bubbles) {
          b.y -= b.v;
          b.p += 0.01;
          if (b.y < -b.r) {
            b.y = h + b.r;
            b.x = rand(0, 1);
          }
          drawBubble(b.x * w + Math.sin(b.p) * 16, b.y, b.r, b.a);
        }

        for (const p of particlesRef.current) {
          p.x += p.vx;
          p.y += p.vy;
          p.vy -= 0.012;
          p.life -= p.decay;
          p.rot += 0.03;
          if (p.life <= 0) continue;

          if (p.bubble) {
            drawBubble(p.x, p.y, p.r * 2.5, p.life * 0.65);
            continue;
          }

          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.globalAlpha = p.life;
          ctx.fillStyle = p.color;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 7;
          ctx.beginPath();
          for (let i = 0; i < 8; i++) {
            const angle = (i * Math.PI) / 4;
            const radius = i % 2 ? p.r * 0.24 : p.r;
            if (i === 0) {
              ctx.moveTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
            } else {
              ctx.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
            }
          }
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }

        particlesRef.current = particlesRef.current
          .filter((p) => p.life > 0)
          .slice(-650);
      }

      animationId = requestAnimationFrame(frame);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!pausedRef.current && performance.now() - lastEmit > 20) {
        lastEmit = performance.now();
        emit(e.clientX, e.clientY, false);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!pausedRef.current) {
        emit(e.clientX, e.clientY, true);
      }
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerdown', onPointerDown);
    animationId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, []);

  return <canvas ref={canvasRef} id="fx" aria-hidden="true" />;
}
