import Link from 'next/link';
import { Button } from '@/components/ui/Button';

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-surface px-6 py-20">
      <div className="w-full max-w-xl rounded-3xl border border-line bg-white p-8 text-center shadow-card">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-600">404</p>
        <h1 className="mt-4 font-heading text-4xl font-bold text-navy-900">Page not found</h1>
        <p className="mt-4 text-base text-muted">
          The page you requested has moved or no longer exists.
        </p>
        <div className="mt-8 flex justify-center">
          <Link href="/" aria-label="Return to the homepage">
            <Button>Back to home</Button>
          </Link>
        </div>
      </div>
    </main>
  );
}
