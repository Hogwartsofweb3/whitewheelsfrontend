'use client';

import { ReactNode } from 'react';
import { useAuthStore } from '@/store/auth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { ThemeToggle } from '@/components/ui/ThemeToggle';

export default function AdminLayout({ children }: { children: ReactNode }) {
  const { user, isAuthenticated, isLoading } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) {
        router.push('/login');
      } else if (user?.role !== 'admin' && user?.role !== 'sub_admin') {
        router.push('/dashboard');
      }
    }
  }, [user, isAuthenticated, isLoading, router]);

  if (isLoading || !isAuthenticated || (user?.role !== 'admin' && user?.role !== 'sub_admin')) {
    return (
      <div className="flex h-screen items-center justify-center bg-surface-dark">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-gold border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-border pb-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-gold">
            Administrative Console
          </span>
          <h2 className="text-sm text-white/50">
            System management, fleet configuration & user permissions
          </h2>
        </div>
        <ThemeToggle />
      </div>
      {children}
    </div>
  );
}
