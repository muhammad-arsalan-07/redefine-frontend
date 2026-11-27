'use client';

import { Suspense, use } from 'react';
import { AdminApplicationDetail } from '@/components/admin/AdminApplicationDetail';

function InstituteApplicationPageContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  return <AdminApplicationDetail resource="business" id={id} />;
}

export default function InstituteApplicationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<div className="sr-only">Loading institute application…</div>}>
      <InstituteApplicationPageContent params={params} />
    </Suspense>
  );
}
