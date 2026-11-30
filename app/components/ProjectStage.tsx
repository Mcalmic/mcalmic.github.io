'use client'

import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';
import Link from 'next/link';
import { projects as allProjects, skills, Project } from '../lib/projects';

// Groups, in order: this is a game design portfolio, so games lead.
// Each group has its own tint, used for its piece in the bento.
const groupDefs = [
  { id: 'games', label: 'Video games', tint: '244 154 193', edge: '184 46 110', match: (p: Project) => p.category === 'game' && p.showcase !== 'systems' },
  { id: 'tabletop', label: 'Tabletop', tint: '240 149 74', edge: '178 88 12', match: (p: Project) => p.showcase === 'systems' },
  { id: 'software', label: 'Web apps', tint: '63 182 198', edge: '22 120 136', match: (p: Project) => p.category === 'web' },
] as const;
type GroupId = (typeof groupDefs)[number]['id'];

interface Group { id: GroupId; label: string; tint: string; edge: string; items: Project[] }

// Within each group, featured projects first
const rank = (p: Project) => (p.showcase === 'featured' ? 0 : 1);
function buildGroups(list: Project[]): Group[] {
  return groupDefs
    .map(g => ({ id: g.id, label: g.label, tint: g.tint, edge: g.edge, items: list.filter(g.match).sort((a, b) => rank(a) - rank(b)) }))
    .filter(g => g.items.length > 0);
}

// Test mode (?many): repeats every project so the bento can be judged with ~3x as many
function withPlaceholders(list: Project[]) {
  return [1, 2, 3].flatMap(n => list.map(p => (n === 1 ? p : { ...p, title: `${p.title} ${n}` })));
}

// Does this project use the skill or tool?
const uses = (p: Project, term: string) => (p.skills as string[]).includes(term) || (p.tools ?? []).includes(term);

function externalLabel(url: string) {
  return url.includes('itch.io') ? 'Play on itch.io' : 'Visit site';
}

/* ------------------------------- Hero ------------------------------- */

// Footage fills the hero. Stills drift slowly so every project feels alive.
function Backdrop({ project, entering }: { project: Project; entering: boolean }) {
  return (
    <div className={`absolute inset-0 ${entering ? 'animate-fadein' : ''}`}>
      {project.videoUrl ? (
        <video src={project.videoUrl} poster={project.imageUrl} autoPlay loop muted playsInline className="h-full w-full object-cover" />
      ) : (
        <img src={project.imageUrl} alt="" className="h-full w-full object-cover motion-safe:animate-drift" />
      )}
    </div>
  );
}

function Links({ project }: { project: Project }) {
  return (
    <div className="flex flex-wrap gap-2">
      <Link href={project.link} className="rounded-lg bg-accent px-3.5 py-2 text-sm font-bold text-foreground transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
        Read about it
      </Link>
      {project.externalLink && (
        <a
          href={project.externalLink}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-lg border-2 border-white/40 px-3.5 py-1.5 text-sm font-bold text-white transition hover:border-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          {externalLabel(project.externalLink)} ↗
        </a>
      )}
    </div>
  );
}

function Hero({ project, previous }: { project: Project; previous: Project | null }) {
  return (
    <div className="relative h-full min-h-[300px] overflow-hidden rounded-2xl bg-foreground">
      {previous && <Backdrop key={`prev-${previous.title}`} project={previous} entering={false} />}
      <Backdrop key={project.title} project={project} entering />
      <div className="absolute inset-0 bg-gradient-to-t from-foreground via-foreground/45 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-r from-foreground/70 via-transparent to-transparent" />

      <div key={`info-${project.title}`} className="absolute inset-x-0 bottom-0 animate-fadein p-6 text-white lg:p-8">
        <h2 className="text-3xl font-bold lg:text-4xl">{project.title}</h2>
        {project.result && <p className="mt-1 text-lg font-bold text-accent">{project.result}</p>}
        <p className="mt-1 text-sm text-white/80">
          {project.role}{project.stack ? `, ${project.stack}` : ''}
        </p>
        <p className="mt-2 line-clamp-2 max-w-prose text-sm leading-relaxed text-white/90">
          {project.extendedDescription ?? project.description}
        </p>
        <div className="mt-4">
          <Links project={project} />
        </div>
      </div>
    </div>
  );
}

/* ------------------------------ Bento ------------------------------- */

interface ItemProps {
  href: string;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onFocus: () => void;
  onClick: (e: MouseEvent) => void;
}

const focusRing = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong';

// One picture tile with its title along the bottom. When a skill or tool is
// highlighted, the tiles that use it get an outline and the rest fade.
function Tile({ project, on, highlight, props }: { project: Project; on: boolean; highlight: string | null; props: ItemProps }) {
  const match = highlight !== null && uses(project, highlight);
  const dim = highlight !== null && !match;
  return (
    <Link
      {...props}
      data-item
      title={project.title}
      className={`group relative block h-full overflow-hidden rounded-lg bg-foreground transition duration-200 ${focusRing} ${dim ? 'opacity-25 saturate-0' : ''} ${match ? 'shadow-[0_0_0_3px_rgb(var(--accent-strong))]' : ''}`}
    >
      <img src={project.imageUrl} alt="" className={`absolute inset-0 h-full w-full object-cover transition duration-200 ${on ? '' : 'brightness-90 saturate-[.85] group-hover:brightness-100 group-hover:saturate-100'}`} />
      <span className="absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-foreground/90 to-transparent px-1.5 pb-1 pt-4 text-[11px] font-bold text-white">
        {project.title}
      </span>
      <span className={`pointer-events-none absolute inset-0 rounded-lg ring-inset transition ${on ? 'ring-[3px] ring-accent-strong' : 'ring-0'}`} />
    </Link>
  );
}

// Lay the projects out in a snake: left to right on one row, right to left on the
// next. Consecutive cells always touch, so every group is one connected piece, and
// a group that doesn't fill its rows wraps around into an L, S or T shape.
function packSnake(groups: Group[], cols: number) {
  const owner: Group[][] = [];
  const cells: { group: Group; project: Project; row: number; col: number }[] = [];
  let i = 0;
  for (const group of groups) {
    for (const project of group.items) {
      const row = Math.floor(i / cols);
      const step = i % cols;
      const col = row % 2 === 0 ? step : cols - 1 - step;
      (owner[row] ??= [])[col] = group;
      cells.push({ group, project, row, col });
      i++;
    }
  }
  return { cells, owner, rows: owner.length };
}

const COLS = 3;
// Outline geometry, in pixels
const RADIUS = 14; // outer corners
const INNER_RADIUS = 8; // inner (concave) corners
const GAP = 3; // half the space between neighbouring pieces
const LINE = 3; // outline thickness
const PAD = 10; // space between a tile and the edge of its cell

type Pt = [number, number];

// Trace the outline of a group's cells as one clockwise loop of grid corners.
// Each cell contributes the sides that don't face another cell of the same group.
function traceOutline(cells: { row: number; col: number }[]): Pt[] {
  const inGroup = new Set(cells.map(c => `${c.row},${c.col}`));
  const has = (r: number, c: number) => inGroup.has(`${r},${c}`);
  const next = new Map<string, Pt>();
  const add = (a: Pt, b: Pt) => next.set(a.join(','), b);
  for (const { row: r, col: c } of cells) {
    if (!has(r - 1, c)) add([c, r], [c + 1, r]);
    if (!has(r, c + 1)) add([c + 1, r], [c + 1, r + 1]);
    if (!has(r + 1, c)) add([c + 1, r + 1], [c, r + 1]);
    if (!has(r, c - 1)) add([c, r + 1], [c, r]);
  }
  const first = next.keys().next().value as string;
  const loop: Pt[] = [];
  let key = first;
  do {
    loop.push(key.split(',').map(Number) as Pt);
    key = next.get(key)!.join(',');
  } while (key !== first && loop.length <= next.size);
  // Keep only the corners
  return loop.filter((p, i) => {
    const a = loop[(i - 1 + loop.length) % loop.length];
    const b = loop[(i + 1) % loop.length];
    return !((a[0] === p[0] && p[0] === b[0]) || (a[1] === p[1] && p[1] === b[1]));
  });
}

// Turn a loop of grid corners into an SVG path: scaled to pixels, pulled in by
// `inset` so neighbouring pieces have a gap between them, with rounded corners
function outlinePath(loop: Pt[], cw: number, ch: number, inset: number) {
  const n = loop.length;
  const pts = loop.map(([x, y]) => [x * cw, y * ch] as Pt);
  const dir = (a: Pt, b: Pt): Pt => [Math.sign(b[0] - a[0]), Math.sign(b[1] - a[1])];
  // Clockwise on screen, so the inside is to the right of each edge
  const moved = pts.map((p, i) => {
    const d1 = dir(pts[(i - 1 + n) % n], p);
    const d2 = dir(p, pts[(i + 1) % n]);
    return [p[0] + inset * (-d1[1] - d2[1]), p[1] + inset * (d1[0] + d2[0])] as Pt;
  });
  let d = '';
  moved.forEach((p, i) => {
    const prev = moved[(i - 1 + n) % n];
    const next = moved[(i + 1) % n];
    const d1 = dir(prev, p);
    const d2 = dir(p, next);
    const convex = d1[0] * d2[1] - d1[1] * d2[0] > 0;
    const lenIn = Math.hypot(p[0] - prev[0], p[1] - prev[1]);
    const lenOut = Math.hypot(next[0] - p[0], next[1] - p[1]);
    const r = Math.min(convex ? RADIUS : INNER_RADIUS, lenIn / 2, lenOut / 2);
    const a: Pt = [p[0] - d1[0] * r, p[1] - d1[1] * r];
    const b: Pt = [p[0] + d2[0] * r, p[1] + d2[1] * r];
    d += `${i === 0 ? 'M' : 'L'}${a[0]},${a[1]} Q${p[0]},${p[1]} ${b[0]},${b[1]} `;
  });
  return d + 'Z';
}

function Bento({ groups, ordered, selected, highlight, focusGroup, itemProps }: {
  groups: Group[];
  ordered: Project[];
  selected: number;
  highlight: string | null;
  focusGroup: GroupId | null;
  itemProps: (p: Project) => ItemProps;
}) {
  const { cells, rows } = useMemo(() => packSnake(groups, COLS), [groups]);
  const gridRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  // The outlines are drawn in pixels, so redraw them when the bento changes size
  useEffect(() => {
    const el = gridRef.current;
    if (!el) return;
    const observer = new ResizeObserver(() => setWidth(el.clientWidth));
    observer.observe(el);
    setWidth(el.clientWidth);
    return () => observer.disconnect();
  }, []);

  const cw = width / COLS;
  const ch = cw * 0.75;
  const pieces = useMemo(
    () => (width === 0 ? [] : groups.map(g => ({ group: g, d: outlinePath(traceOutline(cells.filter(c => c.group === g)), cw, ch, GAP + LINE / 2) }))),
    [groups, cells, width, cw, ch],
  );

  return (
    <div ref={gridRef} className="relative grid grid-cols-3" style={{ gridTemplateRows: `repeat(${rows}, auto)` }}>
      {/* One outlined, tinted shape per group, behind the tiles */}
      <svg aria-hidden className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
        {pieces.map(({ group, d }) => (
          <path
            key={group.id}
            d={d}
            fill={`rgb(${group.tint} / 0.4)`}
            stroke={`rgb(${group.edge})`}
            strokeWidth={LINE}
            className={`transition-opacity duration-200 ${focusGroup !== null && focusGroup !== group.id ? 'opacity-30' : ''}`}
          />
        ))}
      </svg>
      {cells.map(({ group, project, row, col }) => {
        const faded = focusGroup !== null && focusGroup !== group.id;
        return (
          <div
            key={project.title}
            style={{ gridRow: row + 1, gridColumn: col + 1, padding: PAD }}
            className={`relative aspect-[4/3] transition-opacity duration-200 ${faded ? 'opacity-30' : ''}`}
          >
            <Tile project={project} on={ordered.indexOf(project) === selected} highlight={highlight} props={itemProps(project)} />
          </div>
        );
      })}
    </div>
  );
}

// Names the pieces. Pointing at one fades the other pieces.
function GroupKey({ groups, onHover }: { groups: Group[]; onHover: (id: GroupId | null) => void }) {
  return (
    <ul className="flex flex-wrap gap-x-3 gap-y-1 px-1 text-sm" onMouseLeave={() => onHover(null)}>
      {groups.map(g => (
        <li key={g.id} onMouseEnter={() => onHover(g.id)} className="flex cursor-default items-center gap-1.5 font-semibold text-foreground">
          <span className="h-3 w-3 rounded" style={{ background: `rgb(${g.tint} / 0.4)`, border: `2px solid rgb(${g.edge})` }} />
          {g.label}
        </li>
      ))}
    </ul>
  );
}

/* ------------------------- Skills and tools ------------------------- */

// Every skill and tool with how many projects use it. Pointing at one lights up
// those projects in the bento; clicking keeps it lit.
function SkillsAndTools({ list, active, pinned, onHover, onToggle }: {
  list: Project[];
  active: string | null;
  pinned: string | null;
  onHover: (term: string | null) => void;
  onToggle: (term: string) => void;
}) {
  const count = (term: string) => list.filter(p => uses(p, term)).length;
  const byUse = (terms: string[]) => terms.filter(t => count(t) > 0).sort((a, b) => count(b) - count(a));
  const rows = [
    { label: 'Skills', terms: byUse([...skills]) },
    { label: 'Tools', terms: byUse([...new Set(list.flatMap(p => p.tools ?? []))]) },
  ];

  return (
    <section aria-label="Skills and tools" className="rounded-2xl border-2 border-border bg-surface px-4 py-3">
      <dl className="grid gap-x-5 gap-y-2.5 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-start" onMouseLeave={() => onHover(null)}>
        {rows.map(row => (
          <div key={row.label} className="contents">
            <dt className="pt-1 text-base font-bold text-accent-strong">{row.label}</dt>
            <dd className="flex flex-wrap gap-1.5">
              {row.terms.map(term => {
                const on = active === term;
                const isPinned = pinned === term;
                return (
                  <button
                    key={term}
                    type="button"
                    aria-pressed={isPinned}
                    onMouseEnter={() => onHover(term)}
                    onFocus={() => onHover(term)}
                    onBlur={() => onHover(null)}
                    onClick={() => onToggle(term)}
                    className={`flex items-baseline gap-1.5 rounded-full border-2 px-3 py-1 text-sm font-semibold transition ${focusRing} ${
                      isPinned
                        ? 'border-accent-strong bg-accent-strong text-white'
                        : on
                          ? 'border-accent-strong bg-accent/40 text-foreground'
                          : 'border-border bg-background text-foreground hover:border-accent-strong'
                    }`}
                  >
                    {term}
                    <span className={`text-xs font-normal ${isPinned ? 'text-white/75' : 'text-muted'}`}>{count(term)}</span>
                  </button>
                );
              })}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/* ------------------------------ Section ----------------------------- */

// How long the pointer rests on a tile before the hero switches to it,
// so sweeping across the bento toward the hero doesn't change it on the way
const HOVER_DELAY_MS = 120;

export function ProjectStage() {
  const [many, setMany] = useState(false);
  const [selected, setSelected] = useState(0);
  const [previous, setPrevious] = useState<Project | null>(null);
  const [hoverTerm, setHoverTerm] = useState<string | null>(null);
  const [pinnedTerm, setPinnedTerm] = useState<string | null>(null);
  const [focusGroup, setFocusGroup] = useState<GroupId | null>(null);
  const highlight = hoverTerm ?? pinnedTerm;
  const fadeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const groups = useMemo(() => buildGroups(many ? withPlaceholders(allProjects) : allProjects), [many]);
  const ordered = useMemo(() => groups.flatMap(g => g.items), [groups]);
  const project = ordered[Math.min(selected, ordered.length - 1)];

  useEffect(() => {
    setMany(new URLSearchParams(window.location.search).has('many'));
    return () => {
      if (fadeTimer.current) clearTimeout(fadeTimer.current);
      if (hoverTimer.current) clearTimeout(hoverTimer.current);
    };
  }, []);

  const select = (i: number) => {
    if (i === selected) return;
    setPrevious(project);
    setSelected(i);
    if (fadeTimer.current) clearTimeout(fadeTimer.current);
    fadeTimer.current = setTimeout(() => setPrevious(null), 400);
  };

  const itemProps = (p: Project): ItemProps => {
    const i = ordered.indexOf(p);
    return {
      href: p.link,
      onMouseEnter: () => {
        if (hoverTimer.current) clearTimeout(hoverTimer.current);
        hoverTimer.current = setTimeout(() => select(i), HOVER_DELAY_MS);
      },
      onMouseLeave: () => { if (hoverTimer.current) clearTimeout(hoverTimer.current); },
      onFocus: () => select(i),
      onClick: (e: MouseEvent) => {
        // Touch screens can't hover: the first tap shows the project in the hero
        if (window.matchMedia('(hover: none)').matches && i !== selected) {
          e.preventDefault();
          select(i);
          if (heroRef.current && heroRef.current.getBoundingClientRect().top < 0) {
            heroRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }
      },
    };
  };

  // Arrow keys move to the nearest tile in that direction, like a game menu
  const onKeyDown = (e: KeyboardEvent) => {
    const dirs: Record<string, [number, number]> = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] };
    const dir = dirs[e.key];
    if (!dir) return;
    const items = [...(panelRef.current?.querySelectorAll<HTMLAnchorElement>('[data-item]') ?? [])];
    const current = items.find(el => el === document.activeElement);
    if (!current) return;
    e.preventDefault();
    const from = current.getBoundingClientRect();
    const fx = from.left + from.width / 2;
    const fy = from.top + from.height / 2;
    let best: HTMLAnchorElement | null = null;
    let bestScore = Infinity;
    for (const el of items) {
      if (el === current) continue;
      const r = el.getBoundingClientRect();
      const dx = r.left + r.width / 2 - fx;
      const dy = r.top + r.height / 2 - fy;
      const along = dx * dir[0] + dy * dir[1];
      if (along <= 1) continue;
      const across = Math.abs(dx * dir[1]) + Math.abs(dy * dir[0]);
      const score = along + across * 2;
      if (score < bestScore) { bestScore = score; best = el; }
    }
    best?.focus();
    best?.scrollIntoView({ block: 'nearest' });
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <h1 className="text-3xl font-bold text-accent-strong sm:text-4xl">Projects</h1>
        {/* Prototype only: preview the bento with more projects */}
        <label className="flex cursor-pointer items-center gap-1.5 text-sm text-muted">
          <input type="checkbox" checked={many} onChange={e => { setMany(e.target.checked); setSelected(0); }} className="accent-[rgb(var(--accent-strong))]" />
          3× projects
        </label>
      </div>

      <div className="mt-4 grid gap-4 md:h-[min(66vh,600px)] md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div ref={heroRef} className="scroll-mt-4 aspect-[4/5] sm:aspect-video md:aspect-auto">
          {project && <Hero project={project} previous={previous} />}
        </div>
        <div className="flex min-h-0 flex-col overflow-hidden rounded-2xl border-2 border-border bg-surface max-md:max-h-[85vh]">
          <div className="border-b-2 border-border px-2 py-2">
            <GroupKey groups={groups} onHover={setFocusGroup} />
          </div>
          <div
            ref={panelRef}
            onKeyDown={onKeyDown}
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2 [scrollbar-color:rgb(var(--border))_transparent] [scrollbar-width:thin]"
          >
            <Bento groups={groups} ordered={ordered} selected={selected} highlight={highlight} focusGroup={focusGroup} itemProps={itemProps} />
          </div>
        </div>
      </div>

      <div className="mt-4">
        <SkillsAndTools
          list={ordered}
          active={highlight}
          pinned={pinnedTerm}
          onHover={setHoverTerm}
          onToggle={t => setPinnedTerm(pinnedTerm === t ? null : t)}
        />
      </div>
    </div>
  );
}
