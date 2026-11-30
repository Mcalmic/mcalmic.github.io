'use client'

import { ProjectStage } from './ProjectStage';

export function ProjectsSection() {
  return (
    <section
      id="projects"
      className="scroll-section grow-section bg-background flex flex-col justify-center py-10"
    >
      <div className="w-full">
        <ProjectStage />
      </div>
    </section>
  );
}
