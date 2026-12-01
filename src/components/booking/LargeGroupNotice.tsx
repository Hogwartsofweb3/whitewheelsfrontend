'use client';

import { MessageCircle, UsersRound } from 'lucide-react';
import { useChatStore } from '@/store/chat';

/**
 * Shown when a group is bigger than customers can book on their own. Our team
 * books these (and anything else a customer would rather not do in the app),
 * so the next step is one tap away: a chat with whoever is online.
 */
export function LargeGroupNotice({ max }: { max: number }) {
  const openWidget = useChatStore((s) => s.openWidget);
  return (
    <div role="alert" className="mt-3 flex flex-col gap-3 rounded-xl border border-gold/30 bg-gold/5 p-4 sm:flex-row sm:items-center">
      <UsersRound size={22} className="shrink-0 text-gold" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-white">Groups over {max} are booked by our team</p>
        <p className="mt-0.5 text-xs leading-5 text-gray-400">
          Chat with us and we&apos;ll put the booking together for you. It will show up in your account, ready for you to review and pay.
        </p>
      </div>
      <button
        type="button"
        onClick={() => openWidget()}
        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-gold px-4 py-2.5 text-sm font-semibold text-black transition-transform active:scale-95"
      >
        <MessageCircle size={16} /> Chat with our team
      </button>
    </div>
  );
}
