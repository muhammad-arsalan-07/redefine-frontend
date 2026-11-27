'use client';

import { Suspense, use } from 'react';
import { AdminApplicationDetail } from '@/components/admin/AdminApplicationDetail';

function TrainerApplicationPageContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  return <AdminApplicationDetail resource="trainers" id={id} />;
}

export default function TrainerApplicationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<div className="sr-only">Loading trainer application…</div>}>
      <TrainerApplicationPageContent params={params} />
    </Suspense>
  );
}
