'use client';

import Link from 'next/link';
import { createPortal } from 'react-dom';
import { useId, useRef, useState } from 'react';
import type { LucideIcon } from 'lucide-react';

interface WorkspaceNavLinkProps {
  label: string;
  href: string;
  icon: LucideIcon;
  active: boolean;
  collapsed: boolean;
  onNavigate?: () => void;
  /** Small count bubble (e.g. unread messages); hidden when 0. */
  badge?: number;
}

export function WorkspaceNavLink({
  label,
  href,
  icon: Icon,
  active,
  collapsed,
  onNavigate,
  badge = 0,
}: WorkspaceNavLinkProps) {
  const badgeText = badge > 99 ? '99+' : String(badge);
  const linkRef = useRef<HTMLAnchorElement>(null);
  const tooltipId = useId();
  const [tooltip, setTooltip] = useState<{ left: number; top: number } | null>(null);

  function showTooltip() {
    if (!collapsed) return;
    const bounds = linkRef.current?.getBoundingClientRect();
    if (!bounds) return;
    setTooltip({
      left: Math.min(bounds.right + 10, window.innerWidth - 180),
      top: Math.max(36, Math.min(bounds.top + bounds.height / 2, window.innerHeight - 36)),
    });
  }

  function hideTooltip() {
    setTooltip(null);
  }

  return (
    <>
      <Link
        ref={linkRef}
        href={href}
        onClick={onNavigate}
        onMouseEnter={showTooltip}
        onMouseLeave={hideTooltip}
        onFocus={showTooltip}
        onBlur={hideTooltip}
        aria-label={badge > 0 ? `${label}, ${badge} unread` : label}
        aria-current={active ? 'page' : undefined}
        aria-describedby={collapsed && tooltip ? tooltipId : undefined}
        className={`group relative flex items-center rounded-xl text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-surface ${
          collapsed ? 'mx-auto h-11 w-11 justify-center' : 'min-h-11 gap-3 px-3'
        } ${
          active
            ? collapsed
              ? 'bg-gold/15 text-gold'
              : 'bg-gold/10 text-gold ring-1 ring-inset ring-gold/20'
            : 'text-gray-400 hover:bg-surface-raised hover:text-white'
        }`}
      >
        {collapsed ? (
          <>
            {/* Active marker: a short gold bar on the rail, not a box inside a box. */}
            {active && <span aria-hidden="true" className="absolute -left-[13px] top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-gold" />}
            <Icon size={19} strokeWidth={active ? 2 : 1.8} className={active ? 'text-gold' : 'text-gray-500 transition-colors group-hover:text-white'} />
            {badge > 0 && <span aria-hidden="true" className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-bold text-black">{badgeText}</span>}
          </>
        ) : (
          <>
            <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors ${
              active ? 'bg-gold/15 text-gold' : 'bg-surface-raised/70 text-gray-500 group-hover:text-white'
            }`}>
              <Icon size={17} strokeWidth={1.8} />
            </span>
            <span className="min-w-0 flex-1 truncate">{label}</span>
            {badge > 0 && <span aria-hidden="true" className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-gold px-1.5 text-[11px] font-bold text-black">{badgeText}</span>}
            {active && badge === 0 && <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />}
          </>
        )}
      </Link>
      {collapsed && tooltip && typeof document !== 'undefined' && createPortal(
        <span
          id={tooltipId}
          role="tooltip"
          className="pointer-events-none fixed z-[100] -translate-y-1/2 rounded-lg border border-border bg-surface-raised px-3 py-2 text-xs font-semibold text-white shadow-xl shadow-black/40"
          style={{ left: tooltip.left, top: tooltip.top }}
        >
          <span className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-gold align-middle" />
          {label}
        </span>,
        document.body,
      )}
    </>
  );
}
