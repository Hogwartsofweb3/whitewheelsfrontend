import { cn } from '@/lib/utils';

interface BrandLogoProps {
  size?: number;
  className?: string;
  /** Animate the chevrons in a bottom-to-top cascade (used by BrandLoader). */
  animated?: boolean;
  /** Draw the chevrons in currentColor instead of gold, e.g. on a gold button. */
  mono?: boolean;
}

/**
 * The White Wheels mark: two leaning bars (currentColor, so they follow the
 * theme) framing three gold chevrons.
 */
export function BrandLogo({ size = 32, className, animated = false, mono = false }: BrandLogoProps) {
  const chevronFill = mono ? 'currentColor' : '#FFAA00';
  const chevronClass = animated ? 'ww-chevron' : undefined;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn(animated && 'ww-logo-animated', className)}
      aria-hidden="true"
    >
      <rect x="8" y="25" width="18" height="58" rx="3" fill="currentColor" transform="rotate(-8 8 25)" />
      <rect x="74" y="25" width="18" height="58" rx="3" fill="currentColor" transform="rotate(8 74 25)" />
      {/* Order matters for the cascade: bottom chevron lights first. */}
      <path className={chevronClass} d="M34 56 L50 46 L66 56 L62 64 L50 56 L38 64 Z" fill={chevronFill} />
      <path className={chevronClass} d="M28 38 L50 28 L72 38 L66 46 L50 38 L34 46 Z" fill={chevronFill} />
      <path className={chevronClass} d="M28 20 L50 10 L72 20 L66 28 L50 20 L34 28 Z" fill={chevronFill} />
    </svg>
  );
}
