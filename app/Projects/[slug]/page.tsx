import type { Metadata } from 'next';
import { projects, Project } from '../../lib/projects';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { FactBoxes, projectFacts } from '../../components/FactBoxes';
import { CaseStudyBody } from '../../components/CaseStudyBody';

export function generateStaticParams() {
  return projects
    .filter(p => p.slug)
    .map(p => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find(p => p.slug === slug);
  if (!project) return {};
  const description = project.caseStudy?.summary ?? project.extendedDescription ?? project.description;
  return {
    title: project.title,
    description,
    openGraph: { type: 'article', siteName: 'Michael Zheng', title: `${project.title} | Michael Zheng`, description, url: project.link, images: [project.imageUrl] },
    twitter: { title: `${project.title} | Michael Zheng`, description, images: [project.imageUrl] },
  };
}

function Hero({ project, useVideo }: { project: Project; useVideo: boolean }) {
  return (
    <div className="relative w-full aspect-video max-h-[50vh] overflow-hidden">
      {useVideo && project.videoUrl ? (
        <video
          src={project.videoUrl}
          poster={project.imageUrl}
          autoPlay
          loop
          muted
          playsInline
          controls
          className="w-full h-full object-cover"
        />
      ) : (
        <>
          <img src={project.imageUrl} alt={project.title} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
        </>
      )}
    </div>
  );
}

const primaryButton =
  'inline-block bg-accent hover:bg-accent-strong text-foreground hover:text-white font-bold py-3 px-6 rounded-lg transition';
const secondaryButton =
  'inline-block border-2 border-border hover:border-accent text-foreground font-bold py-2.5 px-6 rounded-lg transition';

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = projects.find(p => p.slug === slug);
  if (!project) notFound();

  const study = project.caseStudy;

  return (
    <div className="min-h-screen text-foreground">
      <Hero project={project} useVideo={!!study} />

      <div className="max-w-screen-md mx-auto px-8 py-10 xl:max-w-screen-lg">
        <Link
          href="/#projects"
          className="text-accent-strong hover:text-accent text-sm transition-colors"
        >
          ← Back to Projects
        </Link>

        <div className="mt-6">
          {project.highlight && (
            <p className="text-amber-600 text-sm font-semibold mb-2">{project.highlight}</p>
          )}
          <h1 className="text-4xl sm:text-5xl font-bold text-accent-strong">{project.title}</h1>
          <p className="text-muted text-lg mt-2">{project.description}</p>
        </div>

        <hr className="border-border my-8" />

        {study ? (
          <>
            <CaseStudyBody study={study} />
            {study.links && study.links.length > 0 && (
              <div className="mt-12 flex flex-wrap gap-3">
                {study.links.map((link, i) => (
                  <a
                    key={link.href}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={i === 0 ? primaryButton : secondaryButton}
                  >
                    {link.label} {i === 0 ? '→' : '↗'}
                  </a>
                ))}
              </div>
            )}
          </>
        ) : (
          <>
            <FactBoxes facts={projectFacts(project)} />
            {project.extendedDescription && (
              <div className="mt-8 mb-8 text-foreground leading-relaxed whitespace-pre-line">
                {project.extendedDescription}
              </div>
            )}

            {project.externalLink && (
              <a
                href={project.externalLink}
                target="_blank"
                rel="noopener noreferrer"
                className={primaryButton}
              >
                Play →
              </a>
            )}
          </>
        )}
      </div>
    </div>
  );
}
