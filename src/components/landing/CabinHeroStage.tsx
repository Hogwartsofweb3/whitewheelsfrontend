'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * Interactive In-Vehicle Cockpit Hero Stage.
 * Plays the real looping POV driving video (/videos/hero-drive.mp4) with
 * /images/hero-cockpit.jpg as instant poster.
 *
 * Interactive steering feel:
 * - Subtle pointer parallax when hovering
 * - Click/touch & drag left/right to gently steer/shift lanes with smooth
 *   3D yaw, banking roll, and spring-back automotive suspension damping.
 */
export function CabinHeroStage() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [videoReady, setVideoReady] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const dragState = useRef({
    active: false,
    startX: 0,
    startY: 0,
    steerX: 0, // -1 .. +1 lane shift impulse
    steerY: 0,
  });

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion) return;

    let rafId = 0;
    let hoverX = 0;
    let hoverY = 0;
    let currX = 0;
    let currY = 0;
    let currRoll = 0;
    let currYaw = 0;

    const onPointerMove = (e: PointerEvent) => {
      if (dragState.current.active) {
        const dx = (e.clientX - dragState.current.startX) / (window.innerWidth * 0.25);
        const dy = (e.clientY - dragState.current.startY) / (window.innerHeight * 0.25);
        dragState.current.steerX = Math.max(-1, Math.min(1, dx));
        dragState.current.steerY = Math.max(-1, Math.min(1, dy));
        return;
      }
      hoverX = (e.clientX / window.innerWidth - 0.5) * -14;
      hoverY = (e.clientY / window.innerHeight - 0.5) * -8;
    };

    const onPointerUp = () => {
      if (dragState.current.active) {
        dragState.current.active = false;
        dragState.current.steerX = 0;
        dragState.current.steerY = 0;
        setIsDragging(false);
      }
    };

    const tick = () => {
      const targetX = dragState.current.active
        ? dragState.current.steerX * 42
        : hoverX;
      const targetY = dragState.current.active
        ? dragState.current.steerY * 14
        : hoverY;
      // Subtle cabin banking roll + 3D yaw when steering left/right
      const targetRoll = dragState.current.active ? dragState.current.steerX * 1.9 : 0;
      const targetYaw = dragState.current.active ? dragState.current.steerX * -4.5 : 0;

      const damping = dragState.current.active ? 0.14 : 0.065;
      currX += (targetX - currX) * damping;
      currY += (targetY - currY) * damping;
      currRoll += (targetRoll - currRoll) * damping;
      currYaw += (targetYaw - currYaw) * damping;

      wrap.style.transform = `perspective(1200px) translate3d(${currX.toFixed(2)}px, ${currY.toFixed(2)}px, 0) rotateY(${currYaw.toFixed(2)}deg) rotateZ(${currRoll.toFixed(2)}deg) scale(1.09)`;
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Do not hijack clicks on links/buttons inside the hero
    const target = e.target as HTMLElement;
    if (target.closest('a, button')) return;
    dragState.current.active = true;
    dragState.current.startX = e.clientX;
    dragState.current.startY = e.clientY;
    setIsDragging(true);
  };

  return (
    <div
      onPointerDown={handlePointerDown}
      className={`absolute inset-0 overflow-hidden bg-[#0B1220] select-none ${
        isDragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
      aria-hidden="true"
    >
      <div
        ref={wrapRef}
        className="relative h-full w-full scale-[1.09] will-change-transform"
      >
        {/* Instant first-paint cockpit photograph */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/hero-cockpit.jpg"
          alt=""
          fetchPriority="high"
          decoding="async"
          draggable={false}
          className={`h-full w-full object-cover object-center transition-opacity duration-500 ${
            videoReady ? 'opacity-0' : 'opacity-100'
          }`}
        />

        {/* True looping POV driving video */}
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
