'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Search } from 'lucide-react';
import { format, isToday } from 'date-fns';
import toast from 'react-hot-toast';
import { chatKeys, getChatStaff, openConversation } from '@/lib/api/chat';
import { extractApiError } from '@/lib/api/client';
import type { StaffEntry } from '@/lib/chat/types';
import { cn, getInitials } from '@/lib/utils';
import { useChatStore } from '@/store/chat';
import { lastSeenLabel } from './ChatThread';

/**
 * Customer view of the team (names only, no roles). Online people can be
 * messaged; offline people are grayed out unless you already have a chat
 * with them, in which case you can keep writing and they reply later.
 */
export function StaffPicker({ onOpen }: { onOpen: (conversationId: string) => void }) {
  const qc = useQueryClient();
  const [query, setQuery] = useState('');
  const typing = useChatStore((s) => s.typing);
  const staff = useQuery({ queryKey: chatKeys.staff, queryFn: getChatStaff, staleTime: 30_000 });

  const open = useMutation({
    mutationFn: (entry: StaffEntry) =>
      entry.conversation ? Promise.resolve({ id: entry.conversation.id }) : openConversation(entry.id),
    onSuccess: (conv, entry) => {
      if (!entry.conversation) void qc.invalidateQueries({ queryKey: chatKeys.staff });
      onOpen(conv.id);
    },
    onError: (error) => {
      toast.error(extractApiError(error));
      void qc.invalidateQueries({ queryKey: chatKeys.staff });
    },
  });

  const list = (staff.data ?? []).filter((s) => s.name.toLowerCase().includes(query.trim().toLowerCase()));
  const onlineCount = (staff.data ?? []).filter((s) => s.online).length;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="shrink-0 space-y-2 border-b border-border p-3">
        <p className="text-xs text-gray-400">
          {onlineCount > 0
            ? `${onlineCount} team member${onlineCount === 1 ? ' is' : 's are'} online now. Pick someone to chat with.`
            : 'Nobody is online right now. You can continue an existing chat and get a reply later.'}
        </p>
        <label className="relative block">
          <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name"
            aria-label="Search team members"
            className="h-9 w-full rounded-lg border border-border bg-surface-raised pl-8 pr-3 text-sm text-white placeholder:text-gray-500 focus:border-gold/60 focus:outline-none"
          />
        </label>
      </div>

      <ul className="min-h-0 flex-1 overflow-y-auto">
        {staff.isLoading && <li className="p-6 text-center text-sm text-gray-500">Loading the team…</li>}
        {staff.isError && <li className="p-6 text-center text-sm text-red-400">Couldn&apos;t load the team. Try again shortly.</li>}
        {list.map((entry) => {
          const disabled = !entry.canMessage;
          const conv = entry.conversation;
          const isTyping = conv ? typing[conv.id] : undefined;
          return (
            <li key={entry.id}>
              <button
                type="button"
                disabled={disabled || open.isPending}
                onClick={() => open.mutate(entry)}
                title={disabled ? `${entry.name} is offline. You can message them when they're online.` : undefined}
                className={cn(
                  'flex w-full items-center gap-3 border-b border-border/60 px-3 py-3 text-left transition-colors',
                  disabled ? 'cursor-not-allowed opacity-45 grayscale' : 'hover:bg-surface-raised',
                )}
              >
                <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold/15 text-xs font-bold text-gold">
                  {getInitials(entry.name)}
                  <span
                    className={cn(
                      'absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-surface',
                      entry.online ? 'bg-emerald-400' : 'bg-gray-500',
                    )}
                    aria-label={entry.online ? 'Online' : 'Offline'}
                  />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className="truncate text-sm font-semibold text-white">{entry.name}</span>
                    {conv?.lastMessage && (
                      <span className={cn('shrink-0 text-[11px]', conv.unread ? 'text-gold' : 'text-gray-500')}>
                        {isToday(new Date(conv.lastMessage.at))
                          ? format(new Date(conv.lastMessage.at), 'HH:mm')
                          : format(new Date(conv.lastMessage.at), 'd MMM')}
                      </span>
                    )}
                  </span>
                  <span className="flex items-center justify-between gap-2">
                    <span className={cn('truncate text-xs', isTyping ? 'text-gold' : 'text-gray-500')}>
                      {isTyping
                        ? 'typing…'
                        : conv?.lastMessage
                          ? conv.lastMessage.preview
                          : disabled
                            ? 'Offline'
                            : lastSeenLabel(entry.online, entry.lastSeenAt)}
                    </span>
                    {conv && conv.unread > 0 && (
                      <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-gold px-1.5 text-[11px] font-bold text-black">
                        {conv.unread}
                      </span>
                    )}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
        {staff.isSuccess && list.length === 0 && (
          <li className="p-6 text-center text-sm text-gray-500">No one matches that name.</li>
        )}
      </ul>
    </div>
  );
}
