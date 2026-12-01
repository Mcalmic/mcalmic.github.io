import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { jobs } from '../../lib/experience';
import { CaseStudyBody } from '../../components/CaseStudyBody';

export function generateStaticParams() {
  return jobs.map(job => ({ slug: job.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const job = jobs.find(j => j.slug === slug);
  if (!job) return {};
  const description = job.caseStudy.summary ?? job.blurb;
  return {
    title: job.title,
    description,
    openGraph: { type: 'article', siteName: 'Michael Zheng', title: `${job.title} | Michael Zheng`, description, url: job.link, images: [job.mediaUrl] },
    twitter: { title: `${job.title} | Michael Zheng`, description, images: [job.mediaUrl] },
  };
}

// A work experience writeup, laid out like the project writeups
export default async function WorkPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const job = jobs.find(j => j.slug === slug);
  if (!job) notFound();

  return (
    <div className="min-h-screen text-foreground">
      <div className="relative w-full aspect-video max-h-[50vh] overflow-hidden bg-foreground">
        <img src={job.mediaUrl} alt={job.mediaAlt} className="w-full h-full object-cover" />
      </div>

      <div className="max-w-screen-md mx-auto px-8 py-10 xl:max-w-screen-lg">
        <Link href="/#work" className="text-accent-strong hover:text-accent text-sm transition-colors">
          ← Back to Work
        </Link>

        <div className="mt-6">
          <p className="text-sm font-semibold uppercase tracking-wide text-muted">{job.org}</p>
          <h1 className="text-4xl sm:text-5xl font-bold text-accent-strong">{job.title}</h1>
          <p className="text-muted text-lg mt-2">{job.blurb}</p>
        </div>

        <hr className="border-border my-8" />

        <CaseStudyBody study={job.caseStudy} />
      </div>
    </div>
  );
}
