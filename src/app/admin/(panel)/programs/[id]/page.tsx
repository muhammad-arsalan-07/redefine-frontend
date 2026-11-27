'use client';

import { Suspense, use } from 'react';
import { AdminProgramDetail } from '@/components/admin/AdminProgramDetail';

function AdminProgramPageContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  return <AdminProgramDetail id={id} />;
}

export default function AdminProgramPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<div className="sr-only">Loading program…</div>}>
      <AdminProgramPageContent params={params} />
    </Suspense>
  );
}
