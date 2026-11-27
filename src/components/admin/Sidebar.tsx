'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import {
  BookOpen,
  Building2,
  GraduationCap,
  LayoutDashboard,
  Mail,
  MapPin,
  Tags,
  UserCog,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface NavItem {
  label: string;
  href: string;
  icon: typeof LayoutDashboard;
}

export const ADMIN_NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { label: 'Programs', href: '/admin/programs', icon: BookOpen },
  { label: 'Categories', href: '/admin/categories', icon: Tags },
  { label: 'Locations', href: '/admin/locations', icon: MapPin },
  { label: 'Trainer & Institute Applications', href: '/admin/trainers', icon: GraduationCap },
  { label: 'Institute Applications', href: '/admin/business', icon: Building2 },
  { label: 'Contact Messages', href: '/admin/messages', icon: Mail },
  { label: 'Account', href: '/admin/account', icon: UserCog },
];

export interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();

  // Close mobile drawer on route change
  useEffect(() => {
    onClose();
  }, [pathname, onClose]);

  // Close on Escape key
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && isOpen) {
        onClose();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const navContent = (
    <div className="flex h-full flex-col justify-between bg-navy-950 text-white">
      <div>
        {/* Brand Lockup */}
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-6">
          <Link href="/admin" className="flex items-baseline gap-1.5 focus:outline-none">
            <span className="font-heading text-lg font-bold tracking-tight text-white">
              RE<span className="text-gold-500">·</span>DEFINE
            </span>
            <span className="text-[11px] font-semibold uppercase tracking-widest text-gold-400">
              Admin
            </span>
          </Link>

          {/* Mobile close button */}
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-white/70 hover:bg-white/10 hover:text-white md:hidden"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation list */}
        <nav className="mt-4 space-y-1 px-3" aria-label="Admin Navigation">
          {ADMIN_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === '/admin'
                ? pathname === '/admin'
                : pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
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

      {/* Footer / System status */}
      <div className="border-t border-white/10 p-4 text-xs text-white/50">
        <p className="font-medium text-white/80">RE-DEFINE Portal</p>
        <p className="mt-0.5">Corporate Training & Consulting</p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop static sidebar */}
      <aside className="hidden md:fixed md:inset-y-0 md:left-0 md:z-30 md:flex md:w-64 md:flex-col shadow-lg">
        {navContent}
      </aside>

      {/* Mobile drawer backdrop */}
      {isOpen ? (
        <div
          className="fixed inset-0 z-40 bg-navy-950/70 backdrop-blur-xs transition-opacity md:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      ) : null}

      {/* Mobile slide-over drawer */}
      <div
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-72 transform shadow-2xl transition duration-300 ease-in-out md:hidden',
          isOpen ? 'translate-x-0' : '-translate-x-full',
        )}
        role="dialog"
        aria-modal="true"
        aria-label="Admin Navigation Drawer"
      >
        {navContent}
      </div>
    </>
  );
}
