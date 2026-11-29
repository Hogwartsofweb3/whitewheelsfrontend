'use client';

import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { refreshSession } from '@/lib/api/client';
import { useAuthStore } from '@/store/auth';
import { getRoleHomeRoute, isBackOfficeRole, ROUTES } from '@/lib/constants';

/** Only same-app paths, so `next` can't send users to another site. */
function safeNext(value: string | null): string {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.includes('\\')) {
    return '/dashboard';
  }
  return value;
}

/**
 * Landing page after the API finishes Google sign-in. The API has already set
 * the httpOnly refresh cookie; we trade it for an access token, then continue.
 */
export default function AuthCallbackPage() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return; // React strict mode runs effects twice; refresh tokens are single-use.
    started.current = true;
    const next = safeNext(new URLSearchParams(window.location.search).get('next'));
    void refreshSession().then((result) => {
      if (!result) {
        router.replace('/login?error=google_failed');
        return;
      }
      setAuth(result);
      const requestedDashboard = next === ROUTES.DASHBOARD
        || next.startsWith(`${ROUTES.DASHBOARD}?`)
        || next.startsWith(`${ROUTES.DASHBOARD}#`);
      router.replace(isBackOfficeRole(result.user.role) && requestedDashboard
        ? getRoleHomeRoute(result.user.role)
        : next);
    });
  }, [router, setAuth]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface-dark">
      <div className="flex flex-col items-center gap-4 text-gray-400">
        <span className="h-8 w-8 animate-spin rounded-full border-2 border-gold/30 border-t-gold" />
        <p className="text-sm">Signing you in…</p>
      </div>
    </div>
  );
}
