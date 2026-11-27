'use client';

import { Button } from '@/components/ui/Button';

export default function GlobalError({ reset }: { reset: () => void }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-surface px-6 py-20">
      <div className="w-full max-w-xl rounded-3xl border border-line bg-white p-8 text-center shadow-card">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-600">Error</p>
        <h1 className="mt-4 font-heading text-4xl font-bold text-navy-900">
          Something went wrong
        </h1>
        <p className="mt-4 text-base text-muted">
          We could not complete this request. Please try again.
        </p>
        <div className="mt-8 flex justify-center">
          <Button onClick={() => reset()}>Try again</Button>
        </div>
      </div>
    </main>
  );
}
