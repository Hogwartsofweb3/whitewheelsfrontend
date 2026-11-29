'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { CarFront, Menu } from 'lucide-react';
import { useAuthStore } from '@/store/auth';
import { Sidebar } from '@/components/layout/Sidebar';
import { ROUTES } from '@/lib/constants';
import { ThemeToggle } from '@/components/ui/ThemeToggle';

function currentPageTitle(pathname: string) {
  if (pathname.startsWith(ROUTES.NEW_BOOKING)) return 'Book a ride';
  if (pathname.startsWith(ROUTES.BOOKINGS)) return 'My bookings';
  if (pathname.startsWith(ROUTES.COURIER)) return 'Courier & parcels';
  if (pathname.startsWith(ROUTES.PROFILE)) return 'Your profile';
  return 'Dashboard';
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, isLoading } = useAuthStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace(ROUTES.LOGIN);
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-dark">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-gold/20 border-t-gold" />
      </div>
    );
  }

  if (!isAuthenticated) return null;

  return (
    <div className="relative flex min-h-screen bg-surface-dark">
      <div
        className="pointer-events-none fixed inset-0"
        style={{ background: 'radial-gradient(ellipse at 80% 0%, rgba(255,170,0,0.055), transparent 38%)' }}
      />
      {/* Desktop sidebar */}
      <div className="fixed left-0 top-0 z-40 hidden h-dvh lg:block">
        <Sidebar />
      </div>

      {/* Mobile overlay sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            className="fixed inset-0 cursor-default bg-black/70 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative z-10 flex h-full min-h-0 flex-col">
            <Sidebar onClose={() => setSidebarOpen(false)} />
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="relative z-10 flex min-h-screen min-w-0 flex-1 flex-col lg:ml-[272px]">
        {/* Mobile top bar */}
        <div className="sticky top-0 z-30 flex items-center justify-between border-b border-border bg-surface/90 px-4 py-3 backdrop-blur-xl lg:hidden">
          <button
            type="button"
            aria-label="Open navigation"
            onClick={() => setSidebarOpen(true)}
            className="rounded-xl border border-border bg-surface-raised p-2 text-gray-300 transition-colors hover:text-white"
          >
            <Menu size={19} />
          </button>
          <div className="flex items-center gap-2 text-sm font-bold tracking-tight text-white" aria-label="White Wheels passenger portal">
            <CarFront size={19} className="text-gold" aria-hidden="true" />
            White <span className="text-gold">Wheels</span>
          </div>
          <ThemeToggle className="h-9 w-9" />
        </div>

        <header className="hidden h-[72px] items-center justify-between border-b border-border/80 bg-surface/40 px-8 backdrop-blur lg:flex">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-600">Passenger workspace</p>
            <p className="mt-1 text-sm font-semibold text-white">{currentPageTitle(pathname)}</p>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-border bg-surface/80 px-3 py-2 text-xs font-medium text-gray-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Secure account
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
