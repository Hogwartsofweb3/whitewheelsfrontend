'use client';

import { useEffect, useRef } from 'react';

/**
 * Lightweight, zero-lag photorealistic in-vehicle cockpit hero backdrop.
 * Uses GPU-accelerated pointer parallax on the real luxury Toyota cockpit
 * photograph for instant first paint and smooth 60fps across desktop & mobile.
 */
export function CabinHeroStage() {
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion) return;

    let rafId = 0;
    let targetX = 0;
    let targetY = 0;
    let currX = 0;
    let currY = 0;

    const onPointerMove = (e: PointerEvent) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * -22;
      targetY = (e.clientY / window.innerHeight - 0.5) * -12;
    };

    const tick = () => {
      currX += (targetX - currX) * 0.06;
      currY += (targetY - currY) * 0.06;
      if (imgRef.current) {
        imgRef.current.style.transform = `translate3d(${currX.toFixed(2)}px, ${currY.toFixed(2)}px, 0) scale(1.06)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#0B1220]" aria-hidden="true">
      <img
        ref={imgRef}
        src="/images/hero-cockpit.jpg"
        alt=""
        fetchPriority="high"
        decoding="async"
        className="h-full w-full scale-[1.06] object-cover object-center will-change-transform"
      />
      {/* Subtle top scrim for crisp navigation legibility */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-[#0B1220]/75 via-[#0B1220]/30 to-transparent" />
      {/* Subtle lower-left horizon scrim for guaranteed WCAG AA headline contrast */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1220] via-[#0B1220]/45 to-transparent" />
    </div>
  );
}
