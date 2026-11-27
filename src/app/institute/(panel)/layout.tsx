import { Suspense, type ReactNode } from 'react';
import { InstituteShell } from '@/components/institute/InstituteShell';

export default function InstitutePanelLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<div className="sr-only">Loading institute portal…</div>}>
      <InstituteShell>{children}</InstituteShell>
    </Suspense>
  );
}
