'use client'

import { useState } from 'react';
import { FeaturedCaseStudies } from './FeaturedCaseStudies';
import { BubbleChart } from './BubbleChart';
import { SkillsAndTools } from './SkillsAndTools';

export function ProjectsSection() {
  // The skill or tool being pointed at (or clicked) in Skills & Tools. Both the
  // writeup cards and the project bubbles light up the projects that use it.
  const [hoverTerm, setHoverTerm] = useState<string | null>(null);
  const [pinnedTerm, setPinnedTerm] = useState<string | null>(null);
  const highlight = hoverTerm ?? pinnedTerm;

  return (
    <section
      id="projects"
      className="scroll-section grow-section flex flex-col justify-center py-10"
    >
      <div className="w-full">
        <FeaturedCaseStudies highlight={highlight} />
      </div>
      <div className="mt-12 w-full">
        <h2 className="text-3xl font-bold text-accent-strong sm:text-4xl">All projects</h2>
        <div className="mt-3">
          <SkillsAndTools
            active={highlight}
            pinned={pinnedTerm}
            onHover={setHoverTerm}
            onToggle={t => setPinnedTerm(pinnedTerm === t ? null : t)}
          />
        </div>
        <div className="mt-4">
          <BubbleChart highlight={highlight} />
        </div>
      </div>
    </section>
  );
}
