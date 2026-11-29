import { cn } from '@/lib/utils';
import { BrandLogo } from './BrandLogo';

interface BrandLoaderProps {
  /** Visible caption under the mark. Also used as the screen-reader label. */
  label?: string;
  /** Logo size in px. */
  size?: number;
  className?: string;
}

/** Branded loader: animated White Wheels mark, glow halo and a sweeping track. */
export function BrandLoader({ label, size = 56, className }: BrandLoaderProps) {
  return (
    <div role="status" aria-live="polite" className={cn('flex flex-col items-center gap-5', className)}>
      <div className="relative flex items-center justify-center" style={{ width: size * 1.8, height: size * 1.8 }}>
        <span className="ww-halo absolute inset-0 rounded-full" aria-hidden="true" />
        <BrandLogo size={size} animated className="relative text-white" />
      </div>
      <span className="ww-track" aria-hidden="true" />
      {label ? (
        <p className="text-sm tracking-wide text-gray-400">{label}</p>
      ) : (
        <span className="sr-only">Loading…</span>
      )}
    </div>
  );
}

/** Full-screen version for route guards and auth redirects. */
export function FullPageLoader({ label }: { label?: string }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-surface-dark">
      <BrandLoader label={label} />
    </div>
  );
}

/** Small inline mark for buttons; inherits the button's text colour. */
export function InlineLoader({ size = 18, className }: { size?: number; className?: string }) {
  return <BrandLogo size={size} animated mono className={cn('shrink-0', className)} />;
}
