import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { API_URL } from '@/lib/constants';
import type { AuthResult } from '@/types/auth';

/**
 * Session model (matches the API, see backend docs/frontend-integration.md):
 *  - Refresh token: httpOnly cookie set by the API. JavaScript never sees it; it
 *    keeps the user logged in across reloads for up to 30 days.
 *  - Access token: short-lived (15 min), kept in MEMORY only (never localStorage,
 *    so an injected script can't steal it). Renewed via the cookie:
 *      - shortly before it expires (timer + when the tab becomes visible again),
 *      - or on a 401 TOKEN_EXPIRED / TOKEN_INVALID / TOKEN_MISSING, then the
 *        request is retried once.
 *  - Only one refresh runs at a time, per tab AND across tabs (Web Locks): the
 *    API rotates the cookie on every refresh and treats a replayed one as theft,
 *    so two tabs refreshing at once would otherwise log the user out.
 */

export const apiClient = axios.create({
  baseURL: API_URL,
  withCredentials: true, // sends and receives the refresh cookie
  headers: { 'Content-Type': 'application/json' },
});

// ---------------------------------------------------------------- session state

let accessToken: string | null = null;
let expiresAt = 0;
let refreshTimer: ReturnType<typeof setTimeout> | undefined;
let onRefreshed: (result: AuthResult) => void = () => {};
let onEnded: () => void = () => {};

/** Refresh this long before the access token expires. */
const REFRESH_EARLY_MS = 60_000;

export const hasAccessToken = () => accessToken !== null;

/** The current in-memory access token (for the chat socket handshake). Never persisted. */
export const getAccessToken = () => accessToken;

type TokenListener = (token: string | null) => void;
const tokenListeners = new Set<TokenListener>();
/** Notified whenever the token changes: refreshed (new string) or session ended (null). */
export function onAccessTokenChange(listener: TokenListener): () => void {
  tokenListeners.add(listener);
  return () => tokenListeners.delete(listener);
}

/** Called by the auth store after login / signup / refresh, and with null on logout. */
export function setSession(result: Pick<AuthResult, 'accessToken' | 'expiresIn'> | null): void {
  clearTimeout(refreshTimer);
  if (!result) {
    accessToken = null;
    expiresAt = 0;
    tokenListeners.forEach((listener) => listener(null));
    return;
  }
  accessToken = result.accessToken;
  expiresAt = Date.now() + result.expiresIn * 1000;
  tokenListeners.forEach((listener) => listener(accessToken));
  if (typeof window !== 'undefined') {
    const delay = Math.max(10_000, expiresAt - Date.now() - REFRESH_EARLY_MS);
    refreshTimer = setTimeout(() => void refreshSession(), delay);
  }
}

/** Keeps the store's user in sync after background refreshes. */
export const onSessionRefreshed = (handler: (result: AuthResult) => void) => {
  onRefreshed = handler;
};

/** Called when the session can't be recovered (refresh failed): clear the UI state. */
export const onSessionEnded = (handler: () => void) => {
  onEnded = handler;
};

// ---------------------------------------------------------------- refresh

let refreshing: Promise<AuthResult | null> | null = null;

async function doRefresh(): Promise<AuthResult | null> {
  try {
    // Plain axios (not apiClient) so a failing refresh never triggers another refresh.
    const { data } = await axios.post(`${API_URL}/api/v1/auth/refresh`, {}, { withCredentials: true });
    const result = data.data as AuthResult;
    setSession(result);
    onRefreshed(result);
    return result;
  } catch {
    setSession(null);
    return null;
  }
}

/** Trades the refresh cookie for a new access token. Resolves to null when logged out. */
export function refreshSession(): Promise<AuthResult | null> {
  if (!refreshing) {
    // The lock is held until doRefresh settles, so other tabs wait and then use the new cookie.
    const withLock = async (): Promise<AuthResult | null> =>
      typeof navigator !== 'undefined' && 'locks' in navigator
        ? await navigator.locks.request('ww-auth-refresh', doRefresh)
        : doRefresh();
    refreshing = withLock().finally(() => {
      refreshing = null;
    });
  }
  return refreshing;
}

// Background tabs throttle timers: catch up as soon as the tab is visible again.
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && accessToken && Date.now() > expiresAt - REFRESH_EARLY_MS) {
      void refreshSession();
    }
  });
}

// ---------------------------------------------------------------- interceptors

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

/** Only these mean "your access token is no good, try refreshing". */
const REFRESHABLE = new Set(['TOKEN_EXPIRED', 'TOKEN_INVALID', 'TOKEN_MISSING']);
/** Auth calls report their own errors (e.g. wrong password) and must never trigger a refresh. */
const AUTH_ENDPOINTS = ['/auth/login', '/auth/signup', '/auth/google', '/auth/refresh', '/auth/logout'];

type RetriableConfig = InternalAxiosRequestConfig & { _retried?: boolean };

apiClient.interceptors.response.use(
  (res) => res,
  async (error: AxiosError<{ error?: { code?: string } }>) => {
    const original = error.config as RetriableConfig | undefined;
    const code = error.response?.data?.error?.code;
    const isAuthCall = AUTH_ENDPOINTS.some((p) => original?.url?.includes(p));

    if (
      original &&
      !original._retried &&
      !isAuthCall &&
      error.response?.status === 401 &&
      code &&
      REFRESHABLE.has(code)
    ) {
      original._retried = true;
      if (await refreshSession()) {
        original.headers.Authorization = `Bearer ${accessToken}`;
        return apiClient(original);
      }
      onEnded();
    }
    return Promise.reject(error);
  },
);

export function extractApiError(err: unknown): string {
  if (axios.isAxiosError(err)) {
    return err.response?.data?.message ?? err.message;
  }
  return 'An unexpected error occurred.';
}

/** The API's stable error code (e.g. GROUP_TOO_LARGE), when there is one. */
export function apiErrorCode(err: unknown): string | undefined {
  if (axios.isAxiosError(err)) {
    const code = (err.response?.data as { error?: { code?: unknown } } | undefined)?.error?.code;
    return typeof code === 'string' ? code : undefined;
  }
  return undefined;
}
