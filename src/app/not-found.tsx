import Link from 'next/link';
import { ArrowLeft, Car } from 'lucide-react';
import { ROUTES } from '@/lib/constants';
import { ThemeToggle } from '@/components/ui/ThemeToggle';

export const metadata = { title: 'Page not found · White Wheels' };

/** The "0" in 404: a White Wheels tyre that keeps rolling. */
function Wheel() {
  return (
    <svg viewBox="0 0 100 100" className="ww-roll h-[0.82em] w-[0.82em]" aria-hidden="true">
      <circle cx="50" cy="50" r="48" fill="#1A1A1A" />
      <circle cx="50" cy="50" r="40" fill="#2B2B2B" />
      <circle cx="50" cy="50" r="27" fill="#E6E6E6" />
      {[0, 60, 120].map((deg) => (
        <rect key={deg} x="47" y="25" width="6" height="50" rx="3" fill="#9A9A9A" transform={`rotate(${deg} 50 50)`} />
      ))}
      <circle cx="50" cy="50" r="9" fill="#FFAA00" />
      {/* tread marks */}
      {Array.from({ length: 12 }, (_, i) => (
        <rect key={i} x="48" y="3" width="4" height="7" rx="1" fill="#3A3A3A" transform={`rotate(${i * 30} 50 50)`} />
      ))}
    </svg>
  );
}

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden bg-surface-dark">
      {/* Top bar */}
      <header className="relative z-10 flex items-center justify-between px-6 py-5">
        <Link href={ROUTES.HOME} aria-label="White Wheels home" className="flex items-center gap-2.5">
          <svg width="30" height="30" viewBox="0 0 100 100" fill="none" aria-hidden="true">
            <rect x="8" y="25" width="18" height="58" rx="3" fill="currentColor" transform="rotate(-8 8 25)" />
            <rect x="74" y="25" width="18" height="58" rx="3" fill="currentColor" transform="rotate(8 74 25)" />
            <path d="M28 20 L50 10 L72 20 L66 28 L50 20 L34 28 Z" fill="#FFAA00" />
            <path d="M28 38 L50 28 L72 38 L66 46 L50 38 L34 46 Z" fill="#FFAA00" />
            <path d="M34 56 L50 46 L66 56 L62 64 L50 56 L38 64 Z" fill="#FFAA00" />
          </svg>
          <span className="text-lg font-bold tracking-tight text-white">White Wheels</span>
        </Link>
        <ThemeToggle />
      </header>

      {/* Glow */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: 'radial-gradient(ellipse 55% 45% at 50% 45%, rgba(255,170,0,0.10) 0%, transparent 70%)' }}
      />

      <section className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 pb-40 text-center">
        <span className="mb-5 rounded-md border border-border bg-surface px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-gold">
          Error 404 · Route not found
        </span>

        <h1
          className="flex items-center gap-[0.04em] font-black leading-none tracking-tight text-white"
          style={{ fontSize: 'clamp(5.5rem, 22vw, 13rem)' }}
          aria-label="404"
        >
          <span>4</span>
          <Wheel />
          <span>4</span>
        </h1>

        <h2 className="mt-6 text-2xl font-bold text-white md:text-3xl">Looks like you took a wrong turn</h2>
        <p className="mt-3 max-w-md text-gray-400">
          The page you&apos;re looking for has moved, never existed, or is out on a trip. Let&apos;s get you back on the road.
        </p>

        <div className="mt-8 flex w-full max-w-xs flex-col gap-3 sm:max-w-none sm:flex-row sm:justify-center">
          <Link
            href={ROUTES.HOME}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gold px-6 py-3 font-bold text-black transition-colors hover:bg-yellow-400 glow-gold"
          >
            <ArrowLeft size={18} /> Back to home
          </Link>
          <Link
            href={ROUTES.NEW_BOOKING}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gold/50 px-6 py-3 font-semibold text-gold transition-colors hover:bg-gold/10"
          >
            <Car size={18} /> Book a ride
          </Link>
        </div>
      </section>

      {/* The road */}
      <div className="absolute inset-x-0 bottom-0 h-28 bg-[#141414]">
        <div className="absolute inset-x-0 top-0 h-px bg-white/10" />
        <svg className="absolute inset-x-0 top-1/2 h-1 w-full -translate-y-1/2" preserveAspectRatio="none" aria-hidden="true">
          <line className="ww-road" x1="0" y1="2" x2="100%" y2="2" stroke="#FFAA00" strokeWidth="4" opacity="0.7" />
        </svg>
      </div>
    </main>
  );
}
