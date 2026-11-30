'use client'

import { useState } from 'react';
import { FeaturedCaseStudies } from './FeaturedCaseStudies';
import { ProjectStage } from './ProjectStage';
import { SkillsAndTools } from './SkillsAndTools';

export function ProjectsSection() {
  // The skill or tool being pointed at (or clicked) in Skills & Tools. Both the
  // writeup cards and the project selector light up the projects that use it.
  const [hoverTerm, setHoverTerm] = useState<string | null>(null);
  const [pinnedTerm, setPinnedTerm] = useState<string | null>(null);
  const highlight = hoverTerm ?? pinnedTerm;

  return (
    <section
      id="projects"
      className="scroll-section grow-section bg-background flex flex-col justify-center py-10"
    >
      <div className="w-full">
        <FeaturedCaseStudies highlight={highlight} />
      </div>
      <div className="mt-16 w-full">
        <ProjectStage highlight={highlight} />
      </div>
      <div className="mt-6 w-full">
        <SkillsAndTools
          active={highlight}
          pinned={pinnedTerm}
          onHover={setHoverTerm}
          onToggle={t => setPinnedTerm(pinnedTerm === t ? null : t)}
        />
      </div>
    </section>
  );
}
