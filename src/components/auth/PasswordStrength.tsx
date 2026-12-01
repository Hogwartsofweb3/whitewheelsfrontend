'use client';

import { Check, Circle, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { assessPassword } from '@/lib/password';

interface PasswordStrengthProps {
  password: string;
  /** Name / email of the account, so the password can be checked against them. */
  personal?: (string | undefined)[];
  className?: string;
}

const LEVEL_COLOURS = ['bg-white/10', 'bg-red-500', 'bg-orange-400', 'bg-yellow-400', 'bg-green-500'];
const LEVEL_TEXT = ['text-white/40', 'text-red-400', 'text-orange-400', 'text-yellow-400', 'text-green-400'];

/**
 * Live strength meter + checklist under a "new password" field. Required checks
 * show a red cross until met; recommendations show a neutral circle.
 */
export function PasswordStrength({ password, personal = [], className }: PasswordStrengthProps) {
  const { checks, level, label } = assessPassword(password, personal);
  const required = checks.filter((c) => c.required);
  const tips = checks.filter((c) => !c.required);
  const typing = password.length > 0;

  return (
    <div className={cn('mt-2 space-y-2.5', className)} aria-live="polite">
      <div className="flex items-center gap-3">
        <div className="flex flex-1 gap-1" aria-hidden>
          {[1, 2, 3, 4].map((step) => (
            <span
              key={step}
              className={cn(
                'h-1.5 flex-1 rounded-full transition-colors duration-200',
                level >= step ? LEVEL_COLOURS[level] : 'bg-white/10',
              )}
            />
          ))}
        </div>
        <span className={cn('w-14 text-right text-xs font-semibold', LEVEL_TEXT[level])}>
          {typing ? label : ''}
        </span>
      </div>

      <div>
        <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-white/50">Required</p>
        <ul className="space-y-1">
          {required.map((c) => (
            <li key={c.id} className={cn('flex items-center gap-2 text-xs', c.met ? 'text-green-400' : typing ? 'text-red-400' : 'text-white/50')}>
              {c.met ? <Check size={14} /> : <X size={14} />}
              {c.label}
            </li>
          ))}
        </ul>
      </div>

      <div>
        <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-white/50">To make it stronger</p>
        <ul className="space-y-1">
          {tips.map((c) => (
            <li key={c.id} className={cn('flex items-center gap-2 text-xs', c.met ? 'text-green-400' : 'text-white/50')}>
              {c.met ? <Check size={14} /> : <Circle size={10} className="mx-[2px]" />}
              {c.label}
            </li>
          ))}
        </ul>
        <p className="mt-1.5 text-[11px] text-white/40">
          Tip: a passphrase of 4+ random words (e.g. &ldquo;river Lamp 7 cobalt-tiger&rdquo;) is long, strong and easy to remember.
        </p>
      </div>
    </div>
  );
}
