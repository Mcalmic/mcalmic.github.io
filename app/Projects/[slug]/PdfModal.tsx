'use client'

import { useEffect, useState } from 'react';

// Button that opens a PDF in a large scrollable window over the page
export function PdfModal({ label, src, title }: { label: string; src: string; title: string }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    const html = document.documentElement;
    const previous = html.style.overflow;
    html.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      html.style.overflow = previous;
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-block bg-accent hover:bg-accent-strong text-foreground hover:text-white font-bold py-3 px-6 rounded-lg transition"
      >
        {label}
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className="animate-popout flex h-[90vh] w-[90vw] max-w-6xl flex-col overflow-hidden rounded-2xl border-2 border-accent-strong bg-surface shadow-2xl"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b-2 border-border px-5 py-3">
              <h2 className="font-bold text-accent-strong">{title}</h2>
              <div className="flex items-center gap-4">
                <a href={src} download className="text-sm font-semibold text-muted hover:text-foreground">
                  Download PDF ↓
                </a>
                <a
                  href={src}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden text-sm text-muted hover:text-foreground sm:inline"
                >
                  Open in new tab ↗
                </a>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  autoFocus
                  aria-label="Close"
                  className="text-3xl leading-none text-muted hover:text-foreground"
                >
                  ×
                </button>
              </div>
            </div>
            <iframe src={`${src}#navpanes=0&view=FitH`} title={title} className="w-full flex-1 bg-white" />
          </div>
        </div>
      )}
    </>
  );
}
