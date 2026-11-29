'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Calendar, Car, CarFront, Package, User, UsersRound, Shield, LogOut } from 'lucide-react';
import { useAuthStore } from '@/store/auth';
import { useAuth } from '@/hooks/useAuth';
import { getInitials } from '@/lib/utils';
import { ROUTES } from '@/lib/constants';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import type { UserRole } from '@/types/user';

const NAV = [
  { label: 'Dashboard', href: ROUTES.DASHBOARD, icon: LayoutDashboard },
  { label: 'My Bookings', href: ROUTES.BOOKINGS, icon: Calendar },
  { label: 'Book a Ride', href: ROUTES.NEW_BOOKING, icon: Car },
  { label: 'Send Parcel', href: ROUTES.COURIER, icon: Package },
  { label: 'Profile', href: ROUTES.PROFILE, icon: User },
  { label: 'Saved passengers', href: ROUTES.PASSENGERS, icon: UsersRound },
];

const ADMIN_ROLES: UserRole[] = ['admin', 'sub_admin', 'staff'];

export function Sidebar({ onClose }: { onClose?: () => void }) {
  const pathname = usePathname();
  const { user } = useAuthStore();
  const { logout } = useAuth();

  const navItems = [
    ...NAV,
    ...(user && ADMIN_ROLES.includes(user.role) ? [{ label: 'Operations', href: ROUTES.ADMIN, icon: Shield }] : []),
  ];
  const exactActiveHref = navItems.find(({ href }) => pathname === href)?.href;

  return (
    <aside className="flex h-dvh min-h-0 w-[272px] flex-col overflow-hidden border-r border-border bg-surface/95 backdrop-blur-xl">
      <div className="flex items-center gap-3 border-b border-border px-6 py-6">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold/10 text-gold" aria-hidden="true">
          <CarFront size={22} strokeWidth={1.8} />
        </span>
        <span className="min-w-0">
          <span className="block text-base font-bold tracking-tight text-white">White Wheels</span>
          <span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-[0.18em] text-gray-500">Passenger portal</span>
        </span>
      </div>

      {/* Nav */}
      <nav aria-label="Passenger navigation" className="min-h-0 flex-1 space-y-1 overflow-y-auto px-3 py-6">
        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-gray-600">Your workspace</p>
        {navItems.map(({ label, href, icon: Icon }) => {
          const active = exactActiveHref
            ? href === exactActiveHref
            : pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              onClick={onClose}
              aria-current={active ? 'page' : undefined}
              className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors
                ${active ? 'bg-gold/10 text-gold ring-1 ring-inset ring-gold/20' : 'text-gray-400 hover:bg-surface-raised hover:text-white'}`}
            >
              <span className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors
                ${active ? 'bg-gold/10 text-gold' : 'bg-surface-raised/70 text-gray-500 group-hover:text-white'}`}>
                <Icon size={17} strokeWidth={1.8} />
              </span>
              <span className="flex-1">{label}</span>
              {active && <span className="h-1.5 w-1.5 rounded-full bg-gold shadow-[0_0_10px_rgb(var(--gold))]" />}
            </Link>
          );
        })}
      </nav>

      <div className="mx-4 mb-4 shrink-0 rounded-2xl border border-gold/15 bg-gradient-to-br from-gold/[0.08] to-transparent p-4">
        <p className="text-xs font-semibold text-white">Travel, made simpler.</p>
        <p className="mt-1 text-xs leading-5 text-gray-500">Your trips and parcel requests, together in one place.</p>
      </div>

      <div className="flex shrink-0 items-center justify-between border-t border-border px-5 py-3">
        <span className="text-xs font-medium text-gray-500">Appearance</span>
        <ThemeToggle />
      </div>

      {user && (
        <div className="shrink-0 border-t border-border p-4">
          <div className="flex items-center gap-3 rounded-xl bg-surface-raised/60 p-3">
            <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold text-sm font-bold text-black">
              {getInitials(user.fullName)}
              <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-surface bg-emerald-400" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">{user.fullName}</p>
              <p className="truncate text-xs text-gray-500">{user.email}</p>
            </div>
            <button
              type="button"
              onClick={() => logout()}
              aria-label="Sign out"
              title="Sign out"
              className="rounded-lg p-2 text-gray-500 transition-colors hover:bg-red-400/10 hover:text-red-400"
            >
              <LogOut size={17} />
            </button>
          </div>
        </div>
      )}
    </aside>
  );
}
