import { API_URL } from '@/lib/constants';

interface GoogleAuthButtonProps {
  mode?: 'login' | 'signup';
  /** Where to land after signing in (a path in this app). */
  returnTo?: string;
}

/**
 * Google sign-in is handled entirely by the backend: this is a plain link to
 * GET /api/v1/auth/google. The API redirects to Google, handles the callback,
 * sets the session cookie and sends the browser back to /auth/callback.
 * No Google client ID or token ever touches the frontend.
 */
export function GoogleAuthButton({ mode = 'login', returnTo = '/dashboard' }: GoogleAuthButtonProps) {
  const href = `${API_URL}/api/v1/auth/google?returnTo=${encodeURIComponent(returnTo)}`;
  return (
    <a
      href={href}
      className="flex w-full items-center justify-center gap-3 rounded-xl border border-border bg-surface px-4 py-3
                 font-semibold text-white/90 transition-colors hover:border-white/30 hover:bg-white/5"
    >
      <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05" />
        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335" />
      </svg>
      {mode === 'signup' ? 'Sign up with Google' : 'Continue with Google'}
    </a>
  );
}

/** "or" separator shown between the email form and the Google button. */
export function AuthDivider() {
  return (
    <div className="my-6 flex items-center gap-3">
      <div className="h-px flex-1 bg-border" />
      <span className="text-xs uppercase tracking-wider text-gray-500">or</span>
      <div className="h-px flex-1 bg-border" />
    </div>
  );
}

/** Messages for the `?error=` codes the API's Google flow redirects back with. */
export const GOOGLE_LOGIN_ERRORS: Record<string, string> = {
  google_unavailable: 'Google sign-in is not available right now. Please use email and password.',
  google_cancelled: 'Google sign-in was cancelled.',
  google_state: 'Your Google sign-in expired or was interrupted. Please try again.',
  google_email_unverified: 'Your Google account email is not verified.',
  account_inactive: 'This account is not active. Please contact support.',
  google_failed: 'Google sign-in failed. Please try again.',
};
