'use client'

import { useEffect, useRef, useState } from 'react';
import { Badges, FloatingBubbles } from './HeroBubbles';

const ABOUT =
  "I'm a Linguistics and Computer Science student at UCLA. I love every aspect of game development, especially game design and programming. I also co-created spotcheck.lol, a daily puzzle site for Teamfight Tactics players with 10,000+ lifetime users. Outside of making games, I'm also a top 0.05% Pokémon Card Game and TFT player.";

// The home section, styled like a game's title screen: a big logo on the site's grid,
// the about text typing out in a dialogue box, and project bubbles floating around it all.
export function HomeSection() {
  // The project bubbles float around this box and keep out of it
  const textRef = useRef<HTMLDivElement>(null);
  const [typed, setTyped] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setTyped(ABOUT.length); return; }
    if (typed >= ABOUT.length) return;
    const id = setTimeout(() => setTyped(n => n + 2), typed === 0 ? 600 : 16);
    return () => clearTimeout(id);
  }, [typed]);
  const done = typed >= ABOUT.length;

  return (
    <section id="home" className="scroll-section relative min-h-screen overflow-hidden flex flex-col items-center justify-center px-0 py-8 sm:p-8">
      {/* Soft glow behind the text so the site-wide grid fades out here */}
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgb(var(--background))_30%,transparent_75%)]" />
      <FloatingBubbles avoid={textRef} interactive={false} />
      <div ref={textRef} className="relative z-10 mx-auto flex w-full max-w-xl flex-col items-center px-4 py-4 text-center">
        <p className="text-2xl tracking-tight text-foreground sm:text-3xl">Hi, I&apos;m</p>
        <h1 className="title-logo mt-1 select-none text-6xl font-black tracking-tight text-accent-strong sm:text-7xl lg:text-8xl">MICHAEL</h1>
        <p className="mt-3 text-xl tracking-tight text-foreground sm:text-2xl">
          I design, program, and ship games
        </p>

        <div className="mt-6 w-full"><Badges /></div>

        {/* Dialogue box: the about text types itself out. Click to skip. */}
        <button
          type="button"
          onClick={() => setTyped(ABOUT.length)}
          aria-label="About me"
          className="relative mt-8 w-full rounded-xl border-4 border-foreground bg-surface px-5 pb-6 pt-4 text-left"
        >
          {/* An invisible copy of the full text keeps the box from growing as it types */}
          <span className="relative block text-base text-foreground sm:text-lg">
            <span aria-hidden className="invisible">{ABOUT}</span>
            <span className="absolute inset-0">{ABOUT.slice(0, typed)}</span>
          </span>
          {done && <span className="menu-cursor absolute bottom-1.5 right-3 text-accent-strong">▼</span>}
        </button>

        <a
          href="#projects"
          className="mt-8 rounded-lg border-2 border-accent-strong bg-surface px-5 py-2.5 text-2xl font-black uppercase tracking-wide text-accent-strong transition hover:bg-accent-strong hover:text-white"
        >
          See my projects
        </a>
      </div>

      <style>{`
        .title-logo { text-shadow: 3px 3px 0 rgb(var(--accent)), 6px 6px 0 rgb(var(--foreground) / 0.85); }
        .menu-cursor { display: inline-block; animation: nudge 0.7s ease-in-out infinite alternate; }
        @keyframes nudge { to { transform: translateX(4px) } }
        @media (prefers-reduced-motion: reduce) { .menu-cursor { animation: none; } }
      `}</style>
    </section>
  );
}
