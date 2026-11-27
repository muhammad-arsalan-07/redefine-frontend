'use client';

import { Suspense, use } from 'react';
import { AdminApplicationDetail } from '@/components/admin/AdminApplicationDetail';

function ContactMessagePageContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  return <AdminApplicationDetail resource="messages" id={id} />;
}

export default function ContactMessagePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<div className="sr-only">Loading contact message…</div>}>
      <ContactMessagePageContent params={params} />
    </Suspense>
  );
}
