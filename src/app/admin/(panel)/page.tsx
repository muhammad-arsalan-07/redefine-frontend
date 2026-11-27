'use client';

import Link from 'next/link';
import useSWR from 'swr';
import { ArrowRight, BookOpen, Building2, GraduationCap, Mail, RefreshCw } from 'lucide-react';
import { StatCard } from '@/components/admin/StatCard';
import { StatusBadge } from '@/components/admin/StatusBadge';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { getStats } from '@/lib/api/admin';
import type { DashboardStats } from '@/types/admin';
import { formatDate } from '@/lib/utils';

export default function AdminDashboardPage() {
  const { data: stats, error, isLoading, mutate } = useSWR<DashboardStats>(
    '/admin/dashboard/stats',
    () => getStats(),
    {
      revalidateOnFocus: true,
    },
  );

  return (
    <div className="space-y-8">
      {/* Page Heading */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
            Dashboard Overview
          </h1>
          <p className="mt-1 text-sm text-muted">
            Overview of submissions, applications, and lead activity.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => mutate()}
          disabled={isLoading}
          className="self-start gap-1.5 text-xs text-navy-900 sm:self-auto"
        >
          <RefreshCw
            aria-hidden="true"
            className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`}
          />
          <span>Refresh</span>
        </Button>
      </div>

      {/* Error state */}
      {error ? (
        <Alert variant="danger" title="Failed to load dashboard data">
          <p>{error.message || 'Could not fetch dashboard statistics. Please try again.'}</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => mutate()}
            className="mt-3 text-xs"
          >
            Retry
          </Button>
        </Alert>
      ) : null}

      {/* Loading state for StatCards */}
      {isLoading && !stats ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="p-6 space-y-4">
              <Skeleton className="h-6 w-36" />
              <Skeleton className="h-10 w-20" />
              <div className="pt-4 border-t border-line space-y-2">
                <Skeleton className="h-4 w-28" />
                <div className="flex gap-2">
                  <Skeleton className="h-6 w-16" />
                  <Skeleton className="h-6 w-16" />
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : null}

      {/* StatCards Grid */}
      {stats ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {/* Trainer Applications */}
          <StatCard
            title="Trainer Applications"
            total={stats.trainerApplications.total}
            icon={GraduationCap}
            href="/admin/trainers"
            breakdown={[
              { label: 'Pending', count: stats.trainerApplications.pending, status: 'pending' },
              { label: 'Contacted', count: stats.trainerApplications.contacted, status: 'contacted' },
              { label: 'Approved', count: stats.trainerApplications.approved, status: 'approved' },
              { label: 'Rejected', count: stats.trainerApplications.rejected, status: 'rejected' },
            ]}
          />

          {/* Institute Applications */}
          <StatCard
            title="Institute Applications"
            total={stats.instituteApplications.total}
            icon={Building2}
            href="/admin/business"
            breakdown={[
              { label: 'Pending', count: stats.instituteApplications.pending, status: 'pending' },
              { label: 'Contacted', count: stats.instituteApplications.contacted, status: 'contacted' },
              { label: 'Approved', count: stats.instituteApplications.approved, status: 'approved' },
              { label: 'Rejected', count: stats.instituteApplications.rejected, status: 'rejected' },
            ]}
          />

          {/* Contact Messages */}
          <StatCard
            title="Contact Inquiries"
            total={stats.contactMessages.total}
            icon={Mail}
            href="/admin/messages"
            breakdown={[
              { label: 'New', count: stats.contactMessages.new, status: 'new' },
              { label: 'Handled', count: stats.contactMessages.handled, status: 'handled' },
            ]}
          />

          {/* Pending Programs */}
          <Card className="flex flex-col justify-between transition hover:shadow-md">
            <div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-900/5 text-navy-900">
                    <BookOpen aria-hidden="true" className="h-5 w-5" />
                  </div>
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-muted">
                    Pending programs
                  </h3>
                </div>
              </div>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="font-heading text-4xl font-bold text-navy-900">
                  {stats.programs.pending}
                </span>
                <span className="text-sm text-muted">awaiting review</span>
              </div>
            </div>
            <div className="mt-5 border-t border-line pt-4">
              <Link
                href="/admin/programs?status=pending"
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 transition hover:text-indigo-700"
                aria-label="View pending programs"
              >
                <span>Review pending programs</span>
                <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
              </Link>
            </div>
          </Card>
        </div>
      ) : null}

      {/* Recent Submissions Grid */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Recent Trainer Applications */}
        <Card className="flex flex-col justify-between p-6">
          <div>
            <div className="flex items-center justify-between border-b border-line pb-4">
              <div>
                <h2 className="font-heading text-base font-bold text-navy-900">
                  Recent Trainer Applications
                </h2>
                <p className="text-xs text-muted">Latest 5 submissions</p>
              </div>
              <Link
                href="/admin/trainers"
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1"
              >
                <span>View all</span>
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-4 divide-y divide-line">
              {stats?.recent.trainerApplications && stats.recent.trainerApplications.length > 0 ? (
                stats.recent.trainerApplications.map((item) => (
                  <Link
                    key={item.id}
                    href={`/admin/trainers/${item.id}`}
                    className="flex items-center justify-between py-3 transition hover:bg-surface/80 px-2 -mx-2 rounded-lg"
                  >
                    <div className="min-w-0 pr-3">
                      <p className="text-sm font-semibold text-navy-900 truncate">
                        {item.fullName}
                      </p>
                      <p className="text-xs text-muted">
                        {item.createdAt ? formatDate(item.createdAt) : 'Recently'}
                      </p>
                    </div>
                    <StatusBadge status={item.status} className="shrink-0" />
                  </Link>
                ))
              ) : (
                <p className="py-6 text-center text-xs text-muted">
                  No trainer applications received yet.
                </p>
              )}
            </div>
          </div>
        </Card>

        {/* Recent Institute Applications */}
        <Card className="flex flex-col justify-between p-6">
          <div>
            <div className="flex items-center justify-between border-b border-line pb-4">
              <div>
                <h2 className="font-heading text-base font-bold text-navy-900">
                  Recent Institute Applications
                </h2>
                <p className="text-xs text-muted">Latest 5 applications</p>
              </div>
              <Link
                href="/admin/business"
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1"
              >
                <span>View all</span>
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-4 divide-y divide-line">
              {stats?.recent.instituteApplications && stats.recent.instituteApplications.length > 0 ? (
                stats.recent.instituteApplications.map((item) => (
                  <Link
                    key={item.id}
                    href={`/admin/business/${item.id}`}
                    className="flex items-center justify-between py-3 transition hover:bg-surface/80 px-2 -mx-2 rounded-lg"
                  >
                    <div className="min-w-0 pr-3">
                      <p className="text-sm font-semibold text-navy-900 truncate">
                        {item.companyName}
                      </p>
                      <p className="text-xs text-muted">
                        {item.createdAt ? formatDate(item.createdAt) : 'Recently'}
                      </p>
                    </div>
                    <StatusBadge status={item.status} className="shrink-0" />
                  </Link>
                ))
              ) : (
                <p className="py-6 text-center text-xs text-muted">
                  No institute applications received yet.
                </p>
              )}
            </div>
          </div>
        </Card>

        {/* Recent Contact Messages */}
        <Card className="flex flex-col justify-between p-6">
          <div>
            <div className="flex items-center justify-between border-b border-line pb-4">
              <div>
                <h2 className="font-heading text-base font-bold text-navy-900">
                  Recent Contact Messages
                </h2>
                <p className="text-xs text-muted">Latest 5 inquiries</p>
              </div>
              <Link
                href="/admin/messages"
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1"
              >
                <span>View all</span>
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-4 divide-y divide-line">
              {stats?.recent.contactMessages && stats.recent.contactMessages.length > 0 ? (
                stats.recent.contactMessages.map((item) => (
                  <Link
                    key={item.id}
                    href={`/admin/messages/${item.id}`}
                    className="flex items-center justify-between py-3 transition hover:bg-surface/80 px-2 -mx-2 rounded-lg"
                  >
                    <div className="min-w-0 pr-3">
                      <p className="text-sm font-semibold text-navy-900 truncate">
                        {item.name}
                      </p>
                      <p className="text-xs text-muted truncate">
                        {item.subject} · {item.createdAt ? formatDate(item.createdAt) : 'Recently'}
                      </p>
                    </div>
                    <StatusBadge status={item.status} className="shrink-0" />
                  </Link>
                ))
              ) : (
                <p className="py-6 text-center text-xs text-muted">
                  No contact messages received yet.
                </p>
              )}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
