'use client';

import { AlertTriangle, CalendarClock, Info, Receipt, Truck } from 'lucide-react';
import type { DraftIssue } from '@/types/booking';

const FIX_LABEL: Record<DraftIssue['fix'], { label: string; icon: typeof Truck }> = {
  vehicles: { label: 'Change vehicles', icon: Truck },
  dates: { label: 'Change date', icon: CalendarClock },
  price: { label: 'Get price again', icon: Receipt },
};

/**
 * "Something changed" panel for a draft: e.g. a bus type was switched off by
 * our team, fewer are free on the chosen dates, or the pickup is now too soon.
 * Each line says what's wrong in plain words and offers the one fix.
 */
export function DraftIssues({ issues, onFix }: { issues: DraftIssue[]; onFix: (fix: DraftIssue['fix']) => void }) {
  if (issues.length === 0) return null;
  const blocking = issues.some((i) => i.severity === 'blocking');
  const fixes = [...new Set(issues.map((i) => i.fix))];

  return (
    <section
      role="alert"
      className={`chat-fade-in rounded-3xl border p-5 sm:p-6 ${blocking ? 'border-orange-400/40 bg-orange-400/[0.07]' : 'border-sky-400/30 bg-sky-400/[0.06]'}`}
    >
      <div className="flex items-start gap-3">
        {blocking ? (
          <AlertTriangle size={20} className="mt-0.5 shrink-0 text-orange-300" />
        ) : (
          <Info size={20} className="mt-0.5 shrink-0 text-sky-300" />
        )}
        <div className="min-w-0 flex-1">
          <h2 className="font-bold text-white">
            {blocking ? 'Something changed. Please update your booking' : 'One quick step before paying'}
          </h2>
          <ul className="mt-2 space-y-1.5 text-sm leading-6 text-gray-300">
            {issues.map((issue, i) => (
              <li key={`${issue.code}-${i}`} className="flex gap-2">
                <span aria-hidden="true" className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-current opacity-60" />
                {issue.message}
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            {fixes.map((fix) => {
              const { label, icon: Icon } = FIX_LABEL[fix];
              return (
                <button
                  key={fix}
                  type="button"
                  onClick={() => onFix(fix)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-gold px-4 py-3 text-sm font-bold text-black transition-transform active:scale-[0.98]"
                >
                  <Icon size={16} /> {label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
