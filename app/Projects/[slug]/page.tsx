import type { Metadata } from 'next';
import { projects, Project, CaseStudy, DownloadGroup } from '../../lib/projects';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PdfModal } from './PdfModal';
import { AudioPlayer } from './AudioPlayer';
import { FactBoxes, projectFacts } from '../../components/FactBoxes';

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

function CaseStudyBody({ study }: { study: CaseStudy }) {
  return (
    <>
      <FactBoxes facts={study.facts} />

      {study.summary && (
        <p className="mt-8 text-lg leading-relaxed text-foreground">{study.summary}</p>
      )}

      {study.sections.map(section => (
        <section key={section.heading} className="mt-10">
          <h2 className="text-2xl font-bold text-accent-strong">{section.heading}</h2>
          {section.paragraphs?.map(text => (
            <p key={text} className="mt-3 leading-relaxed text-foreground">{text}</p>
          ))}
          {section.table && (
            <div className="mt-4 overflow-x-auto rounded-lg border-2 border-border">
              <table className="w-full text-left text-sm">
                <thead className="bg-accent/20">
                  <tr>
                    {section.table.columns.map(col => (
                      <th key={col} className="px-4 py-2 font-semibold text-foreground">{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border bg-surface">
                  {section.table.rows.map(row => (
                    <tr key={row[0]}>
                      {row.map((cell, i) => (
                        <td
                          key={i}
                          className={`px-4 py-2 align-top ${i === 0 ? 'font-semibold text-foreground' : 'text-foreground'} ${i === row.length - 1 ? (cell === 'Shipped' ? 'font-bold text-accent-strong' : 'text-muted') : ''}`}
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {section.code && (
            <figure className="mt-4">
              <pre className="overflow-x-auto rounded-lg bg-foreground p-4 text-sm leading-relaxed text-background">
                <code>{section.code.source}</code>
              </pre>
              <figcaption className="mt-1 text-xs text-muted">{section.code.caption}</figcaption>
            </figure>
          )}
          {section.bullets && (
            <ul className="mt-4 list-disc space-y-2 pl-5 leading-relaxed text-foreground marker:text-accent-strong">
              {section.bullets.map(item => <li key={item}>{item}</li>)}
            </ul>
          )}
          {section.note && (
            <p className="mt-4 text-sm leading-relaxed text-muted">{section.note}</p>
          )}
          {section.images && (
            <div className={`mt-5 grid gap-4 ${section.images.length === 1 ? 'max-w-3xl grid-cols-1' : section.images.length === 2 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-2 sm:grid-cols-3'}`}>
              {section.images.map(image => (
                <figure key={image.src}>
                  <img src={image.src} alt={image.alt} loading="lazy" className="w-full rounded-lg border-2 border-border" />
                  {image.caption && <figcaption className="mt-1 text-xs text-muted">{image.caption}</figcaption>}
                </figure>
              ))}
            </div>
          )}
          {section.audio && (
            <div className="mt-5">
              <AudioPlayer {...section.audio} />
            </div>
          )}
          {section.pdf && (
            <div className="mt-5">
              <PdfModal {...section.pdf} />
            </div>
          )}
          {section.quote && (
            <blockquote className="mt-5 border-l-4 border-accent pl-4">
              <p className="italic text-foreground">“{section.quote.text}”</p>
              <footer className="mt-1 text-sm text-muted">— {section.quote.attribution}</footer>
            </blockquote>
          )}
        </section>
      ))}

      {study.downloads && <Downloads groups={study.downloads} />}
    </>
  );
}

function formatSize(bytes: number) {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function fileType(href: string) {
  return href.split('.').pop()!.toUpperCase();
}

function Downloads({ groups }: { groups: DownloadGroup[] }) {
  return (
    <section className="mt-10">
      <h2 className="text-2xl font-bold text-accent-strong">Downloads</h2>
      {groups.map(group => (
        <div key={group.heading} className="mt-5">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-muted">{group.heading}</h3>
          <ul className="mt-2 divide-y divide-border rounded-lg border-2 border-border bg-surface">
            {group.files.map(file => (
              <li key={file.href}>
                <a
                  href={file.href}
                  download
                  className="flex items-center justify-between gap-4 px-4 py-2 text-sm transition-colors hover:bg-accent/20"
                >
                  <span className="font-medium text-foreground">{file.label}</span>
                  <span className="shrink-0 text-muted">
                    {fileType(file.href)} · {formatSize(file.size)} ↓
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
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
    <div className="bg-background min-h-screen text-foreground">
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
