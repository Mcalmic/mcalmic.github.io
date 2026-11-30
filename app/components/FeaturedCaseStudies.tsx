import Link from 'next/link';
import { projects, uses, type Project } from '../lib/projects';

const featured = projects
  .filter((p): p is Project & { featured: number } => p.featured !== undefined)
  .sort((a, b) => a.featured - b.featured);

// Pull the team size and length from the case study's facts, if it has them
function meta(project: Project) {
  const facts = project.caseStudy?.facts ?? [];
  const find = (...labels: string[]) => facts.find(f => labels.includes(f.label))?.value;
  return [find('Team'), find('Duration', 'Timeline')].filter(Boolean) as string[];
}

function Card({ project, highlight }: { project: Project; highlight: string | null }) {
  const match = highlight !== null && uses(project, highlight);
  const dim = highlight !== null && !match;
  return (
    <Link
      href={project.link}
      className={`group flex flex-col overflow-hidden rounded-2xl border-2 bg-surface transition duration-200 ${match ? 'border-accent-strong shadow-[0_0_0_2px_rgb(var(--accent-strong))]' : 'border-border'} ${dim ? 'opacity-30 saturate-0' : ''} hover:-translate-y-0.5 hover:border-accent-strong hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong`}
    >
      <div className="relative aspect-video overflow-hidden bg-foreground">
        {project.videoUrl ? (
          <video src={project.videoUrl} poster={project.imageUrl} autoPlay loop muted playsInline className="h-full w-full object-cover" />
        ) : (
          <img src={project.imageUrl} alt="" className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-2xl font-bold text-foreground">{project.title}</h3>
        {project.result && <p className="font-bold text-accent-strong">{project.result}</p>}
        <p className="mt-1 text-sm text-muted">{[project.role, ...meta(project)].filter(Boolean).join(' · ')}</p>
        <span className="mt-auto pt-4 font-bold text-accent-strong group-hover:underline">Read the writeup →</span>
      </div>
    </Link>
  );
}

// The projects with full write-ups, shown as large cards above the project selector
export function FeaturedCaseStudies({ highlight }: { highlight: string | null }) {
  return (
    <div>
      <h1 className="text-3xl font-bold text-accent-strong sm:text-4xl">Writeups</h1>
      <div className="mt-4 grid gap-5 sm:grid-cols-2">
        {featured.map(p => <Card key={p.slug} project={p} highlight={highlight} />)}
      </div>
    </div>
  );
}
