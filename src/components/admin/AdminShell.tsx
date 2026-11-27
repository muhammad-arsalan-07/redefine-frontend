'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useAdminSession } from '@/hooks/useAdminSession';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { Skeleton } from '@/components/ui/Skeleton';

export interface AdminShellProps {
  children: ReactNode;
}

export function AdminShell({ children }: AdminShellProps) {
  const router = useRouter();
  const { admin, isLoading, isUnauthorized } = useAdminSession();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Redirect to /admin/login on 401 unauthorized
  useEffect(() => {
    if (isUnauthorized) {
      router.replace('/admin/login');
    }
  }, [isUnauthorized, router]);

  // Loading state while verifying session
  if (isLoading && !admin) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-surface p-6">
        <div className="w-full max-w-md space-y-4 text-center">
          <div className="mx-auto h-12 w-12 rounded-xl bg-navy-900/10 p-2 animate-pulse" />
          <div className="space-y-2">
            <Skeleton className="mx-auto h-6 w-48" />
            <Skeleton className="mx-auto h-4 w-32" />
          </div>
          <p className="text-xs text-muted">Checking admin authentication...</p>
        </div>
      </div>
    );
  }

  // If not authenticated and unauthorized, avoid rendering panel while redirecting
  if (!admin && isUnauthorized) {
    return null;
  }

  return (
    <div className="min-h-screen bg-surface font-sans text-ink">
      <Sidebar
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
      />

      <div className="flex min-h-screen flex-col md:pl-64">
        <Topbar onMenuToggle={() => setIsMobileMenuOpen((open) => !open)} />

        <main className="flex-1 p-4 md:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
