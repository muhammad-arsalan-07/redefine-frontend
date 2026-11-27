'use client';

import { Building2, Mail } from 'lucide-react';
import { StatusBadge } from '@/components/admin/StatusBadge';
import { InstituteProgramStats } from '@/components/institute/InstituteProgramStats';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { useInstituteSession } from '@/hooks/useInstituteSession';

export default function InstituteDashboardPage() {
  const { institute, isLoading } = useInstituteSession();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
          Welcome{institute ? `, ${institute.companyName}` : ''}
        </h1>
        <p className="mt-1 text-sm text-muted">Your institute account at a glance.</p>
      </div>

      {isLoading && !institute ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Card className="space-y-4 p-6">
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-4 w-56" />
          </Card>
          <Card className="space-y-4 p-6">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-4 w-24" />
          </Card>
        </div>
      ) : null}

      {institute ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          <Card className="p-6">
            <div className="flex items-center gap-3 border-b border-line pb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-900/10 text-navy-900">
                <Building2 className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="font-heading text-lg font-bold text-navy-900">Institute details</h2>
            </div>
            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="text-xs text-muted">Institute name</dt>
                <dd className="font-medium text-navy-900">{institute.companyName}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted">Email address</dt>
                <dd className="flex items-center gap-2 font-medium text-navy-900">
                  <Mail className="h-4 w-4 text-muted" aria-hidden="true" />
                  {institute.email}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted">Account ID</dt>
                <dd className="font-mono text-xs font-medium text-navy-900">{institute.id}</dd>
              </div>
            </dl>
          </Card>

          <InstituteProgramStats />

          <Card className="p-6">
            <h2 className="font-heading text-lg font-bold text-navy-900">Approval status</h2>
            <div className="mt-4">
              <StatusBadge status={institute.status} />
            </div>
            <p className="mt-4 text-sm text-muted">
              This status is maintained by RE-DEFINE administrators.
            </p>
          </Card>
        </div>
      ) : null}
    </div>
  );
}
