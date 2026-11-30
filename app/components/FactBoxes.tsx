import type { Project } from '../lib/projects';

export type Fact = { label: string; value: string };

const kind: Record<Project['showcase'], string> = {
  featured: 'Video game',
  games: 'Video game',
  systems: 'Tabletop game',
  software: 'Web app',
};

// The info boxes for a project without a case study, built from its homepage facts
export function projectFacts(project: Project): Fact[] {
  const facts: Fact[] = [];
  if (project.role) facts.push({ label: 'Role', value: project.role });
  if (project.result) {
    const isEvent = project.showcase !== 'software';
    facts.push({ label: isEvent ? 'Event' : 'Result', value: project.result });
  }
  facts.push({ label: 'Type', value: kind[project.showcase] });
  const tools = project.tools?.join(', ') ?? project.stack;
  if (tools) facts.push({ label: 'Tools', value: tools });
  return facts;
}

const columns: Record<number, string> = {
  1: 'sm:grid-cols-1',
  2: 'sm:grid-cols-2',
  3: 'sm:grid-cols-3',
  4: 'sm:grid-cols-2 lg:grid-cols-4',
};

// A row of labelled boxes (Role, Event, Tools...) at the top of a project page
export function FactBoxes({ facts }: { facts: Fact[] }) {
  return (
    <dl className={`grid grid-cols-2 gap-3 ${columns[facts.length] ?? 'sm:grid-cols-3 lg:grid-cols-5'}`}>
      {facts.map(fact => (
        <div key={fact.label} className="rounded-lg border-2 border-border bg-surface px-4 py-3">
          <dt className="text-xs font-semibold uppercase tracking-wide text-muted">{fact.label}</dt>
          <dd className="mt-1 text-sm font-semibold text-foreground">{fact.value}</dd>
        </div>
      ))}
    </dl>
  );
}
