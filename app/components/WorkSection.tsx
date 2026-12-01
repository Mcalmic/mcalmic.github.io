import { WideCard } from './WideCard';
import { jobs } from '../lib/experience';

export function WorkSection() {
    return (
        <section id="work" className="scroll-section min-h-screen px-8 pt-16 pb-8 text-foreground flex items-start justify-center overflow-y-auto">
            <div className="max-w-4xl w-full space-y-8">
                <h1 className="text-center text-4xl sm:text-5xl font-bold text-accent-strong">
                    Work & Resume
                </h1>

                {jobs.map(job => (
                    <WideCard
                        key={job.slug}
                        href={job.link}
                        media={job.mediaUrl}
                        mediaAlt={job.mediaAlt}
                        title={job.org}
                        accent={job.role}
                        meta={job.dates}
                        blurb={job.blurb}
                    />
                ))}

                <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
                    <a
                        href="/resume.pdf"
                        download="ymzhengresume.pdf"
                        rel="noopener noreferrer"
                        className="bg-accent hover:bg-accent-strong text-foreground hover:text-white font-bold py-4 px-8 rounded-lg transition-all duration-300 hover:scale-105 hover:shadow-2xl text-lg"
                    >
                        Download Resume (PDF)
                    </a>

                    <a
                        href="https://www.linkedin.com/in/michael-zheng-61ab89207/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-surface border-2 border-border hover:border-accent text-foreground font-bold py-4 px-8 rounded-lg transition-all duration-300 hover:scale-105 hover:shadow-2xl text-lg flex items-center gap-2"
                    >
                        <img src="/images/linkedin-transparent.png" alt="LinkedIn" className="w-6 h-6 object-contain brightness-0" />
                        Connect with me!
                    </a>
                </div>

                <p className="text-center text-lg">
                    Email me at{' '}
                    <a href="mailto:themcalmic@gmail.com" className="font-bold text-accent-strong underline hover:text-foreground">
                        themcalmic@gmail.com
                    </a>
                </p>
            </div>
        </section>
    );
}
