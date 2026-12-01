'use client'

import { useState } from 'react';
import Link from 'next/link';
import { projects, skills, uses } from '../lib/projects';
import { jobs } from '../lib/experience';

const focusRing = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong';
// How many chips show before "+N more"
const SHOWN = 14;

// Everything a skill or tool can be used in: the projects, then work experience
const entries = [
  ...projects.map(p => ({ title: p.title, link: p.link, skills: p.skills, tools: p.tools, work: false })),
  ...jobs.map(j => ({ title: j.org, link: j.link, skills: j.skills, tools: j.tools, work: true })),
];
const usedIn = (term: string) => entries.filter(e => uses(e, term));

// Only skills and tools that a project or job is tagged with, most used first
const tagged = [...new Set([...skills, ...entries.flatMap(e => e.tools ?? [])])]
  .filter(t => usedIn(t).length > 0)
  .sort((a, b) => usedIn(b).length - usedIn(a).length);

// A compact row of skill and tool chips. Pointing at one lights up the projects that
// use it, and clicking keeps it lit. The line under the chips names everything that
// uses it, so the projects and work that are off screen still show up.
export function SkillsAndTools({ active, pinned, onHover, onToggle }: {
  active: string | null;
  pinned: string | null;
  onHover: (term: string | null) => void;
  onToggle: (term: string) => void;
}) {
  const [showAll, setShowAll] = useState(false);
  const shown = showAll || (active !== null && tagged.indexOf(active) >= SHOWN) ? tagged : tagged.slice(0, SHOWN);
  const list = active ? usedIn(active) : [];

  return (
    <div aria-label="Skills and tools">
      <ul className="flex flex-wrap items-center gap-1" onMouseLeave={() => onHover(null)}>
        {shown.map(term => {
          const isPinned = pinned === term;
          const on = active === term;
          return (
            <li key={term}>
              <button
                type="button"
                aria-pressed={isPinned}
                onMouseEnter={() => onHover(term)}
                onFocus={() => onHover(term)}
                onBlur={() => onHover(null)}
                onClick={() => onToggle(term)}
                className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold transition ${focusRing} ${
                  isPinned
                    ? 'border-accent-strong bg-accent-strong text-white'
                    : on
                      ? 'border-accent-strong bg-accent/40 text-foreground'
                      : 'border-accent bg-surface text-foreground shadow-sm hover:border-accent-strong'
                }`}
              >
                {term}
              </button>
            </li>
          );
        })}
        {tagged.length > SHOWN && (
          <li>
            <button type="button" onClick={() => setShowAll(!showAll)} className={`px-1 text-xs font-bold text-accent-strong hover:underline ${focusRing}`}>
              {showAll ? 'Show fewer' : `+${tagged.length - SHOWN} more`}
            </button>
          </li>
        )}
      </ul>

      {/* Everything that uses the skill, including what's off screen */}
      <p aria-live="polite" className="mt-2 min-h-[2.5rem] text-sm text-muted">
        {active ? (
          <>
            <span className="font-bold text-foreground">{active}</span> used in{' '}
            {list.map((e, i) => (
              <span key={e.title}>
                {i > 0 && ', '}
                <Link href={e.link} className="font-semibold text-accent-strong hover:underline">{e.title}</Link>
                {e.work && ' (work)'}
              </span>
            ))}
          </>
        ) : (
          'Hover/Click a skill to see what I used it in!'
        )}
      </p>
    </div>
  );
}
