import { WideCard } from './WideCard';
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
  return (
    <WideCard
      href={project.link}
      media={project.videoUrl ?? project.imageUrl}
      poster={project.imageUrl}
      title={project.title}
      accent={project.result}
      meta={[project.role, ...meta(project)].filter(Boolean).join(' · ')}
      blurb={project.caseStudy?.summary ?? project.extendedDescription ?? project.description}
      match={match}
      dim={highlight !== null && !match}
    />
  );
}

// The projects with full write-ups, shown as large cards above the project selector
export function FeaturedCaseStudies({ highlight }: { highlight: string | null }) {
  return (
    <div>
      <h1 className="text-3xl font-bold text-accent-strong sm:text-4xl">Writeups</h1>
      <div className="mt-4 grid gap-4">
        {featured.map(p => <Card key={p.slug} project={p} highlight={highlight} />)}
      </div>
    </div>
  );
}
