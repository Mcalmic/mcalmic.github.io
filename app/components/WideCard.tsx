import Link from 'next/link';

// A wide card that links to a writeup: looping clip or picture on the left,
// the facts on the right. Used for the project writeups and for work experience.
export function WideCard({ href, media, poster, mediaAlt = '', title, accent, meta, blurb, match = false, dim = false }: {
  href: string;
  media: string;
  poster?: string;
  mediaAlt?: string;
  title: string;
  accent?: string;
  meta?: string;
  blurb?: string;
  // Lit up or faded by the Skills & Tools list
  match?: boolean;
  dim?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`group flex flex-col overflow-hidden rounded-2xl border-2 bg-surface transition duration-200 md:flex-row ${match ? 'border-accent-strong shadow-[0_0_0_2px_rgb(var(--accent-strong))]' : 'border-border'} ${dim ? 'opacity-30 saturate-0' : ''} hover:-translate-y-0.5 hover:border-accent-strong hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong`}
    >
      <div className="aspect-video shrink-0 overflow-hidden bg-foreground md:w-2/5">
        {media.endsWith('.mp4') ? (
          <video src={media} poster={poster} aria-label={mediaAlt} autoPlay loop muted playsInline className="h-full w-full object-cover" />
        ) : (
          <img src={media} alt={mediaAlt} className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-2xl font-bold text-foreground">{title}</h3>
        {accent && <p className="font-bold text-accent-strong">{accent}</p>}
        {meta && <p className="text-sm text-muted">{meta}</p>}
        {blurb && <p className="mt-2 line-clamp-3 text-muted">{blurb}</p>}
        <span className="mt-auto pt-4 font-bold text-accent-strong group-hover:underline">Read the writeup →</span>
      </div>
    </Link>
  );
}
