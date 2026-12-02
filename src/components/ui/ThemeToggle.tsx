'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Moon, Sun } from 'lucide-react';

export type Theme = 'light' | 'dark';
export const THEME_STORAGE_KEY = 'ww-theme';

/**
 * Runs in <head> before first paint (see layout.tsx) so the page never flashes
 * the wrong theme. Saved choice wins; otherwise follow the device setting.
 */
export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('${THEME_STORAGE_KEY}');if(t!=='light'&&t!=='dark'){t=window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';}var r=document.documentElement;r.classList.remove('light','dark');r.classList.add(t);}catch(e){document.documentElement.classList.add('dark');}})();`;

const currentTheme = (): Theme =>
  document.documentElement.classList.contains('light') ? 'light' : 'dark';

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.classList.remove('light', 'dark');
  root.classList.add(theme);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    /* private mode: theme still applies for this visit */
  }
}

type ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => void) => { ready: Promise<void>; finished: Promise<void> };
};

/**
 * Animated theme switch (View Transitions API), both anchored on the button:
 *  - to light: the light bursts out of the button and pushes the dark away
 *    (the new, light page is revealed by a growing circle);
 *  - to dark: the light is absorbed back into the button
 *    (the old, light page shrinks to nothing over the new, dark page).
 * Falls back to a short colour fade, or an instant switch with reduced motion.
 */
export function ThemeToggle({ className = '' }: { className?: string }) {
  const [theme, setTheme] = useState<Theme>('dark');

  useEffect(() => setTheme(currentTheme()), []);

  const toggle = (event: React.MouseEvent<HTMLButtonElement>) => {
    const next: Theme = currentTheme() === 'dark' ? 'light' : 'dark';
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const doc = document as ViewTransitionDocument;
    const update = () => {
      applyTheme(next);
      setTheme(next);
    };

    if (reduceMotion) {
      update();
      return;
    }

    if (!doc.startViewTransition) {
      const root = document.documentElement;
      root.classList.add('theme-fade');
      update();
      window.setTimeout(() => root.classList.remove('theme-fade'), 400);
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

    const root = document.documentElement;
    const toDark = next === 'dark';
    // CSS uses this to stack the OLD (light) snapshot on top while it is absorbed.
    root.dataset.themeTransition = toDark ? 'to-dark' : 'to-light';
    // The button's centre, so CSS can start the light page as a dot from the very
    // first frame. Without it the full light page flashes before the JS animation
    // starts (the "blank" screen when switching to light).
    root.style.setProperty('--vt-x', `${x}px`);
    root.style.setProperty('--vt-y', `${y}px`);
    const full = `circle(${radius}px at ${x}px ${y}px)`;
    const point = `circle(0px at ${x}px ${y}px)`;

    const transition = doc.startViewTransition(update);
    transition.ready.then(() => {
      root.animate(
        { clipPath: toDark ? [full, point] : [point, full] },
        {
          duration: toDark ? 650 : 600,
          // Absorb: starts fast and eases into the button. Push: eases out to the edges.
          easing: toDark ? 'cubic-bezier(0.55, 0, 0.75, 0.3)' : 'cubic-bezier(0.25, 0.7, 0.3, 1)',
          fill: 'forwards',
          pseudoElement: toDark ? '::view-transition-old(root)' : '::view-transition-new(root)',
        },
      );
    });
    transition.finished.finally(() => {
      delete root.dataset.themeTransition;
      root.style.removeProperty('--vt-x');
      root.style.removeProperty('--vt-y');
    });
  };

  const label = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className={`relative inline-flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-border
                  bg-surface text-gold transition-colors hover:border-gold/50 ${className}`}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={theme}
          initial={{ y: 14, rotate: -90, opacity: 0 }}
          animate={{ y: 0, rotate: 0, opacity: 1 }}
          exit={{ y: -14, rotate: 90, opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="flex"
        >
          {theme === 'dark' ? <Moon size={16} /> : <Sun size={16} />}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}
