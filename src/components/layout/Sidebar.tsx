'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Calendar, Car, Package, User, Shield, LogOut } from 'lucide-react';
import { useAuthStore } from '@/store/auth';
import { useAuth } from '@/hooks/useAuth';
import { getInitials } from '@/lib/utils';
import { ROUTES } from '@/lib/constants';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import type { UserRole } from '@/types/user';

const NAV = [
  { label: 'Dashboard',   href: ROUTES.DASHBOARD,   icon: LayoutDashboard },
  { label: 'My Bookings', href: ROUTES.BOOKINGS,     icon: Calendar },
  { label: 'Book a Ride', href: ROUTES.NEW_BOOKING,  icon: Car },
  { label: 'Send Parcel', href: ROUTES.COURIER,       icon: Package },
  { label: 'Profile',     href: ROUTES.PROFILE,       icon: User },
];

const ADMIN_ROLES: UserRole[] = ['admin', 'sub_admin'];

export function Sidebar({ onClose }: { onClose?: () => void }) {
  const pathname = usePathname();
  const { user } = useAuthStore();
  const { logout } = useAuth();

  const navItems = [
    ...NAV,
    ...(user && ADMIN_ROLES.includes(user.role) ? [{ label: 'Admin', href: ROUTES.ADMIN, icon: Shield }] : []),
  ];

  return (
    <aside className="flex flex-col h-full bg-surface border-r border-border w-64">
      {/* Logo */}
      <Link href="/" aria-label="White Wheels home" className="p-6 flex items-center gap-3 border-b border-border">
        <svg width="32" height="32" viewBox="0 0 100 100" fill="none">
          <rect x="8" y="25" width="18" height="58" rx="3" fill="currentColor" transform="rotate(-8 8 25)" />
          <rect x="74" y="25" width="18" height="58" rx="3" fill="currentColor" transform="rotate(8 74 25)" />
          <path d="M28 20 L50 10 L72 20 L66 28 L50 20 L34 28 Z" fill="#FFAA00" />
          <path d="M28 38 L50 28 L72 38 L66 46 L50 38 L34 46 Z" fill="#FFAA00" />
          <path d="M34 56 L50 46 L66 56 L62 64 L50 56 L38 64 Z" fill="#FFAA00" />
        </svg>
        <span className="text-white font-bold text-lg">White Wheels</span>
      </Link>

      {/* Nav */}
      <nav className="flex-1 py-4 px-3 space-y-1">
        {navItems.map(({ label, href, icon: Icon }) => {
          const active = pathname === href || (href !== '/dashboard' && pathname.startsWith(href));
          return (
            <Link key={href} href={href} onClick={onClose}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all
                ${active ? 'bg-gold/15 text-gold border-l-2 border-gold' : 'text-gray-400 hover:text-white hover:bg-surface-raised'}`}>
              <Icon size={18} />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Appearance */}
      <div className="mt-auto flex items-center justify-between px-6 py-3 border-t border-border">
        <span className="text-gray-500 text-xs font-medium">Appearance</span>
        <ThemeToggle />
      </div>

      {/* User + logout */}
      {user && (
        <div className="p-4 border-t border-border">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-full bg-gold flex items-center justify-center text-black font-bold text-sm flex-shrink-0">
              {getInitials(user.fullName)}
            </div>
            <div className="min-w-0">
              <p className="text-white text-sm font-semibold truncate">{user.fullName}</p>
              <p className="text-gray-500 text-xs truncate">{user.email}</p>
            </div>
          </div>
          <button onClick={() => logout()}
            className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-400/10 transition-colors text-sm">
            <LogOut size={16} /> Sign out
          </button>
        </div>
      )}
    </aside>
  );
}
