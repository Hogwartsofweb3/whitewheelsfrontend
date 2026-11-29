'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown, Search } from 'lucide-react';
import type { StateOption } from '@/lib/api/pricing';

interface StateSelectProps {
  value: string;
  options: StateOption[];
  onChange: (value: string) => void;
  placeholder: string;
  ariaLabel: string;
  disabled?: boolean;
  clearLabel?: string;
}

export function StateSelect({
  value,
  options,
  onChange,
  placeholder,
  ariaLabel,
  disabled = false,
  clearLabel,
}: StateSelectProps) {
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const selected = options.find((option) => option.slug === value);
  const filtered = options.filter((option) => option.name.toLowerCase().includes(search.trim().toLowerCase()));

  useEffect(() => {
    if (!isOpen) return;
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) {
        setIsOpen(false);
        setSearch('');
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [isOpen]);

  function close() {
    setIsOpen(false);
    setSearch('');
  }

  function choose(nextValue: string) {
    onChange(nextValue);
    close();
  }

  function open() {
    if (disabled) return;
    setIsOpen(true);
  }

  function handleOptionKeyDown(event: React.KeyboardEvent<HTMLButtonElement>, index: number) {
    const optionCount = filtered.length + (clearLabel ? 1 : 0);
    if (event.key === 'ArrowDown' && index < optionCount - 1) {
      event.preventDefault();
      optionRefs.current[index + 1]?.focus();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (index > 0) optionRefs.current[index - 1]?.focus();
      else searchRef.current?.focus();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      close();
      triggerRef.current?.focus();
    }
  }

  return (
    <div ref={rootRef} className="relative min-w-0">
      <button
        ref={triggerRef}
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={id}
        disabled={disabled}
        onClick={() => (isOpen ? close() : open())}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            open();
            searchRef.current?.focus();
          }
        }}
        className="flex h-[46px] w-full items-center justify-between gap-3 rounded-lg border border-border bg-surface px-3 text-left text-sm text-white transition-colors hover:border-gold/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold disabled:cursor-not-allowed disabled:opacity-50"
      >
        <span className={`min-w-0 flex-1 truncate ${selected ? 'text-white' : 'text-gray-400'}`}>
          {selected?.name ?? placeholder}
        </span>
        <ChevronDown
          size={17}
          aria-hidden="true"
          className={`shrink-0 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {isOpen && (
        <div className="absolute left-0 top-full z-40 mt-2 w-full min-w-56 overflow-hidden rounded-xl border border-border bg-surface shadow-xl shadow-black/40">
          <div className="relative border-b border-border p-2">
            <Search size={15} aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
            <input
              ref={searchRef}
              autoFocus
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'ArrowDown') {
                  event.preventDefault();
                  optionRefs.current[0]?.focus();
                }
                if (event.key === 'Escape') {
                  event.preventDefault();
                  close();
                  triggerRef.current?.focus();
                }
              }}
              aria-label={`Search ${ariaLabel.toLowerCase()}`}
              placeholder="Search states"
              className="h-9 w-full rounded-lg border border-border bg-surface-raised pl-8 pr-3 text-sm text-white placeholder:text-gray-500 focus:border-gold/50 focus:outline-none focus:ring-1 focus:ring-gold/40"
            />
          </div>
          <div id={id} role="listbox" aria-label={ariaLabel} className="max-h-56 overflow-y-auto p-1.5">
            {clearLabel && (
              <button
                ref={(element) => { optionRefs.current[0] = element; }}
                type="button"
                role="option"
                aria-selected={!value}
                onClick={() => choose('')}
                onKeyDown={(event) => handleOptionKeyDown(event, 0)}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                  !value ? 'bg-gold/10 text-gold' : 'text-gray-300 hover:bg-surface-raised hover:text-white'
                }`}
              >
                {clearLabel}
                {!value && <Check size={15} aria-hidden="true" />}
              </button>
            )}
            {filtered.map((option, index) => {
              const optionIndex = index + (clearLabel ? 1 : 0);
              const active = option.slug === value;
              return (
                <button
                  key={option.slug}
                  ref={(element) => { optionRefs.current[optionIndex] = element; }}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => choose(option.slug)}
                  onKeyDown={(event) => handleOptionKeyDown(event, optionIndex)}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                    active ? 'bg-gold/10 text-gold' : 'text-gray-300 hover:bg-surface-raised hover:text-white'
                  }`}
                >
                  {option.name}
                  {active && <Check size={15} aria-hidden="true" />}
                </button>
              );
            })}
            {!filtered.length && <p className="px-3 py-4 text-center text-xs text-gray-500">No matching states.</p>}
          </div>
        </div>
      )}
    </div>
  );
}
