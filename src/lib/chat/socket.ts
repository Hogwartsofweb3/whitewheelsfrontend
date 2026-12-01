import { io, type Socket } from 'socket.io-client';
import { API_URL } from '@/lib/constants';
import { getAccessToken, onAccessTokenChange, refreshSession } from '@/lib/api/client';
import { errorOf, type Envelope } from '@/lib/chat/types';

/**
 * One chat socket per tab.
 * Security:
 *  - The access token is read from memory at every (re)connect through the
 *    `auth` callback, never stored. After a background refresh the new token is
 *    pushed with `auth:refresh`; on logout the socket is closed.
 *  - No cookies are sent (withCredentials false); the API checks Origin itself.
 * Speed: WebSocket first (no long-polling round trips), polling only as fallback.
 */

let socket: Socket | null = null;
let stopTokenWatch: (() => void) | null = null;
let authRetries = 0;

const TOKEN_ERRORS = new Set(['TOKEN_INVALID', 'TOKEN_EXPIRED', 'TOKEN_MISSING']);

export function getChatSocket(): Socket | null {
  return socket;
}

export function startChatSocket(): Socket {
  if (socket) return socket;
  const s = io(`${API_URL}/chat`, {
    transports: ['websocket', 'polling'],
    withCredentials: false,
    auth: (cb) => cb({ token: getAccessToken() ?? '' }),
    reconnectionDelay: 500,
    reconnectionDelayMax: 5000,
    timeout: 10_000,
  });
  socket = s;

  s.on('connect', () => {
    authRetries = 0;
  });

  // Handshake refused by the API (envelope in err.data).
  s.on('connect_error', (err: Error & { data?: unknown }) => {
    const code = errorOf(err.data)?.code;
    if (code === 'CHAT_NOT_ALLOWED') return stopChatSocket();
    if (code && TOKEN_ERRORS.has(code) && authRetries < 2) {
      authRetries += 1;
      void refreshSession().then((result) => {
        if (result && socket === s) s.connect();
      });
    }
  });

  // The API closed the socket (token expired / swapped): renew, then reconnect.
  s.on('session:ended', () => {
    void refreshSession().then((result) => {
      if (result && socket === s && !s.connected) s.connect();
    });
  });
  s.on('disconnect', (reason) => {
    if (reason === 'io server disconnect' && getAccessToken()) {
      void refreshSession().then((result) => {
        if (result && socket === s && !s.connected) s.connect();
      });
    }
  });

  stopTokenWatch = onAccessTokenChange((token) => {
    if (!token) return stopChatSocket();
    if (s.connected) s.emit('auth:refresh', { token });
  });
  return s;
}

export function stopChatSocket(): void {
  stopTokenWatch?.();
  stopTokenWatch = null;
  socket?.removeAllListeners();
  socket?.disconnect();
  socket = null;
}

/** Emits with an acknowledgement; always resolves to an envelope (timeouts included). */
export async function emitWithAck<T>(event: string, payload: unknown, timeoutMs = 8000): Promise<Envelope<T>> {
  const s = socket;
  if (!s?.connected) {
    return { success: false, message: 'You are offline. Reconnecting…', error: { code: 'OFFLINE' } };
  }
  try {
    return (await s.timeout(timeoutMs).emitWithAck(event, payload)) as Envelope<T>;
  } catch {
    return { success: false, message: 'The message took too long to send', error: { code: 'TIMEOUT' } };
  }
}
