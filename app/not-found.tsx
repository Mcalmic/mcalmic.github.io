import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <div className="bg-background min-h-screen flex flex-col items-center justify-center text-foreground">
      <h1 className="text-6xl font-bold text-accent-strong">404</h1>
      <p className="text-muted mt-4 text-lg">Page not found.</p>
      <Link href="/" className="mt-8 text-accent-strong hover:text-accent transition-colors">
        ← Back to home
      </Link>
    </div>
  );
}
