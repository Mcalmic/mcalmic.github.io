'use client'

import Head from 'next/head';
import { useEffect } from 'react';
import { HomeSection } from './components/HomeSection';
import { ProjectsSection } from './components/ProjectsSection';
import { WorkSection } from './components/WorkSection';

export default function Home() {
  // Handle hash navigation on mount and hash changes
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash) {
        const element = document.querySelector(hash);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    };

    // Handle initial hash. Coming from another page (a project page, say), wait a
    // moment and jump straight there: the router resets the scroll after navigating,
    // which would cancel a smooth scroll that starts right away.
    const initial = setTimeout(() => {
      const hash = window.location.hash;
      if (hash) document.querySelector(hash)?.scrollIntoView({ behavior: 'instant', block: 'start' });
    }, 50);

    // Listen for hash changes
    window.addEventListener('hashchange', handleHashChange);
    return () => {
      clearTimeout(initial);
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  return (
    <div className="scroll-container">
      <Head>
        <title>Michael&apos;s Website</title>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <HomeSection />
      <ProjectsSection />
      <WorkSection />
    </div>
  );
}
