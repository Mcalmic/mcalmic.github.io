import { projects, skills, resumeOnlySkills, uses } from '../lib/projects';

const focusRing = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong';
const chip = 'rounded-full border-2 px-3 py-1 text-sm font-semibold transition';

// One list of skills and tools. The ones projects are tagged with come first, most
// used first; pointing at one lights up those projects, and clicking keeps it lit.
// After them come skills from the resume that no project on the site shows yet.
export function SkillsAndTools({ active, pinned, onHover, onToggle }: {
  active: string | null;
  pinned: string | null;
  onHover: (term: string | null) => void;
  onToggle: (term: string) => void;
}) {
  const count = (term: string) => projects.filter(p => uses(p, term)).length;
  const tagged = [...new Set([...skills, ...projects.flatMap(p => p.tools ?? [])])]
    .filter(t => count(t) > 0)
    .sort((a, b) => count(b) - count(a));
  const other = resumeOnlySkills.filter(t => !tagged.includes(t));

  return (
    <section aria-label="Skills and tools" className="rounded-2xl border-2 border-border bg-surface px-4 py-3">
      <h2 className="text-2xl font-bold text-accent-strong">Skills &amp; Tools</h2>
      <p className="mt-0.5 text-sm text-muted">Point at one to see the projects that use it.</p>
      <ul className="mt-3 flex flex-wrap gap-1.5" onMouseLeave={() => onHover(null)}>
        {tagged.map(term => {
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
                className={`${chip} ${focusRing} ${
                  isPinned
                    ? 'border-accent-strong bg-accent-strong text-white'
                    : on
                      ? 'border-accent-strong bg-accent/40 text-foreground'
                      : 'border-border bg-background text-foreground hover:border-accent-strong'
                }`}
              >
                {term}
              </button>
            </li>
          );
        })}
        {other.map(term => (
          <li key={term} className={`${chip} border-border bg-background text-foreground`}>
            {term}
          </li>
        ))}
      </ul>
    </section>
  );
}
