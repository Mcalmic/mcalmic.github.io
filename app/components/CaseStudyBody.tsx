import type { CaseStudy, DownloadGroup } from '../lib/projects';
import { PdfModal } from '../Projects/[slug]/PdfModal';
import { AudioPlayer } from '../Projects/[slug]/AudioPlayer';
import { FactBoxes } from './FactBoxes';

// The body of a writeup page: fact boxes, summary, sections and downloads.
// Shared by the project writeups and the work experience writeups.
export function CaseStudyBody({ study }: { study: CaseStudy }) {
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
                  {image.src.endsWith('.mp4') ? (
                    <video src={image.src} aria-label={image.alt} autoPlay loop muted playsInline preload="metadata" className="w-full rounded-lg border-2 border-border" />
                  ) : (
                    <img src={image.src} alt={image.alt} loading="lazy" className="w-full rounded-lg border-2 border-border" />
                  )}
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
