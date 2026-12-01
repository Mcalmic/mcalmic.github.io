'use client'

import { useEffect, useRef, type RefObject } from 'react';
import Link from 'next/link';
import { projects } from '../lib/projects';

// Three high-signal facts under the name
const BADGES = [
  { big: 'Grand Prize', small: 'GCC Summer Jam · Lyin’ Jack', href: '/Projects/lyinjack' },
  { big: '10,000+', small: 'players on spotcheck.lol', href: '/Projects/spotcheck' },
  { big: 'Top 0.05%', small: 'TFT & Pokémon TCG player', href: undefined },
];

export function Badges() {
  return (
    <ul className="grid gap-2 sm:grid-cols-3">
      {BADGES.map(b => {
        const body = (
          <>
            <span className="block text-2xl font-bold leading-none text-accent-strong">{b.big}</span>
            <span className="mt-1 block text-[11px] font-semibold uppercase tracking-wide text-muted">{b.small}</span>
          </>
        );
        const cls = 'block h-full rounded-xl border-2 border-border bg-surface/90 px-3 py-2.5 shadow-sm backdrop-blur transition';
        return (
          <li key={b.big}>
            {b.href ? <Link href={b.href} className={`${cls} hover:-translate-y-0.5 hover:border-accent-strong`}>{body}</Link> : <div className={cls}>{body}</div>}
          </li>
        );
      })}
    </ul>
  );
}

// ---------------------------------------------------------------------------------------
// Floating project bubbles: drift slowly, get pushed away by the cursor, and stay out of
// the box around the text (`avoid`) so the copy stays readable.

const floaters = projects.map(p => ({
  title: p.title,
  link: p.link,
  image: p.imageUrl,
  base: p.featured !== undefined ? 70 : p.result === 'Hobby project' ? 46 : 54,
}));

interface Body { x: number; y: number; vx: number; vy: number; r: number; phase: number }

// interactive={false}: purely decorative, the cursor neither pushes nor clicks them
export function FloatingBubbles({ avoid, interactive = true }: { avoid: RefObject<HTMLElement | null>; interactive?: boolean }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const els = useRef<(HTMLAnchorElement | null)[]>([]);
  const MAX = 110;

  useEffect(() => {
    const box = boxRef.current!;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = box.clientWidth, h = box.clientHeight;
    const scale = () => Math.min(1, Math.max(0.45, Math.min(w / 1000, h / 950)));
    const mouse = { x: -9999, y: -9999 };
    const rect = () => {
      const a = avoid.current?.getBoundingClientRect();
      const b = box.getBoundingClientRect();
      return a ? { l: a.left - b.left - 16, t: a.top - b.top - 16, r: a.right - b.left + 16, btm: a.bottom - b.top + 16 } : null;
    };

    // Start spread around the edges, outside the text box
    const bodies: Body[] = floaters.map((f, i) => {
      const a = (i / floaters.length) * Math.PI * 2 + Math.random() * 0.4;
      return {
        x: w / 2 + Math.cos(a) * w * 0.42,
        y: h / 2 + Math.sin(a) * h * 0.4,
        vx: 0, vy: 0,
        r: f.base * scale(),
        phase: Math.random() * Math.PI * 2,
      };
    });

    let t = 0;
    const step = (draw: boolean) => {
      t++;
      const ex = rect();
      // Shrink the bubbles when the columns beside the text get narrow, so the biggest
      // one (70px radius at full size, plus its outline) still fits beside the text
      const side = ex ? Math.min(ex.l, w - ex.r) : w;
      const s = Math.max(0.3, Math.min(scale(), (side - 24) / 150));
      bodies.forEach((b, i) => {
        b.r += (floaters[i].base * s - b.r) * 0.05;
        const before = Math.hypot(b.vx, b.vy);
        if (!still) {
          b.vx += Math.cos(t * 0.004 + b.phase) * 0.02;
          b.vy += Math.sin(t * 0.005 + b.phase * 1.3) * 0.02;
        }
        // The cursor shoves nearby bubbles away
        const mx = b.x - mouse.x, my = b.y - mouse.y;
        const md = Math.hypot(mx, my);
        const reach = b.r + 90;
        if (interactive && md < reach && md > 0.01) {
          const f = (1 - md / reach) * 1.4;
          b.vx += (mx / md) * f;
          b.vy += (my / md) * f;
        }
        // Stay out of the text box: push out along the nearest side
        if (ex) {
          const cx = Math.max(ex.l, Math.min(b.x, ex.r));
          const cy = Math.max(ex.t, Math.min(b.y, ex.btm));
          const inside = b.x > ex.l && b.x < ex.r && b.y > ex.t && b.y < ex.btm;
          if (inside) {
            const opts = [[b.x - ex.l, -1, 0], [ex.r - b.x, 1, 0], [b.y - ex.t, 0, -1], [ex.btm - b.y, 0, 1]] as const;
            const [, dx, dy] = opts.reduce((m, o) => (o[0] < m[0] ? o : m));
            b.vx += dx * 0.6; b.vy += dy * 0.6;
          } else {
            const dx = b.x - cx, dy = b.y - cy;
            const d = Math.hypot(dx, dy);
            if (d < b.r) { b.vx += (dx / d) * (b.r - d) * 0.06; b.vy += (dy / d) * (b.r - d) * 0.06; }
          }
        }
        b.vx *= 0.95; b.vy *= 0.95;
        const sp = Math.hypot(b.vx, b.vy);
        const cap = Math.max(1.2, before * 0.97);
        if (sp > cap) { b.vx *= cap / sp; b.vy *= cap / sp; }
        b.x += b.vx; b.y += b.vy;
      });
      // Soft collisions
      for (let i = 0; i < bodies.length; i++) for (let j = i + 1; j < bodies.length; j++) {
        const a = bodies[i], b = bodies[j];
        const dx = b.x - a.x, dy = b.y - a.y;
        const d = Math.hypot(dx, dy) || 0.01;
        const min = a.r + b.r + 12;
        if (d >= min) continue;
        const o = (min - d) / d * 0.25;
        a.x -= dx * o; a.y -= dy * o; b.x += dx * o; b.y += dy * o;
        a.vx -= dx / d * 0.05; a.vy -= dy / d * 0.05; b.vx += dx / d * 0.05; b.vy += dy / d * 0.05;
      }
      bodies.forEach((b, i) => {
        // Keep the whole outline on screen, not just the picture
        const m = b.r + 10;
        if (b.x < m) { b.x = m; b.vx = Math.abs(b.vx); }
        if (b.x > w - m) { b.x = w - m; b.vx = -Math.abs(b.vx); }
        if (b.y < m) { b.y = m; b.vy = Math.abs(b.vy); }
        if (b.y > h - m) { b.y = h - m; b.vy = -Math.abs(b.vy); }
        // Last word goes to the text box: a bubble touching it hops to the nearest spot
        // beside, above or below it that is still fully inside the section, so bubbles
        // never cover the text and never get pushed past the section's edges
        if (ex) {
          const L = ex.l - b.r, R = ex.r + b.r, T = ex.t - b.r, B = ex.btm + b.r;
          if (b.x > L && b.x < R && b.y > T && b.y < B) {
            const spots = [
              { x: L, y: b.y, ok: L >= m },
              { x: R, y: b.y, ok: R <= w - m },
              { x: b.x, y: T, ok: T >= m },
              { x: b.x, y: B, ok: B <= h - m },
            ];
            const valid = spots.filter(p => p.ok);
            const pick = (valid.length ? valid : spots).reduce((best, p) =>
              Math.hypot(p.x - b.x, p.y - b.y) < Math.hypot(best.x - b.x, best.y - b.y) ? p : best);
            if (pick.x !== b.x) b.vx = 0;
            if (pick.y !== b.y) b.vy = 0;
            b.x = Math.max(m, Math.min(w - m, pick.x));
            b.y = Math.max(m, Math.min(h - m, pick.y));
          }
        }
        if (!draw) return;
        const el = els.current[i];
        if (el) el.style.transform = `translate(${b.x - MAX}px, ${b.y - MAX}px) scale(${b.r / MAX})`;
      });
    };

    for (let k = 0; k < 300; k++) step(k === 299);
    let last = performance.now(), raf = 0;
    const tick = () => {
      const now = performance.now();
      const n = Math.min(12, Math.floor((now - last) / 16.7));
      if (n > 0) { last += n * 16.7; for (let k = 0; k < n; k++) step(k === n - 1); }
    };
    const loop = () => { tick(); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    const backup = setInterval(tick, 100);

    const onMove = (e: PointerEvent) => {
      const b = box.getBoundingClientRect();
      mouse.x = e.clientX - b.left; mouse.y = e.clientY - b.top;
    };
    const onLeave = () => { mouse.x = -9999; mouse.y = -9999; };
    const ro = new ResizeObserver(() => { w = box.clientWidth; h = box.clientHeight; });
    ro.observe(box);
    window.addEventListener('pointermove', onMove);
    document.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(raf); clearInterval(backup); ro.disconnect();
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, [avoid, interactive]);

  return (
    // Phones have no room beside the text, so the bubbles only show from md up
    <div ref={boxRef} aria-hidden={!interactive} className={`absolute inset-0 hidden overflow-hidden md:block ${interactive ? '' : 'pointer-events-none'}`}>
      {floaters.map((f, i) => (
        <Link
          key={f.title}
          ref={el => { els.current[i] = el; }}
          href={f.link}
          title={f.title}
          aria-label={f.title}
          tabIndex={interactive ? undefined : -1}
          className="absolute left-0 top-0 origin-center overflow-hidden rounded-full bg-foreground shadow-lg ring-[10px] ring-foreground transition-[box-shadow] duration-300 hover:ring-accent-strong"
          style={{ width: MAX * 2, height: MAX * 2, transform: 'translate(-9999px, 0)' }}
        >
          <img src={f.image} alt="" draggable={false} className="h-full w-full object-cover" />
        </Link>
      ))}
    </div>
  );
}

