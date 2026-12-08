import { useEffect, useRef } from 'react';
import type { Level } from './levels';

type Cfg = NonNullable<Level['particles']>;
type P = { x: number; y: number; s: number; r: number; spin: number };

/** Canvas layer for rain, snow, dust, leaves and debris. Draws one still frame when motion is reduced. */
export default function Particles({ cfg, intensity, still }: { cfg: Cfg; intensity: number; still: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d')!;
    let w = 0, h = 0, raf = 0;
    const n = Math.round(cfg.count * intensity);
    const ps: P[] = Array.from({ length: n }, () => ({
      x: Math.random(), y: Math.random(), s: 0.5 + Math.random(), r: Math.random() * 6.28, spin: Math.random() - 0.5,
    }));

    const fit = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const ro = new ResizeObserver(() => { fit(); if (still) draw(); });
    ro.observe(canvas);
    fit();

    function draw() {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = ctx.strokeStyle = cfg.color;
      for (const p of ps) {
        const x = p.x * w, y = p.y * h;
        switch (cfg.kind) {
          case 'rain':
            ctx.lineWidth = 1.2 * p.s;
            ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - cfg.vx * 1.4 * p.s, y - cfg.vy * 1.4 * p.s); ctx.stroke();
            break;
          case 'snow':
            ctx.beginPath(); ctx.arc(x, y, 1.2 + p.s * 1.6, 0, 6.28); ctx.fill();
            break;
          case 'dust':
            ctx.globalAlpha = 0.3 + p.s * 0.4;
            ctx.fillRect(x, y, 8 + p.s * 26, 1 + p.s);
            ctx.globalAlpha = 1;
            break;
          default: // leaves, debris
            ctx.save(); ctx.translate(x, y); ctx.rotate(p.r);
            if (cfg.kind === 'leaves' || p.s > 1.2) {
              ctx.beginPath(); ctx.ellipse(0, 0, 6 * p.s, 2.6 * p.s, 0, 0, 6.28); ctx.fill();
            } else {
              ctx.fillRect(-5 * p.s, -3 * p.s, 10 * p.s, 6 * p.s);
            }
            ctx.restore();
        }
      }
    }

    function tick() {
      const speed = (w / 1000) * intensity;
      for (const p of ps) {
        p.x += (cfg.vx * p.s * speed) / w;
        p.y += (cfg.vy * p.s * speed + Math.sin(p.r) * 0.6) / h;
        p.r += p.spin * 0.2;
        if (p.x < -0.05) { p.x = 1.05; p.y = Math.random(); }
        if (p.x > 1.05) p.x = -0.05;
        if (p.y > 1.02) { p.y = -0.02; p.x = Math.random() * 1.1; }
      }
      draw();
      raf = requestAnimationFrame(tick);
    }

    if (still) draw(); else tick();
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, [cfg, intensity, still]);

  return <canvas ref={ref} className="particles" aria-hidden />;
}
