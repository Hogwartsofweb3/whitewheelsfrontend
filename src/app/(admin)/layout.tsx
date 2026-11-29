'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import {
  CarFront,
  ClipboardList,
  CircleDollarSign,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  ShieldCheck,
  Settings2,
  UserRound,
  UsersRound,
  X,
} from 'lucide-react';
import { useAuthStore } from '@/store/auth';
import { useAuth } from '@/hooks/useAuth';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { getInitials } from '@/lib/utils';

const ADMIN_NAV = [
  { label: 'Overview', href: '/admin', icon: LayoutDashboard },
  { label: 'Booking requests', href: '/admin/bookings', icon: ClipboardList },
  { label: 'Courier requests', href: '/admin/courier', icon: Package },
  { label: 'Fleet', href: '/admin/fleet', icon: CarFront },
  { label: 'Pricing', href: '/admin/pricing', icon: CircleDollarSign },
  { label: 'Settings', href: '/admin/settings', icon: Settings2 },
  { label: 'Users & staff', href: '/admin/users', icon: UsersRound },
];

function pageTitle(pathname: string) {
  if (pathname.startsWith('/admin/courier')) return 'Courier requests';
  if (pathname.startsWith('/admin/fleet')) return 'Fleet management';
  if (pathname.startsWith('/admin/pricing')) return 'Pricing & distances';
  if (pathname.startsWith('/admin/settings')) return 'Platform settings';
  if (pathname.startsWith('/admin/bookings')) return 'Booking requests';
  if (pathname.startsWith('/admin/users')) return 'Users & staff';
  return 'Operations overview';
}

function AdminNavigation({
  pathname,
  canManageUsers,
  onNavigate,
}: {
  pathname: string;
  canManageUsers: boolean;
  onNavigate?: () => void;
}) {
  return (
    <nav aria-label="Admin navigation" className="min-h-0 flex-1 space-y-1 overflow-y-auto px-3 py-6">
      <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-gray-600">
        Workspace
      </p>
      {ADMIN_NAV.filter(({ href }) => (
        (href !== '/admin/users' || canManageUsers) &&
        (href !== '/admin/settings' || canManageUsers)
      )).map(({ label, href, icon: Icon }) => {
        const active = pathname === href || (href !== '/admin' && pathname.startsWith(`${href}/`));
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            aria-current={active ? 'page' : undefined}
            className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
              active
                ? 'bg-gold/10 text-gold ring-1 ring-inset ring-gold/20'
                : 'text-gray-400 hover:bg-surface-raised hover:text-white'
            }`}
          >
            <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${
              active ? 'bg-gold/10 text-gold' : 'bg-surface-raised/70 text-gray-500 group-hover:text-white'
            }`}>
              <Icon size={17} strokeWidth={1.8} />
            </span>
            <span className="flex-1">{label}</span>
            {active && <span className="h-1.5 w-1.5 rounded-full bg-gold" />}
          </Link>
        );
      })}
    </nav>
  );
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  const { user, isAuthenticated, isLoading } = useAuthStore();
  const { logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const canAccessAdmin = user?.role === 'admin' || user?.role === 'sub_admin' || user?.role === 'staff';
  const canManageUsers = user?.role === 'admin' || user?.role === 'sub_admin';

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) router.replace('/login');
      else if (!canAccessAdmin) router.replace('/dashboard');
      else if (!canManageUsers && pathname.startsWith('/admin/users')) router.replace('/admin/bookings');
    }
  }, [canAccessAdmin, canManageUsers, isAuthenticated, isLoading, pathname, router]);

  if (
    isLoading ||
    !isAuthenticated ||
    !canAccessAdmin ||
    !user ||
    (!canManageUsers && pathname.startsWith('/admin/users'))
  ) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-dark">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-gold/20 border-t-gold" />
      </div>
    );
  }

  const SidebarContent = (
    <aside className="flex h-dvh min-h-0 w-[260px] flex-col overflow-hidden border-r border-border bg-surface/95 backdrop-blur-xl">
      <div className="flex items-center gap-3 border-b border-border px-6 py-6">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold/10 text-gold" aria-hidden="true">
          <CarFront size={22} strokeWidth={1.8} />
        </span>
        <span>
          <span className="block text-base font-bold tracking-tight text-white">White Wheels</span>
          <span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-[0.18em] text-gray-500">
            Operations
          </span>
        </span>
      </div>

      <AdminNavigation
        pathname={pathname}
        canManageUsers={canManageUsers}
        onNavigate={() => setSidebarOpen(false)}
      />

      <div className="mx-4 mb-4 shrink-0 rounded-2xl border border-gold/15 bg-gradient-to-br from-gold/[0.08] to-transparent p-4">
        <div className="flex items-center gap-2 text-gold">
          <ShieldCheck size={16} />
          <p className="text-xs font-semibold text-white">Admin workspace</p>
        </div>
        <p className="mt-2 text-xs leading-5 text-gray-500">
          Account access and operational tools are restricted to authorized staff.
        </p>
      </div>

      <div className="flex shrink-0 items-center justify-between border-t border-border px-5 py-3">
        <span className="text-xs font-medium text-gray-500">Appearance</span>
        <ThemeToggle />
      </div>

      <div className="shrink-0 border-t border-border p-4">
        <div className="flex items-center gap-3 rounded-xl bg-surface-raised/60 p-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold text-sm font-bold text-black">
            {getInitials(user.fullName)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">{user.fullName}</p>
            <p className="truncate text-xs capitalize text-gray-500">{user.role.replace('_', ' ')}</p>
          </div>
          <button
            type="button"
            onClick={() => void logout()}
            aria-label="Sign out"
            title="Sign out"
            className="rounded-lg p-2 text-gray-500 transition-colors hover:bg-red-400/10 hover:text-red-400"
          >
            <LogOut size={17} />
          </button>
        </div>
      </div>
    </aside>
  );

  return (
    <div className="relative flex min-h-screen bg-surface-dark">
      <div
        className="pointer-events-none fixed inset-0"
        style={{ background: 'radial-gradient(ellipse at 80% 0%, rgba(255,170,0,0.055), transparent 38%)' }}
      />

      <div className="fixed left-0 top-0 z-40 hidden h-dvh lg:block">{SidebarContent}</div>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <button
            type="button"
            aria-label="Close admin navigation"
            className="fixed inset-0 cursor-default bg-black/70 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative z-10 flex h-full min-h-0 flex-col">
            <div className="absolute right-3 top-3 z-20">
              <button
                type="button"
                aria-label="Close admin navigation"
                onClick={() => setSidebarOpen(false)}
                className="rounded-lg bg-surface-raised p-2 text-gray-400 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>
            {SidebarContent}
          </div>
        </div>
      )}

      <div className="relative z-10 flex min-h-screen min-w-0 flex-1 flex-col lg:ml-[260px]">
        <header className="sticky top-0 z-30 flex h-[68px] items-center justify-between border-b border-border/80 bg-surface/90 px-4 backdrop-blur-xl sm:px-6 lg:h-[76px] lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Open admin navigation"
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl border border-border bg-surface-raised p-2 text-gray-300 transition-colors hover:text-white lg:hidden"
            >
              <Menu size={19} />
            </button>
            <div>
              <p className="hidden text-[10px] font-bold uppercase tracking-[0.2em] text-gray-600 sm:block">
                Operations workspace
              </p>
              <p className="mt-0.5 text-sm font-semibold text-white">{pageTitle(pathname)}</p>
            </div>
          </div>
          <Link
            href="/profile"
            className="flex items-center gap-2 rounded-xl border border-border bg-surface-raised/70 px-3 py-2 text-xs font-medium text-gray-300 transition-colors hover:border-gold/30 hover:text-white"
          >
            <UserRound size={15} className="text-gold" />
            <span className="hidden sm:inline">My profile</span>
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
