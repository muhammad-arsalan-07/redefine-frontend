'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { LogOut, Menu, User } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useAdminSession } from '@/hooks/useAdminSession';

export interface TopbarProps {
  onMenuToggle: () => void;
}

export function Topbar({ onMenuToggle }: TopbarProps) {
  const router = useRouter();
  const { admin, logout } = useAdminSession();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
      router.replace('/admin/login');
    } catch {
      // Even if network fails, attempt redirect
      router.replace('/admin/login');
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-line bg-white px-4 md:px-8">
      {/* Mobile menu trigger + Portal indicator */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuToggle}
          className="rounded-lg p-2 text-ink hover:bg-surface md:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <span className="text-sm font-semibold text-navy-900 md:hidden">
          RE-DEFINE <span className="text-muted font-normal">| Admin</span>
        </span>
      </div>

      {/* Admin user info & Logout action */}
      <div className="flex items-center gap-4">
        {admin ? (
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-navy-900 text-gold-400 font-bold text-xs uppercase shadow-xs">
              {admin.name ? admin.name.charAt(0) : <User className="h-4 w-4" />}
            </div>
            <div className="hidden text-left sm:block">
              <p className="text-sm font-semibold text-navy-900">{admin.name}</p>
              <p className="text-xs text-muted truncate max-w-[180px]">{admin.email}</p>
            </div>
          </div>
        ) : null}

        <div className="h-5 w-px bg-line" aria-hidden="true" />

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleLogout}
          disabled={isLoggingOut}
          className="gap-1.5 border-line text-muted hover:border-danger hover:bg-danger/10 hover:text-danger text-xs h-9 px-3"
          aria-label="Log out"
        >
          <LogOut aria-hidden="true" className="h-3.5 w-3.5" />
          <span>{isLoggingOut ? 'Logging out...' : 'Logout'}</span>
        </Button>
      </div>
    </header>
  );
}
