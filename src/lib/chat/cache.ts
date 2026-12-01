import type { InfiniteData, QueryClient } from '@tanstack/react-query';
import { chatKeys } from '@/lib/api/chat';
import type { ChatMessage, ConversationPage, HistoryPage, StaffEntry } from '@/lib/chat/types';

type History = InfiniteData<HistoryPage, string | undefined>;
type Inbox = InfiniteData<ConversationPage, string | undefined>;

/** Adds (or replaces, by id or optimistic clientId) a message at the newest end of a thread. */
export function upsertMessage(qc: QueryClient, message: ChatMessage): void {
  qc.setQueryData<History>(chatKeys.history(message.conversationId), (old) => {
    if (!old) return old;
    // Keep the sender's local image previews so the bubble doesn't reload its images.
    const previous = old.pages
      .flatMap((p) => p.items)
      .find((m) => m.id === message.id || (message.clientId && m.clientId === message.clientId));
    if (previous?.attachments?.some((a) => a.localUrl)) {
      message = {
        ...message,
        attachments: message.attachments.map((a, i) => ({
          ...a,
          localUrl: a.localUrl ?? previous.attachments[i]?.localUrl,
        })),
      };
    }
    const pages = old.pages.map((page) => ({
      ...page,
      items: page.items.filter(
        (m) => m.id !== message.id && !(message.clientId && m.clientId === message.clientId && m.status),
      ),
    }));
    const [first, ...rest] = pages;
    return { ...old, pages: [{ ...first, items: [message, ...(first?.items ?? [])] }, ...rest] };
  });
}

export function patchMessage(qc: QueryClient, conversationId: string, clientId: string, patch: Partial<ChatMessage>): void {
  qc.setQueryData<History>(chatKeys.history(conversationId), (old) =>
    old
      ? {
          ...old,
          pages: old.pages.map((page) => ({
            ...page,
            items: page.items.map((m) => (m.clientId === clientId && m.status ? { ...m, ...patch } : m)),
          })),
        }
      : old,
  );
}

/** Keeps list previews, unread counts and ordering current without refetching. */
export function applyToLists(
  qc: QueryClient,
  message: ChatMessage,
  opts: { incoming: boolean; viewing: boolean },
): boolean {
  const lastMessage = { preview: message.body.slice(0, 200), at: message.createdAt, senderId: message.senderId };
  const bump = (unread: number) => (opts.incoming && !opts.viewing ? unread + 1 : opts.incoming ? unread : 0);
  let known = false;

  qc.setQueryData<StaffEntry[]>(chatKeys.staff, (old) =>
    old?.map((s) => {
      if (s.conversation?.id !== message.conversationId) return s;
      known = true;
      return { ...s, conversation: { ...s.conversation, lastMessage, unread: bump(s.conversation.unread) } };
    }),
  );
  qc.setQueryData<Inbox>(chatKeys.conversations, (old) => {
    if (!old) return old;
    const all = old.pages.flatMap((p) => p.items);
    const hit = all.find((c) => c.id === message.conversationId);
    if (!hit) return old;
    known = true;
    const updated = { ...hit, lastMessage, unread: bump(hit.unread) };
    const [first, ...rest] = old.pages;
    return {
      ...old,
      pages: [
        { ...first, items: [updated, ...first.items.filter((c) => c.id !== hit.id)] },
        ...rest.map((p) => ({ ...p, items: p.items.filter((c) => c.id !== hit.id) })),
      ],
    };
  });
  return known;
}

export function setReadMarks(qc: QueryClient, conversationId: string, field: 'mine' | 'theirs', readAt: string): void {
  const patch = <T extends { id: string; unread: number; readByCounterpartAt: string | null }>(c: T): T =>
    c.id !== conversationId ? c : field === 'mine' ? { ...c, unread: 0 } : { ...c, readByCounterpartAt: readAt };
  qc.setQueryData<StaffEntry[]>(chatKeys.staff, (old) =>
    old?.map((s) => (s.conversation ? { ...s, conversation: patch(s.conversation) } : s)),
  );
  qc.setQueryData<Inbox>(chatKeys.conversations, (old) =>
    old ? { ...old, pages: old.pages.map((p) => ({ ...p, items: p.items.map(patch) })) } : old,
  );
  qc.setQueryData(chatKeys.conversation(conversationId), (old: { readByCounterpartAt: string | null; unread: number } | undefined) =>
    old ? patch({ ...old, id: conversationId }) : old,
  );
}

export function setStaffPresence(qc: QueryClient, userId: string, online: boolean, lastSeenAt: string | null): void {
  qc.setQueryData<StaffEntry[]>(chatKeys.staff, (old) => {
    if (!old) return old;
    const next = old.map((s) =>
      s.id === userId ? { ...s, online, lastSeenAt, canMessage: online || Boolean(s.conversation) } : s,
    );
    // Online people first, as the API orders them.
    return [...next].sort((a, b) => Number(b.online) - Number(a.online));
  });
  qc.setQueriesData<{ counterpart: { id: string; online: boolean; lastSeenAt: string | null } }>(
    { queryKey: ['chat', 'conversation'] },
    (old) => (old && old.counterpart.id === userId ? { ...old, counterpart: { ...old.counterpart, online, lastSeenAt } } : old),
  );
}
