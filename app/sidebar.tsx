// components/Sidebar.js
'use client'
import { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';

export default function Sidebar() {
    const [activeSection, setActiveSection] = useState('home');
    const pathname = usePathname();
    const router = useRouter();
    const onHome = pathname === '/';

    // On the home page, scroll to the section. On any other page (a project
    // page, for example), go back to the home page at that section.
    const goTo = (id: string) => (e: React.MouseEvent) => {
      e.preventDefault();
      if (onHome) {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        router.push(`/#${id}`);
      }
    };

    useEffect(() => {
      if (!onHome) return;
      const observerOptions = {
        root: null,
        rootMargin: '-50% 0px -50% 0px',
        threshold: 0
      };

      const observerCallback = (entries: IntersectionObserverEntry[]) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      };

      const observer = new IntersectionObserver(observerCallback, observerOptions);

      const sections = ['home', 'projects', 'work'];
      sections.forEach((id) => {
        const element = document.getElementById(id);
        if (element) {
          observer.observe(element);
        }
      });

      return () => {
        sections.forEach((id) => {
          const element = document.getElementById(id);
          if (element) {
            observer.unobserve(element);
          }
        });
      };
    }, [onHome]);

    return (
      <div className="relative w-full md:w-48 flex-shrink-0 border-b md:border-b-0 md:border-r border-border bg-background md:before:absolute md:before:inset-y-0 md:before:right-full md:before:w-screen md:before:bg-background md:before:content-['']">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4 md:block md:py-0 md:sticky md:top-1/2 md:-translate-y-1/2 md:pr-12">
          <div className="md:mb-6 md:pb-6 md:border-b border-border">
            <Link href="/#home" onClick={goTo('home')} className="text-lg font-semibold hover:text-accent-strong">Michael Zheng</Link>
          </div>

          <nav className="flex flex-row gap-4 md:flex-col md:gap-0 md:space-y-4 md:mb-6 md:pb-6 md:border-b border-border">
            <Link
              href="/#home"
              onClick={goTo('home')}
              className={`cursor-pointer hover:underline transition-colors ${
                onHome && activeSection === 'home' ? 'text-accent-strong font-semibold' : ''
              }`}
            >
              Home
            </Link>

            <Link
              href="/#projects"
              onClick={goTo('projects')}
              className={`cursor-pointer hover:underline transition-colors ${
                onHome && activeSection === 'projects' ? 'text-accent-strong font-semibold' : ''
              }`}
            >
              Projects
            </Link>
            <Link
              href="/#work"
              onClick={goTo('work')}
              className={`cursor-pointer hover:underline transition-colors ${
                onHome && activeSection === 'work' ? 'text-accent-strong font-semibold' : ''
              }`}
            >
              Work and Resume
            </Link>
          </nav>

          <div className="flex gap-4">
            <a href="https://www.linkedin.com/in/michael-zheng-61ab89207/" target="_blank" rel="noopener noreferrer" className="hover:opacity-70 transition-opacity">
              <img src="/images/linkedin-transparent.png" alt="LinkedIn" className="w-6 h-6 object-contain brightness-0" />
            </a>
            <a href="https://mcalmic.itch.io/" target="_blank" rel="noopener noreferrer" className="hover:opacity-70 transition-opacity">
              <img src="/images/itchiowhite.svg" alt="Itch.io" className="w-6 h-6 object-contain brightness-0" />
            </a>
            <a href="https://github.com/mcalmic" target="_blank" rel="noopener noreferrer" className="hover:opacity-70 transition-opacity">
              <img src="/images/github.png" alt="GitHub" className="w-6 h-6 object-contain" />
            </a>            
            <a href="https://twitter.com/themcalmic" target="_blank" rel="noopener noreferrer" className="hover:opacity-70 transition-opacity">
              <img src="/images/twitter.png" alt="Twitter" className="w-6 h-6 object-contain" />
            </a>
          </div>
        </div>
      </div>
    );
  };