'use client';

import { useId } from 'react';

/**
 * Flat-gradient vehicle scenes (skyline, sun, clouds, trees, road) in the brand
 * palette. Scene colours come from CSS variables (`--scene-*` in globals.css),
 * so the sky is a warm gold dusk in light mode and a night skyline in dark mode.
 * Hover motion (spinning wheels, streaming road, parallax, body bob, speed
 * lines) is pure CSS keyed off the card's `group` class; see globals.css.
 */

export type SceneKind = 'sedan' | 'van' | 'coach' | 'courier';

const v = (name: string, alpha?: string) => `rgb(var(--scene-${name})${alpha ? ` / ${alpha}` : ''})`;

const GROUND_Y = 126; // wheels touch the road here

/* ─── Shared parts ─────────────────────────────────────────────── */

function Wheel({ cx }: { cx: number }) {
  return (
    <g>
      {/* arch */}
      <circle cx={cx} cy={GROUND_Y - 10} r="12.5" fill="#0D0D0D" />
      {/* tyre + rim; the spokes make the spin visible */}
      <g className="scene-wheel">
        <circle cx={cx} cy={GROUND_Y - 10} r="10" fill="#222222" />
        <circle cx={cx} cy={GROUND_Y - 10} r="5.8" fill="#D9D9D9" />
        <path
          d={`M${cx - 5.2} ${GROUND_Y - 10} H${cx + 5.2} M${cx} ${GROUND_Y - 15.2} V${GROUND_Y - 4.8}`}
          stroke="#8A8A8A"
          strokeWidth="1.4"
        />
        <circle cx={cx} cy={GROUND_Y - 10} r="1.8" fill="#FFAA00" />
      </g>
    </g>
  );
}

/** Glass with two diagonal reflection streaks, clipped to the window shape. */
function Glass({ id, d, streaks }: { id: string; d: string; streaks: [number, number][] }) {
  const clip = `${id}-clip-${streaks.map((s) => s.join('-')).join('_')}`;
  return (
    <g>
      <clipPath id={clip}>
        <path d={d} />
      </clipPath>
      <path d={d} fill={`url(#${id}-glass)`} />
      <g clipPath={`url(#${clip})`} fill="#FFFFFF">
        {streaks.map(([x, w]) => (
          <path key={x} d={`M${x} 40 h${w} l-34 70 h-${w} Z`} opacity="0.13" />
        ))}
      </g>
    </g>
  );
}

function Chevrons({ x, y, color = '#FFAA00', scale = 1 }: { x: number; y: number; color?: string; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} fill={color}>
      <path d="M0 6 L8 0 L16 6 L14 8.5 L8 3.5 L2 8.5 Z" />
      <path d="M0 13 L8 7 L16 13 L14 15.5 L8 10.5 L2 15.5 Z" />
    </g>
  );
}

function Backdrop({ id }: { id: string }) {
  return (
    <g>
      <rect width="320" height="150" fill={`url(#${id}-sky)`} />
      {/* sun / moon */}
      <circle cx="258" cy="40" r="15" fill="#FFAA00" style={{ opacity: 'var(--scene-sun-a)' }} />
      {/* clouds */}
      <g fill={v('cloud', 'var(--scene-cloud-a)')}>
        <path d="M206 50 q6 -14 20 -8 q8 -10 18 0 q10 0 12 8 Z" />
        <path d="M40 40 q5 -11 16 -6 q7 -8 15 0 q8 0 9 6 Z" />
      </g>
      {/* far skyline (slow parallax) */}
      <g className="scene-city-far" fill={v('city-far')}>
        <rect x="10" y="64" width="26" height="62" />
        <rect x="40" y="52" width="18" height="74" />
        <rect x="150" y="58" width="22" height="68" />
        <rect x="214" y="62" width="30" height="64" />
        <rect x="282" y="56" width="22" height="70" />
      </g>
      {/* near skyline (faster parallax) */}
      <g className="scene-city" fill={v('city')}>
        <rect x="60" y="74" width="24" height="52" />
        <rect x="88" y="60" width="20" height="66" />
        <rect x="112" y="30" width="22" height="96" />
        <rect x="121" y="14" width="4" height="18" />
        <rect x="178" y="68" width="26" height="58" />
        <rect x="248" y="76" width="28" height="50" />
      </g>
      {/* trees */}
      <g fill={v('tree')}>
        <path d="M30 126 L38 102 L46 126 Z" />
        <path d="M40 126 L46 110 L52 126 Z" opacity="0.8" />
        <path d="M286 126 L294 100 L302 126 Z" />
      </g>
      {/* road */}
      <rect y={GROUND_Y} width="320" height={150 - GROUND_Y} fill={v('ground')} />
      <path className="scene-road-dash" d="M0 138 H320" stroke="#FFAA00" strokeWidth="2" opacity="0.55" />
    </g>
  );
}

function SpeedLines({ x, y }: { x: number; y: number }) {
  return (
    <g className="scene-speed" stroke="#FFAA00" strokeWidth="2.2" strokeLinecap="round">
      <path d={`M${x - 26} ${y} H${x - 6}`} />
      <path d={`M${x - 36} ${y + 9} H${x - 10}`} />
      <path d={`M${x - 22} ${y + 18} H${x - 6}`} />
    </g>
  );
}

/* ─── Vehicles (front faces right; wheels sit on GROUND_Y) ───────── */

function Coach({ id }: { id: string }) {
  const body = `url(#${id}-body)`;
  return (
    <g>
      <path d="M58 116 L58 68 Q58 60 66 60 L236 60 Q249 60 253 72 L258 100 Q260 108 260 116 Z" fill={body} />
      {/* white front cap */}
      <path d="M222 60 L236 60 Q249 60 253 72 L258 100 Q260 108 260 116 L222 116 Z" fill="#FFFFFF" />
      <Glass id={id} d="M62 64 H222 V86 H62 Z" streaks={[[110, 10], [128, 5], [190, 8]]} />
      <Glass id={id} d="M226 64 L238 64 Q246 65 249 74 L253 94 L226 94 Z" streaks={[[250, 6]]} />
      <path d="M100 64 V86 M140 64 V86 M180 64 V86" stroke="#000000" strokeOpacity="0.35" strokeWidth="1.2" />
      {/* rear grille */}
      <path d="M64 94 H84 M64 98 H84 M64 102 H84" stroke="#9C9C9C" strokeWidth="1.2" />
      {/* gold accents */}
      <rect x="58" y="104" width="164" height="2.2" fill="#FFAA00" />
      <rect x="228" y="56" width="18" height="3.5" rx="1.5" fill="#FFAA00" />
      <Chevrons x={150} y={90} scale={0.7} />
      <rect x="248" y="102" width="10" height="4" rx="2" fill="#FFAA00" />
      <rect x="58" y="96" width="3" height="9" rx="1" fill="#E5332A" />
      <rect x="222" y="110" width="38" height="4" rx="1.5" fill="#CFCFCF" />
      <path d="M256 70 q7 0 7 7 v6" stroke="#2A2A2A" strokeWidth="2" fill="none" />
      <Wheel cx={92} />
      <Wheel cx={118} />
      <Wheel cx={232} />
    </g>
  );
}

function Van({ id }: { id: string }) {
  return (
    <g>
      <path d="M74 116 L74 66 Q74 58 82 58 L204 58 Q214 58 220 66 L240 90 Q250 94 252 104 L252 116 Z" fill={`url(#${id}-body)`} />
      <path d="M206 58 Q214 58 220 66 L240 90 Q250 94 252 104 L252 116 L206 116 Z" fill="#FFFFFF" />
      <Glass id={id} d="M78 62 H202 V84 H78 Z" streaks={[[118, 9], [134, 4], [176, 7]]} />
      <Glass id={id} d="M208 63 Q214 63 218 68 L234 88 L208 88 Z" streaks={[[226, 6]]} />
      <path d="M110 62 V84 M146 62 V84" stroke="#000000" strokeOpacity="0.35" strokeWidth="1.2" />
      <path d="M150 88 V112" stroke="#A8A8A8" strokeWidth="1" />
      <rect x="140" y="92" width="7" height="2" rx="1" fill="#8A8A8A" />
      <rect x="74" y="100" width="178" height="2.2" fill="#FFAA00" />
      <Chevrons x={96} y={88} scale={0.7} />
      <rect x="242" y="98" width="10" height="4" rx="2" fill="#FFAA00" />
      <rect x="74" y="90" width="3" height="9" rx="1" fill="#E5332A" />
      <rect x="206" y="110" width="46" height="4" rx="1.5" fill="#CFCFCF" />
      <path d="M232 76 q6 0 6 6" stroke="#2A2A2A" strokeWidth="2" fill="none" />
      <Wheel cx={106} />
      <Wheel cx={222} />
    </g>
  );
}

function Sedan({ id }: { id: string }) {
  return (
    <g>
      <path
        d="M66 108 Q66 98 76 96 L110 91 Q128 74 152 72 L184 72 Q204 73 219 89 L242 93 Q254 95 254 106 L254 114 Q254 116 251 116 L69 116 Q66 116 66 113 Z"
        fill={`url(#${id}-body)`}
      />
      <Glass id={id} d="M118 91 Q134 78 154 77 L164 77 L164 91 Z" streaks={[[136, 8]]} />
      <Glass id={id} d="M170 77 L182 77 Q198 78 210 91 L170 91 Z" streaks={[[196, 6]]} />
      <path d="M167 93 V114 M126 94 V112" stroke="#BDBDBD" strokeWidth="1" />
      <rect x="156" y="98" width="7" height="2" rx="1" fill="#8A8A8A" />
      <path d="M114 88 l7 0 l0 4 l-6 0 Z" fill="#1A1A1A" />
      <rect x="68" y="103" width="186" height="2" fill="#FFAA00" />
      <Chevrons x={184} y={95} scale={0.6} />
      <rect x="244" y="97" width="10" height="4" rx="2" fill="#FFAA00" />
      <rect x="66" y="98" width="4" height="5" rx="1.5" fill="#E5332A" />
      <Wheel cx={104} />
      <Wheel cx={218} />
    </g>
  );
}

function CourierVan({ id }: { id: string }) {
  return (
    <g>
      {/* cargo box */}
      <path d="M78 116 L78 60 Q78 55 83 55 L180 55 Q185 55 185 60 L185 116 Z" fill={`url(#${id}-body)`} />
      <path d="M78 60 Q78 55 83 55 L180 55 Q185 55 185 60 L185 64 L78 64 Z" fill="#FFFFFF" />
      {/* branding: logo chevrons + gold band */}
      <Chevrons x={98} y={72} scale={1.1} color="#FFAA00" />
      <rect x="124" y="76" width="44" height="5" rx="2.5" fill="#FFAA00" />
      <rect x="124" y="85" width="30" height="3.5" rx="1.75" fill="#C9C9C9" />
      {/* cab */}
      <path d="M185 116 L185 70 Q185 66 189 66 L210 66 Q218 66 224 74 L238 94 Q246 98 246 106 L246 116 Z" fill="#FFFFFF" />
      <Glass id={id} d="M191 71 L210 71 Q216 71 220 77 L231 92 L191 92 Z" streaks={[[208, 7]]} />
      <path d="M185 60 V116" stroke="#BDBDBD" strokeWidth="1" />
      <rect x="78" y="102" width="168" height="2.2" fill="#FFAA00" />
      <rect x="236" y="100" width="10" height="4" rx="2" fill="#FFAA00" />
      <rect x="78" y="92" width="3" height="9" rx="1" fill="#E5332A" />
      <rect x="196" y="110" width="50" height="4" rx="1.5" fill="#CFCFCF" />
      <path d="M232 80 q6 0 6 6" stroke="#2A2A2A" strokeWidth="2" fill="none" />
      <Wheel cx={108} />
      <Wheel cx={218} />
    </g>
  );
}

/* ─── Scene ─────────────────────────────────────────────────────── */

const LEFT_EDGE: Record<SceneKind, number> = { coach: 58, van: 74, sedan: 66, courier: 78 };

export function VehicleScene({ kind, className = '' }: { kind: SceneKind; className?: string }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 320 150" preserveAspectRatio="xMidYMid slice" className={`h-full w-full ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: v('sky-top') }} />
          <stop offset="1" style={{ stopColor: v('sky-bottom') }} />
        </linearGradient>
        {/* metallic body like the reference: bright top, cooler bottom */}
        <linearGradient id={`${id}-body`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.55" stopColor="#E6E6E6" />
          <stop offset="1" stopColor="#B4B4B4" />
        </linearGradient>
        <linearGradient id={`${id}-glass`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2B2B2B" />
          <stop offset="1" stopColor="#070707" />
        </linearGradient>
      </defs>
      <Backdrop id={id} />
      <ellipse cx="160" cy={GROUND_Y + 1} rx="104" ry="3.5" fill="#000000" opacity="0.35" />
      <SpeedLines x={LEFT_EDGE[kind]} y={84} />
      <g className="scene-body">
        {kind === 'coach' && <Coach id={id} />}
        {kind === 'van' && <Van id={id} />}
        {kind === 'sedan' && <Sedan id={id} />}
        {kind === 'courier' && <CourierVan id={id} />}
      </g>
    </svg>
  );
}
