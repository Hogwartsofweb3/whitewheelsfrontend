'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * In-Vehicle Cockpit Hero Stage.
 * Plays a true looping POV driving video (/videos/hero-drive.mp4) when present,
 * using the photorealistic Toyota cockpit (/images/hero-cockpit.jpg) as the
 * instant first-paint poster & seamless fallback with subtle pointer parallax.
 */
export function CabinHeroStage() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [videoReady, setVideoReady] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;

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
      targetX = (e.clientX / window.innerWidth - 0.5) * -16;
      targetY = (e.clientY / window.innerHeight - 0.5) * -10;
    };

    const tick = () => {
      currX += (targetX - currX) * 0.06;
      currY += (targetY - currY) * 0.06;
      wrap.style.transform = `translate3d(${currX.toFixed(2)}px, ${currY.toFixed(2)}px, 0) scale(1.05)`;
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
      <div
        ref={wrapRef}
        className="relative h-full w-full scale-[1.05] will-change-transform"
      >
        {/* Instant first-paint cockpit photograph */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/hero-cockpit.jpg"
          alt=""
          fetchPriority="high"
          decoding="async"
          className={`h-full w-full object-cover object-center transition-opacity duration-500 ${
            videoReady ? 'opacity-0' : 'opacity-100'
          }`}
        />

        {/* True looping POV driving video — activates automatically when public/videos/hero-drive.mp4 exists */}
        {!videoFailed && (
          <video
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            poster="/images/hero-cockpit.jpg"
            onCanPlay={() => setVideoReady(true)}
            onError={() => setVideoFailed(true)}
            className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-500 ${
              videoReady ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <source src="/videos/hero-drive.mp4" type="video/mp4" />
          </video>
        )}
      </div>

      {/* Subtle top scrim for crisp navigation legibility */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-[#0B1220]/75 via-[#0B1220]/30 to-transparent" />
      {/* Subtle lower-left horizon scrim for guaranteed WCAG AA headline contrast */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1220] via-[#0B1220]/45 to-transparent" />
    </div>
  );
}
