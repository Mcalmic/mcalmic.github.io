'use client'

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { projects, uses } from '../lib/projects';
import { jobs } from '../lib/experience';

// EXPERIMENT: every project (and the job) as a floating bubble. Size = how much there
// is to read about it: writeups are biggest, then work, then jam games, then hobby bits.
// A tiny physics sim packs them; pointing at a skill pulls the projects that use it
// into the middle and shoves the rest to the edges. Bubbles can be dragged and flung.

type Kind = 'writeup' | 'work' | 'project';

interface Bubble {
  id: string;
  title: string;
  link: string;
  image: string;
  kind: Kind;
  role?: string;
  result?: string;
  blurb: string;
  skills: readonly string[];
  tools?: string[];
  // Radius at scale 1 (a ~1000px wide chart)
  base: number;
}

const WRITEUP_SIZE = [150, 132, 128, 116];

const bubbles: Bubble[] = [
  ...projects.map((p): Bubble => {
    const writeup = p.featured !== undefined;
    return {
      id: p.slug || p.title,
      title: p.title,
      link: p.link,
      image: p.imageUrl,
      kind: writeup ? 'writeup' : 'project',
      role: p.role,
      result: p.result,
      blurb: p.description,
      skills: p.skills,
      tools: p.tools,
      base: writeup
        ? WRITEUP_SIZE[(p.featured ?? 1) - 1] ?? 112
        : p.result === 'Hobby project' ? 58
        : p.skills.length <= 1 ? 54
        : 72,
    };
  }),
  ...jobs.map((j): Bubble => ({
    id: `job-${j.slug}`,
    title: j.org,
    link: j.link,
    image: j.mediaUrl,
    kind: 'work',
    role: j.role,
    result: j.dates,
    blurb: j.blurb,
    skills: j.skills,
    tools: j.tools,
    base: 108,
  })),
];

// m and d ease between 0 and 1 for "lit by the skill" and "dimmed by the skill", so a
// change of skill fades the forces in rather than flipping them in one frame
interface Body { x: number; y: number; vx: number; vy: number; r: number; phase: number; m: number; d: number }

const PAD = 14;

export function BubbleChart({ highlight: liveHighlight }: { highlight: string | null }) {
  // Sweeping the mouse across the skill chips fires a new skill every few frames. Only
  // react once the pointer rests on one, so the bubbles don't lurch back and forth.
  const [highlight, setHighlight] = useState(liveHighlight);
  useEffect(() => {
    const id = setTimeout(() => setHighlight(liveHighlight), liveHighlight === null ? 250 : 140);
    return () => clearTimeout(id);
  }, [liveHighlight]);
  const router = useRouter();
  const boxRef = useRef<HTMLDivElement>(null);
  const elRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const bodies = useRef<Body[]>([]);
  const size = useRef({ w: 1000, h: 700, scale: 1 });
  const [height, setHeight] = useState(700);
  const [hovered, setHovered] = useState<number | null>(null);
  const hoveredRef = useRef<number | null>(null);
  const highlightRef = useRef<string | null>(highlight);
  // While dragging, the bubble chases (tx, ty) instead of sitting on the cursor
  const drag = useRef<{ i: number; dx: number; dy: number; moved: boolean; startX: number; startY: number; tx: number; ty: number } | null>(null);
  const suppressClick = useRef(false);

  hoveredRef.current = hovered;
  highlightRef.current = highlight;

  // Biggest radius any bubble can reach, so each element can be sized once and scaled with a transform
  const maxR = useMemo(() => Math.max(...bubbles.map(b => b.base)) * 1.35, []);

  // Measure the chart and lay the bubbles out on a spiral to start
  useEffect(() => {
    const box = boxRef.current!;
    const measure = () => {
      const w = box.clientWidth;
      const scale = Math.min(1.05, Math.max(0.4, (w / 1000) * 0.86));
      const h = Math.max(440, Math.round(w * (w < 640 ? 1.5 : 0.66)));
      size.current = { w, h, scale };
      setHeight(h);
    };
    measure();
    if (bodies.current.length === 0) {
      const { w, h } = size.current;
      // Biggest first so they settle in the middle
      const order = bubbles.map((_, i) => i).sort((a, b) => bubbles[b].base - bubbles[a].base);
      bodies.current = bubbles.map(() => ({ x: 0, y: 0, vx: 0, vy: 0, r: 0, phase: 0, m: 0, d: 0 }));
      order.forEach((i, k) => {
        const a = k * 2.4;
        const d = 30 + k * 22;
        bodies.current[i] = { x: w / 2 + Math.cos(a) * d, y: h / 2 + Math.sin(a) * d, vx: 0, vy: 0, r: 0, phase: Math.random() * Math.PI * 2, m: 0, d: 0 };
      });
    }
    const ro = new ResizeObserver(measure);
    ro.observe(box);
    return () => ro.disconnect();
  }, []);

  // The physics loop. Positions go straight onto the DOM so React doesn't re-render every frame.
  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let t = 0;
    const step = (draw: boolean) => {
      t += 1;
      const { w, h, scale } = size.current;
      const hl = highlightRef.current;
      const hov = hoveredRef.current;
      const bs = bodies.current;
      const cx = w / 2, cy = h / 2;

      const aspect = w / h;
      bs.forEach((b, i) => {
        const bub = bubbles[i];
        const match = hl !== null && uses(bub, hl);
        const dim = hl !== null && !match;
        b.m += ((match ? 1 : 0) - b.m) * 0.04;
        b.d += ((dim ? 1 : 0) - b.d) * 0.04;
        // Size eases slowly toward its target
        const target = bub.base * scale * (1 + 0.15 * b.m - 0.38 * b.d) * (hov === i ? 1.1 : 1);
        b.r += (target - b.r) * 0.05;
        const dr = drag.current;
        if (dr?.i === i) {
          // Spring toward the cursor with some lag, so it trails behind smoothly.
          // Its velocity is kept, so letting go throws it.
          if (dr.moved) {
            b.vx += (dr.tx - b.x) * 0.02;
            b.vy += (dr.ty - b.y) * 0.02;
            b.vx *= 0.82;
            b.vy *= 0.82;
            b.x += b.vx;
            b.y += b.vy;
          }
          return;
        }
        // Forces can't speed a bubble past the limit, but a thrown one keeps its momentum
        const before = Math.hypot(b.vx, b.vy);

        // Gentle gravity toward the middle, squashed to fill a wide box. Lit bubbles pull
        // in a little harder; dim ones barely, so the lit cluster drifts them outward.
        const g = 0.0035 * (1 + b.m - 0.8 * b.d);
        b.vx += (cx - b.x) * g / Math.max(1, aspect);
        b.vy += (cy - b.y) * g * Math.max(1, aspect) * 0.9;
        if (b.d > 0.01) {
          const dx = b.x - cx, dy = b.y - cy;
          const d = Math.hypot(dx, dy) || 1;
          b.vx += (dx / d) * 0.05 * b.d;
          b.vy += (dy / d) * 0.05 * b.d;
        }
        // A slow wander so the whole thing breathes
        if (!still) {
          b.vx += Math.cos(t * 0.006 + b.phase) * 0.02;
          b.vy += Math.sin(t * 0.007 + b.phase * 1.7) * 0.02;
        }
        // Low friction plus a speed limit: drifts like it's underwater
        b.vx *= 0.93;
        b.vy *= 0.93;
        const sp = Math.hypot(b.vx, b.vy);
        const cap = Math.max(2.2, before * 0.93);
        if (sp > cap) { b.vx *= cap / sp; b.vy *= cap / sp; }
        b.x += b.vx;
        b.y += b.vy;
      });

      // Soft collisions: overlapping bubbles nudge each other's velocity and only correct
      // part of the overlap each frame, so they ease apart instead of snapping
      for (let pass = 0; pass < 2; pass++) for (let i = 0; i < bs.length; i++) {
        for (let j = i + 1; j < bs.length; j++) {
          const a = bs[i], b = bs[j];
          const dx = b.x - a.x, dy = b.y - a.y;
          const d = Math.hypot(dx, dy) || 0.01;
          const min = a.r + b.r + PAD;
          if (d >= min) continue;
          const nx = dx / d, ny = dy / d;
          const overlap = min - d;
          const ia = drag.current?.i === i, ib = drag.current?.i === j;
          const wa = ia ? 0 : ib ? 1 : b.r / (a.r + b.r);
          const wb = ib ? 0 : ia ? 1 : a.r / (a.r + b.r);
          const fix = overlap * 0.45;
          const kick = Math.min(overlap * 0.02, 0.6);
          a.x -= nx * fix * wa; a.y -= ny * fix * wa;
          b.x += nx * fix * wb; b.y += ny * fix * wb;
          a.vx -= nx * kick * wa; a.vy -= ny * kick * wa;
          b.vx += nx * kick * wb; b.vy += ny * kick * wb;
        }
      }

      // Walls, with a little bounce
      bs.forEach((b, i) => {
        const m = b.r + 10;
        if (b.x < m) { b.x = m; b.vx = Math.abs(b.vx) * 0.3; }
        if (b.x > w - m) { b.x = w - m; b.vx = -Math.abs(b.vx) * 0.3; }
        if (b.y < m) { b.y = m; b.vy = Math.abs(b.vy) * 0.3; }
        if (b.y > h - m) { b.y = h - m; b.vy = -Math.abs(b.vy) * 0.3; }
        if (!draw) return;
        const el = elRefs.current[i];
        if (el) el.style.transform = `translate(${b.x - maxR}px, ${b.y - maxR}px) scale(${b.r / maxR})`;
      });
    };

    // Settle the layout before the first paint so it doesn't explode outward on load
    if (t === 0) for (let k = 0; k < 1200; k++) step(k === 1199);

    // Run one sim step per 60th of a second of real time. rAF drives it normally; the
    // interval keeps it going (in bigger steps) when the browser throttles rAF.
    let last = performance.now();
    const tick = () => {
      const now = performance.now();
      const n = Math.min(12, Math.floor((now - last) / 16.7));
      if (n > 0) {
        last += n * 16.7;
        for (let k = 0; k < n; k++) step(k === n - 1);
      }
    };
    const loop = () => { tick(); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    const backup = setInterval(tick, 100);
    return () => { cancelAnimationFrame(raf); clearInterval(backup); };
  }, [maxR]);

  // Dragging and flinging
  const local = (e: React.PointerEvent) => {
    const rect = boxRef.current!.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };
  const onDown = (i: number) => (e: React.PointerEvent) => {
    // On touch screens a finger on a bubble scrolls the page instead; tapping still opens it
    if (e.button !== 0 || e.pointerType === 'touch') return;
    const p = local(e);
    const b = bodies.current[i];
    drag.current = { i, dx: b.x - p.x, dy: b.y - p.y, moved: false, startX: p.x, startY: p.y, tx: b.x, ty: b.y };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const p = local(e);
    if (!d.moved && Math.hypot(p.x - d.startX, p.y - d.startY) > 4) d.moved = true;
    d.tx = p.x + d.dx;
    d.ty = p.y + d.dy;
  };
  const onUp = () => {
    const d = drag.current;
    if (!d) return;
    if (d.moved) suppressClick.current = true;
    drag.current = null;
  };

  const shown = hovered !== null ? bubbles[hovered] : null;

  return (
    <div>
      <div
        ref={boxRef}
        className="relative w-full touch-pan-y select-none overflow-hidden rounded-2xl border-2 border-border bg-surface/60"
        style={{ height }}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        {/* Faint rings so the middle reads as "the spotlight" */}
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgb(var(--accent)/0.22),transparent_55%)]" />

        {bubbles.map((b, i) => {
          const match = highlight !== null && uses(b, highlight);
          const dim = highlight !== null && !match;
          const big = b.kind !== 'project';
          const ring =
            match ? 'ring-[16px] ring-accent-strong'
            : b.kind === 'writeup' ? 'ring-[10px] ring-accent-strong/80'
            : b.kind === 'work' ? 'ring-[10px] ring-foreground/70'
            : 'ring-[10px] ring-border';
          return (
            <a
              key={b.id}
              ref={el => { elRefs.current[i] = el; }}
              href={b.link}
              aria-label={`${b.title}${b.result ? `, ${b.result}` : ''}`}
              draggable={false}
              onClick={e => {
                e.preventDefault();
                if (suppressClick.current) { suppressClick.current = false; return; }
                router.push(b.link);
              }}
              onPointerDown={onDown(i)}
              onPointerEnter={() => setHovered(i)}
              onPointerLeave={() => setHovered(h => (h === i ? null : h))}
              onFocus={() => setHovered(i)}
              onBlur={() => setHovered(h => (h === i ? null : h))}
              className={`group absolute left-0 top-0 origin-center cursor-grab overflow-hidden rounded-full bg-foreground shadow-lg outline-none ring-offset-4 ring-offset-surface transition-[opacity,filter,box-shadow] duration-300 active:cursor-grabbing focus-visible:ring-[18px] ${ring} ${dim ? 'opacity-35 grayscale' : ''}`}
              style={{ width: maxR * 2, height: maxR * 2, transform: 'translate(-9999px, 0)' }}
            >
              <img src={b.image} alt="" draggable={false} className="pointer-events-none h-full w-full object-cover transition duration-500 group-hover:scale-110" />
              <span className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center bg-gradient-to-t from-black/85 via-black/50 to-transparent px-[18%] pb-[13%] pt-[16%] text-center">
                {big && (
                  <span className="mb-2 rounded-full bg-accent-strong px-4 py-1 text-[26px] font-bold uppercase tracking-wider text-white">
                    {b.kind === 'work' ? 'Work' : 'Writeup'}
                  </span>
                )}
                <span className={`font-bold leading-tight text-white ${big ? 'text-[44px]' : 'text-[52px]'}`}>{b.title}</span>
              </span>
            </a>
          );
        })}

        <p className="pointer-events-none absolute bottom-3 right-4 text-xs text-muted">
          try dragging them around :)
        </p>
      </div>

      {/* What you're pointing at */}
      <div aria-live="polite" className="mt-3 min-h-[4.5rem] rounded-xl border-2 border-border bg-surface px-4 py-3">
        {shown ? (
          <>
            <p className="font-bold text-foreground">
              {shown.title}
              {shown.result && <span className="ml-2 text-sm font-semibold text-accent-strong">{shown.result}</span>}
              <span className="ml-2 rounded-full border border-border px-2 py-0.5 text-[11px] font-semibold uppercase text-muted">
                {shown.kind === 'writeup' ? 'Writeup' : shown.kind === 'work' ? 'Work' : 'Project'}
              </span>
            </p>
            {shown.role && <p className="text-sm text-muted">{shown.role}</p>}
            <p className="mt-1 text-sm text-foreground">{shown.blurb}</p>
          </>
        ) : (
          <p className="text-sm text-muted">Hover a bubble for more info and you can click to open it.</p>
        )}
      </div>
    </div>
  );
}
