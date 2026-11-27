'use client';

import { useCallback, useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Building2, CalendarDays, KeyRound, LayoutDashboard, LogOut, Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { useInstituteSession } from '@/hooks/useInstituteSession';
import { cn } from '@/lib/utils';

export interface InstituteShellProps {
  children: ReactNode;
}

const NAV_ITEMS = [
  { label: 'Dashboard', href: '/institute', icon: LayoutDashboard },
  { label: 'Programs', href: '/institute/programs', icon: CalendarDays },
  { label: 'Account', href: '/institute/account', icon: KeyRound },
] as const;

function isActivePath(pathname: string, href: string): boolean {
  const currentPath = pathname.split('?')[0].replace(/\/+$/, '') || '/';
  if (href === '/institute') return currentPath === href;
  return currentPath === href || currentPath.startsWith(`${href}/`);
}

export function InstituteShell({ children }: InstituteShellProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { institute, isLoading, isUnauthorized, logout } = useInstituteSession();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // 401 always wins: the session is gone, so send the user to sign in again.
  useEffect(() => {
    if (isUnauthorized) {
      router.replace('/institute/login');
      return;
    }

    if (institute?.mustChangePassword && pathname !== '/institute/account') {
      router.replace('/institute/account');
    }
  }, [institute?.mustChangePassword, isUnauthorized, pathname, router]);

  const closeMobileMenu = useCallback(() => setIsMobileMenuOpen(false), []);

  const handleLogout = async () => {
    try {
      await logout();
    } catch {
      // Clear the local session even if the network call fails.
    } finally {
      router.replace('/institute/login');
    }
  };

  if (isLoading && !institute) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-surface p-6">
        <div className="w-full max-w-md space-y-4 text-center">
          <div className="mx-auto h-12 w-12 rounded-xl bg-navy-900/10 p-2 animate-pulse" />
          <div className="space-y-2">
            <Skeleton className="mx-auto h-6 w-48" />
            <Skeleton className="mx-auto h-4 w-32" />
          </div>
          <p className="text-xs text-muted">Checking institute session...</p>
        </div>
      </div>
    );
  }

  if (!institute && isUnauthorized) {
    return null;
  }

  const navContent = (
    <div className="flex h-full flex-col justify-between bg-navy-950 text-white">
      <div>
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-6">
          <Link href="/institute" className="flex items-baseline gap-1.5 focus:outline-none">
            <span className="font-heading text-lg font-bold tracking-tight text-white">
              RE<span className="text-gold-500">·</span>DEFINE
            </span>
            <span className="text-[11px] font-semibold uppercase tracking-widest text-gold-400">
              Institute
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(false)}
            className="rounded-lg p-1 text-white/70 hover:bg-white/10 hover:text-white md:hidden"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="mt-4 space-y-1 px-3" aria-label="Institute navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = isActivePath(pathname, item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeMobileMenu}
                className={cn(
                  'group flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium transition duration-150',
                  isActive
                    ? 'border-l-4 border-gold-500 bg-white/10 font-semibold text-gold-400 shadow-sm'
                    : 'text-white/70 hover:bg-white/5 hover:text-white',
                )}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon
                  aria-hidden="true"
                  className={cn(
                    'h-5 w-5 shrink-0 transition',
                    isActive ? 'text-gold-400' : 'text-white/60 group-hover:text-white',
                  )}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-white/10 p-4 text-xs text-white/50">
        <p className="font-medium text-white/80">{institute?.companyName ?? 'Institute Portal'}</p>
        <p className="mt-0.5 truncate">{institute?.email}</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-surface font-sans text-ink">
      <aside className="hidden md:fixed md:inset-y-0 md:left-0 md:z-30 md:flex md:w-64 md:flex-col shadow-lg">
        {navContent}
      </aside>

      {isMobileMenuOpen ? (
        <div
          className="fixed inset-0 z-40 bg-navy-950/70 backdrop-blur-xs transition-opacity md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
          aria-hidden="true"
        />
      ) : null}

      <div
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-72 transform shadow-2xl transition duration-300 ease-in-out md:hidden',
          isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full',
        )}
        role="dialog"
        aria-modal="true"
        aria-label="Institute navigation drawer"
      >
        {navContent}
      </div>

      <div className="flex min-h-screen flex-col md:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-line bg-white px-4 md:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((open) => !open)}
              className="rounded-lg p-2 text-ink hover:bg-surface md:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-semibold text-navy-900 md:hidden">
              RE-DEFINE <span className="text-muted font-normal">| Institute</span>
            </span>
            <div className="hidden items-center gap-2.5 sm:flex">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-navy-900 text-gold-400">
                <Building2 className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="text-left">
                <p className="text-sm font-semibold text-navy-900">
                  {institute?.companyName ?? 'Institute'}
                </p>
                <p className="text-xs text-muted truncate max-w-[220px]">{institute?.email}</p>
              </div>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleLogout}
            className="gap-1.5 border-line text-muted hover:border-danger hover:bg-danger/10 hover:text-danger text-xs h-9 px-3"
            aria-label="Log out"
          >
            <LogOut aria-hidden="true" className="h-3.5 w-3.5" />
            <span>Logout</span>
          </Button>
        </header>

        <main className="flex-1 p-4 md:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
