import Link from 'next/link';
import { projects, uses } from '../lib/projects';

// The projects without a writeup card, as a compact grid of tiles.
// When a skill or tool is highlighted, the tiles that use it get an outline and the rest fade.
const others = projects.filter(p => p.featured === undefined);

export function MoreProjects({ highlight }: { highlight: string | null }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
      {others.map(p => {
        const match = highlight !== null && uses(p, highlight);
        const dim = highlight !== null && !match;
        return (
          <Link
            key={p.title}
            href={p.link}
            className={`group overflow-hidden rounded-lg border-2 bg-surface transition duration-200 ${match ? 'border-accent-strong shadow-[0_0_0_2px_rgb(var(--accent-strong))]' : 'border-border'} ${dim ? 'opacity-25 saturate-0' : ''} hover:-translate-y-0.5 hover:border-accent-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong`}
          >
            <div className="aspect-[16/10] overflow-hidden bg-foreground">
              <img src={p.imageUrl} alt="" className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
            </div>
            <div className="px-2.5 py-2">
              <p className="truncate font-bold text-foreground">{p.title}</p>
              {p.role && <p className="truncate text-xs text-muted">{p.role}</p>}
              {p.result && <p className="truncate text-xs font-semibold text-accent-strong">{p.result}</p>}
            </div>
          </Link>
        );
      })}
    </div>
  );
}
