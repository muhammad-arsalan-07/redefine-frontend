'use client';

import { Suspense, use } from 'react';
import { InstituteProgramEditor } from '@/components/institute/InstituteProgramEditor';

function InstituteProgramEditContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <InstituteProgramEditor id={id} />;
}

export default function EditInstituteProgramPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<div className="sr-only">Loading program…</div>}>
      <InstituteProgramEditContent params={params} />
    </Suspense>
  );
}
