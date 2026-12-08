'use client';

import { useEffect, useRef } from 'react';

interface OncomingCar {
  t: number; // 0 (horizon) -> 1 (past left A-pillar)
  speed: number;
  laneOffset: number; // negative = left opposing lanes
  hue: 'warm' | 'cool';
}

interface PassingLamp {
  t: number;
  side: -1 | 1;
}

interface RoadsideLight {
  t: number;
  side: -1 | 1;
  elevation: number;
  color: string;
  size: number;
}

/**
 * Photorealistic In-Vehicle Cockpit Hero with a 60fps Canvas Motion Layer.
 * Animates oncoming vehicle headlights, streaming perspective lane markings,
 * passing overhead golden streetlamps, and roadside building lights strictly
 * inside the windshield glass opening — turning the cockpit photo into a
 * smooth, zero-lag looping night-drive video.
 */
export function CabinHeroStage() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = wrap.clientWidth || window.innerWidth;
    let height = wrap.clientHeight || window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      if (!wrap || !canvas) return;
      width = wrap.clientWidth || window.innerWidth;
      height = wrap.clientHeight || window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(wrap);

    // Pointer parallax + subtle road suspension micro-sway
    let targetX = 0;
    let targetY = 0;
    let currX = 0;
    let currY = 0;

    const onPointerMove = (e: PointerEvent) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * -18;
      targetY = (e.clientY / window.innerHeight - 0.5) * -10;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    // Oncoming vehicles on left opposing carriageway
    const oncomingCars: OncomingCar[] = [
      { t: 0.05, speed: 0.24, laneOffset: -0.22, hue: 'warm' },
      { t: 0.34, speed: 0.27, laneOffset: -0.34, hue: 'cool' },
      { t: 0.62, speed: 0.23, laneOffset: -0.18, hue: 'warm' },
      { t: 0.85, speed: 0.26, laneOffset: -0.30, hue: 'cool' },
    ];

    // Overhead golden highway streetlamps passing on left & right
    const lamps: PassingLamp[] = [];
    for (let i = 0; i < 6; i++) {
      lamps.push({ t: i / 6, side: -1 });
      lamps.push({ t: (i + 0.5) / 6, side: 1 });
    }

    // Roadside houses / city building lights gliding past on both shoulders
    const roadsideLights: RoadsideLight[] = Array.from({ length: 24 }, (_, i) => ({
      t: Math.random(),
      side: i % 2 === 0 ? -1 : 1,
      elevation: 0.01 + Math.random() * 0.055,
      color: i % 3 === 0 ? '#FFE8B3' : i % 3 === 1 ? '#FAAC18' : '#E2E8F0',
      size: 1.5 + Math.random() * 2.4,
    }));

    // Streaming highway lane dashes
    const laneDashes = Array.from({ length: 8 }, (_, i) => i / 8);

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const render = (now: number) => {
      rafId = requestAnimationFrame(render);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;

      // Smooth pointer parallax + gentle road cruise micro-sway
      currX += (targetX - currX) * 0.06;
      currY += (targetY - currY) * 0.06;
      const roadSwayY = Math.sin(elapsed * 4.2) * 1.1 + Math.sin(elapsed * 1.7) * 0.7;
      wrap.style.transform = `translate3d(${currX.toFixed(2)}px, ${(currY + roadSwayY).toFixed(2)}px, 0) scale(1.06)`;

      ctx.clearRect(0, 0, width, height);

      // Vanishing point aligned with hero-cockpit.jpg highway horizon
      const vpX = width * 0.52;
      const vpY = height * 0.355;
      const dashBottomY = height * 0.495;

      // Clip strictly to the windshield glass opening (above dashboard cowl, inside A-pillars)
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(width * 0.03, height * 0.02);
      ctx.lineTo(width * 0.97, height * 0.02);
      ctx.lineTo(width * 0.90, dashBottomY);
      ctx.lineTo(width * 0.10, dashBottomY);
      ctx.closePath();
      ctx.clip();

      // 1. STREAMING HIGHWAY LANE DASHES (forward motion feel)
      for (let i = 0; i < laneDashes.length; i++) {
        laneDashes[i] = (laneDashes[i] + dt * 0.65) % 1;
        const p1 = Math.pow(laneDashes[i], 2.5);
        const p2 = Math.pow(Math.min(1, laneDashes[i] + 0.055), 2.5);

        const y1 = vpY + (dashBottomY - vpY) * p1;
        const y2 = vpY + (dashBottomY - vpY) * p2;
        const alpha = Math.sin(laneDashes[i] * Math.PI) * 0.52;

        // Center divider & right lane dashes
        const laneSpreads = [-0.04, 0.08, 0.21];
        for (const spread of laneSpreads) {
          const x1 = vpX + width * spread * p1;
          const x2 = vpX + width * spread * p2;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.strokeStyle =
            spread < 0
              ? `rgba(250, 172, 24, ${alpha})`
              : `rgba(248, 250, 252, ${alpha * 0.65})`;
          ctx.lineWidth = 1 + p1 * 3.2;
          ctx.lineCap = 'round';
          ctx.stroke();
        }
      }

      // 2. ROADSIDE BUILDINGS & HOUSE LIGHTS GLIDING PAST
      for (const light of roadsideLights) {
        light.t = (light.t + dt * 0.16) % 1;
        const p = Math.pow(light.t, 2.2);
        const x = vpX + light.side * width * (0.14 + 0.44 * p);
        const y = vpY - height * light.elevation * (0.5 + p * 0.9) + p * height * 0.06;
        const radius = light.size * (0.5 + p * 2.4);
        const alpha = Math.sin(light.t * Math.PI) * 0.65;

        const grad = ctx.createRadialGradient(x, y, 0, x, y, radius * 3.2);
        grad.addColorStop(0, light.color);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = alpha;
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, radius * 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // 3. PASSING OVERHEAD GOLDEN STREETLAMPS
      for (const lamp of lamps) {
        lamp.t = (lamp.t + dt * 0.28) % 1;
        const p = Math.pow(lamp.t, 2.3);
        const x = vpX + lamp.side * width * (0.04 + 0.52 * p);
        const y = vpY - height * (0.035 + 0.34 * p);
        const r = 4 + p * 26;
        const alpha = Math.sin(lamp.t * Math.PI) * 0.72;

        const glow = ctx.createRadialGradient(x, y, 0, x, y, r * 2.4);
        glow.addColorStop(0, `rgba(255, 242, 200, ${alpha})`);
        glow.addColorStop(0.35, `rgba(250, 172, 24, ${alpha * 0.55})`);
        glow.addColorStop(1, 'rgba(250, 172, 24, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(x, y, r * 2.4, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. LOOPING ONCOMING VEHICLES (HEADLIGHT PAIRS RUSHING PAST ON LEFT LANES)
      ctx.globalCompositeOperation = 'screen';
      for (const car of oncomingCars) {
        car.t = (car.t + dt * car.speed) % 1;
        const p = Math.pow(car.t, 2.6);
        const cx = vpX + width * car.laneOffset * (0.12 + p * 1.45);
        const cy = vpY + (dashBottomY - vpY) * (0.06 + p * 0.92);
        const wheelSpan = 5 + p * 44;
        const headRadius = 3 + p * 22;
        const alpha = Math.min(1, car.t * 3.5) * (1 - Math.pow(car.t, 6)) * 0.88;

        const coreColor =
          car.hue === 'warm'
            ? `rgba(255, 244, 214, ${alpha})`
            : `rgba(232, 244, 255, ${alpha})`;
        const flareColor =
          car.hue === 'warm'
            ? `rgba(250, 172, 24, ${alpha * 0.45})`
            : `rgba(148, 197, 255, ${alpha * 0.42})`;

        // Draw pair of headlights
        for (const side of [-0.5, 0.5]) {
          const hx = cx + side * wheelSpan;
          const grad = ctx.createRadialGradient(hx, cy, 0, hx, cy, headRadius * 2.2);
          grad.addColorStop(0, coreColor);
          grad.addColorStop(0.35, flareColor);
          grad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(hx, cy, headRadius * 2.2, 0, Math.PI * 2);
          ctx.fill();
        }

        // Subtle horizontal anamorphic headlight streak
        if (p > 0.15) {
          const streakGrad = ctx.createLinearGradient(
            cx - wheelSpan * 1.8,
            cy,
            cx + wheelSpan * 1.8,
            cy
          );
          streakGrad.addColorStop(0, 'rgba(0,0,0,0)');
          streakGrad.addColorStop(0.5, flareColor);
          streakGrad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = streakGrad;
          ctx.fillRect(cx - wheelSpan * 1.8, cy - 1.5, wheelSpan * 3.6, 3);
        }
      }

      // 5. SUBTLE OVERHEAD LAMP SWEEP REFLECTION ON WINDSHIELD GLASS
      const sweepPhase = (elapsed * 0.45) % 1;
      const sweepY = height * (0.04 + sweepPhase * 0.44);
      const sweepAlpha = Math.sin(sweepPhase * Math.PI) * 0.08;
      const sweepGrad = ctx.createLinearGradient(0, sweepY - 30, 0, sweepY + 30);
      sweepGrad.addColorStop(0, 'rgba(250, 172, 24, 0)');
      sweepGrad.addColorStop(0.5, `rgba(250, 172, 24, ${sweepAlpha})`);
      sweepGrad.addColorStop(1, 'rgba(250, 172, 24, 0)');
      ctx.fillStyle = sweepGrad;
      ctx.fillRect(0, sweepY - 30, width, 60);

      ctx.restore();
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#0B1220]" aria-hidden="true">
      <div
        ref={wrapRef}
        className="relative h-full w-full scale-[1.06] will-change-transform"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/hero-cockpit.jpg"
          alt=""
          fetchPriority="high"
          decoding="async"
          className="h-full w-full object-cover object-center"
        />
        <canvas
          ref={canvasRef}
          className="pointer-events-none absolute inset-0 h-full w-full"
        />
      </div>

      {/* Subtle top scrim for crisp navigation legibility */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-[#0B1220]/75 via-[#0B1220]/30 to-transparent" />
      {/* Subtle lower-left horizon scrim for guaranteed WCAG AA headline contrast */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1220] via-[#0B1220]/45 to-transparent" />
    </div>
  );
}
