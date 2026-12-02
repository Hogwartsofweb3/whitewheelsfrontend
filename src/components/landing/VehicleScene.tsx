'use client';

import { useId } from 'react';

/**
 * Cinematic side-view vehicle scenes for the fleet cards, styled after a
 * night-street concept render: smooth pearl-white bodies, one continuous band
 * of black glass edged with light, headlights throwing a beam ahead, and the
 * vehicle mirrored in a wet road under drifting fog.
 *
 * Scene colours come from CSS variables (`--scene-*` in globals.css): a foggy
 * night with a moon, stars and a lit street lamp in dark mode; a misty morning
 * with a pale sun in light mode. Hover motion (spinning wheels, streaming road,
 * headlights flaring) is pure CSS keyed off the card's `group` class.
 */

export type SceneKind = 'sedan' | 'van' | 'highvan' | 'coach' | 'courier';

const v = (name: string, alpha?: string) => `rgb(var(--scene-${name})${alpha ? ` / ${alpha}` : ''})`;

const W = 400;
const H = 170;
const HORIZON = 118;
const GROUND = 142; // tyres touch the road here
const GOLD = '#FFAA00';
const LAMP = '#FFF7E3';
const TAIL = '#FF3B30';

/* ─── Shared parts ─────────────────────────────────────────────── */

function Chevrons({ x, y, scale = 1, color = GOLD }: { x: number; y: number; scale?: number; color?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} fill={color}>
      <path d="M0 6 L8 0 L16 6 L14 8.5 L8 3.5 L2 8.5 Z" />
      <path d="M0 13 L8 7 L16 13 L14 15.5 L8 10.5 L2 15.5 Z" />
    </g>
  );
}

/** One continuous band of tinted glass with a faint sheen across the top. */
function Glass({ id, d }: { id: string; d: string }) {
  return (
    <g>
      <path d={d} fill={`url(#${id}-glass)`} />
      <path d={d} fill={`url(#${id}-sheen)`} />
    </g>
  );
}

/** The thin glowing white edge light from the reference. */
function RimLight({ id, d, width = 1.3 }: { id: string; d: string; width?: number }) {
  return <path d={d} fill="none" stroke="#FFFFFF" strokeWidth={width} strokeLinecap="round" filter={`url(#${id}-glow)`} />;
}

function Lamp({ id, d, color = LAMP }: { id: string; d: string; color?: string }) {
  return <path d={d} fill={color} filter={`url(#${id}-glow)`} className="scene-lamp" />;
}

/** Aero wheel: dark tyre, smoked rim, five spokes and a gold hub (spokes show the spin). */
function Wheel({ cx, r = 14 }: { cx: number; r?: number }) {
  const cy = GROUND - r;
  const spokes = Array.from({ length: 5 }, (_, i) => {
    const a = (i * 72 * Math.PI) / 180;
    return `M${cx} ${cy} L${(cx + Math.cos(a) * r * 0.6).toFixed(2)} ${(cy + Math.sin(a) * r * 0.6).toFixed(2)}`;
  }).join(' ');
  return (
    <g>
      <circle cx={cx} cy={cy} r={r + 2.5} fill="#07080A" />
      <g className="scene-wheel">
        <circle cx={cx} cy={cy} r={r} fill="#141518" />
        <circle cx={cx} cy={cy} r={r * 0.66} fill="#2B2E33" />
        <path d={spokes} stroke="#8D939B" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx={cx} cy={cy} r={r * 0.66} fill="none" stroke="#FFFFFF" strokeOpacity="0.25" strokeWidth="0.8" />
        <circle cx={cx} cy={cy} r="1.9" fill={GOLD} />
      </g>
    </g>
  );
}

/**
 * Headlight light: no hard-edged wedge. A faint blurred spill ahead of the
 * lamp, a soft pool where the light lands on the road, and a glow at the lamp.
 */
function Beam({ id, x, y }: { id: string; x: number; y: number }) {
  return (
    <g className="scene-beam" style={{ opacity: 'var(--scene-beam-a)' }}>
      <path
        d={`M${x} ${y - 1} L${x + 80} ${y + 2} L${x + 90} ${GROUND} L${x + 4} ${GROUND - 6} Z`}
        fill={`url(#${id}-beam)`}
        filter={`url(#${id}-haze)`}
        opacity="0.45"
      />
      <ellipse cx={x + 48} cy={GROUND + 1} rx="46" ry="4" fill={LAMP} opacity="0.3" filter={`url(#${id}-haze)`} />
      <circle cx={x - 1} cy={y} r="9" fill={`url(#${id}-hotspot)`} />
    </g>
  );
}

/* ─── Backdrop ─────────────────────────────────────────────────── */

function Backdrop({ id }: { id: string }) {
  return (
    <g>
      <rect width={W} height={H} fill={`url(#${id}-sky)`} />

      {/* stars (night only) */}
      <g fill="#FFFFFF" style={{ opacity: 'var(--scene-night-a)' }}>
        {[
          [40, 14, 0.8], [92, 28, 0.6], [150, 10, 0.7], [214, 22, 0.5], [262, 12, 0.8],
          [292, 40, 0.5], [372, 52, 0.6], [128, 40, 0.4], [238, 44, 0.4],
        ].map(([cx, cy, r]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} opacity="0.7" />
        ))}
      </g>

      {/* moon in dark mode, a pale sun in light mode */}
      <g style={{ opacity: 'var(--scene-moon-a)' }}>
        <circle cx="334" cy="28" r="26" fill={`url(#${id}-halo)`} />
        <circle cx="334" cy="28" r="11" fill="#F4F1E8" mask={`url(#${id}-crescent)`} />
      </g>
      <g style={{ opacity: 'var(--scene-sun-a)' }}>
        <circle cx="334" cy="28" r="26" fill={GOLD} opacity="0.12" />
        <circle cx="334" cy="28" r="13" fill="#FFD37A" />
      </g>

      {/* far skyline (slow parallax) */}
      <g className="scene-city-far" fill={v('city-far')}>
        <rect x="118" y="78" width="18" height="40" />
        <rect x="140" y="88" width="14" height="30" />
        <rect x="158" y="70" width="12" height="48" />
        <rect x="226" y="84" width="16" height="34" />
        <rect x="246" y="74" width="12" height="44" />
        <rect x="262" y="92" width="20" height="26" />
      </g>

      {/* near buildings (faster parallax) */}
      <g className="scene-city">
        <g fill={v('city')}>
          <rect x="0" y="22" width="46" height="96" />
          <rect x="46" y="48" width="34" height="70" />
          <rect x="80" y="68" width="26" height="50" />
          <rect x="318" y="72" width="18" height="46" />
          <rect x="368" y="58" width="40" height="60" />
        </g>
        <g fill={v('window')} style={{ opacity: 'var(--scene-night-a)' }}>
          <rect x="10" y="34" width="5" height="7" opacity="0.8" />
          <rect x="28" y="52" width="5" height="7" opacity="0.5" />
          <rect x="10" y="76" width="5" height="7" opacity="0.35" />
          <rect x="56" y="60" width="4" height="6" opacity="0.6" />
          <rect x="88" y="80" width="4" height="6" opacity="0.4" />
          <rect x="378" y="70" width="4" height="6" opacity="0.5" />
        </g>
      </g>

      {/* utility pole + street lamp */}
      <g fill={v('city')}>
        <rect x="350" y="30" width="3" height="88" />
        <rect x="340" y="38" width="24" height="2" />
        <rect x="343" y="46" width="18" height="1.6" />
        <path d="M352 54 Q352 48 340 48 L334 48 L334 51 L340 51 Q349 51 349 54 Z" />
      </g>
      <g style={{ opacity: 'var(--scene-night-a)' }}>
        <path d={`M335 53 L316 ${HORIZON} L354 ${HORIZON} Z`} fill={`url(#${id}-cone)`} filter={`url(#${id}-haze)`} />
        <ellipse cx="335" cy={HORIZON + 1} rx="24" ry="3" fill={LAMP} opacity="0.18" filter={`url(#${id}-haze)`} />
        <circle cx="335" cy="52" r="8" fill={`url(#${id}-hotspot)`} />
        <circle cx="335" cy="51.5" r="2" fill={LAMP} filter={`url(#${id}-glow)`} />
      </g>

      {/* low fog on the horizon */}
      <g filter={`url(#${id}-soft)`} fill={v('fog')} style={{ opacity: 'var(--scene-fog-a)' }}>
        <ellipse className="scene-fog" cx="110" cy="112" rx="150" ry="11" />
        <ellipse className="scene-fog-slow" cx="300" cy="116" rx="140" ry="9" />
      </g>

      {/* kerb + wet road */}
      <rect y={HORIZON} width={W} height="4" fill={v('ground')} />
      <rect y={HORIZON + 4} width={W} height={H - HORIZON - 4} fill={`url(#${id}-road)`} />
      <path d={`M0 ${HORIZON + 4} H${W}`} stroke={v('line')} strokeWidth="0.8" opacity="0.5" />
      <path className="scene-road-dash" d={`M0 162 H${W}`} stroke={GOLD} strokeWidth="2" opacity="0.5" />
    </g>
  );
}

/* ─── Vehicles (front faces right; wheels sit on GROUND) ─────────── */

function Sedan({ id }: { id: string }) {
  return (
    <g>
      <path
        d="M104 130 Q100 130 100 124 L101 112 Q102 104 111 102 L142 98 Q164 80 198 78 L214 78 Q240 79 262 97 L291 103 Q303 106 303 118 L303 125 Q303 131 296 131 Z"
        fill={`url(#${id}-body)`}
      />
      <Glass id={id} d="M148 98 Q168 84 198 83 L214 83 Q236 84 254 98 Z" />
      <RimLight id={id} d="M150 99.5 H254" />
      <RimLight id={id} d="M150 97 Q168 84.5 198 83.5 L214 83.5 Q236 84.5 252 96" width={0.9} />
      {/* door seams + handles */}
      <path d="M200 101 V127 M152 102 V126" stroke="#000000" strokeOpacity="0.12" strokeWidth="1" />
      <rect x="186" y="106" width="8" height="1.8" rx="0.9" fill="#9AA0A8" />
      <rect x="238" y="106" width="8" height="1.8" rx="0.9" fill="#9AA0A8" />
      <rect x="102" y="118" width="200" height="1.8" fill={GOLD} />
      <Chevrons x={208} y={109} scale={0.45} />
      <Lamp id={id} d="M289 106 L302 108.5 L302 111.5 L288 110 Z" />
      <Lamp id={id} d="M100.5 107 L111 106 L111 109.5 L100.5 110.5 Z" color={TAIL} />
      <Wheel cx={142} />
      <Wheel cx={264} />
    </g>
  );
}

function Van({ id, highRoof = false }: { id: string; highRoof?: boolean }) {
  const top = highRoof ? 40 : 54;
  const rear = highRoof ? 82 : 90;
  return (
    <g>
      <path
        d={`M${rear + 6} 130 Q${rear} 130 ${rear} 122 L${rear} ${top + 12} Q${rear} ${top} ${rear + 12} ${top} L264 ${top} Q276 ${top} 282 ${top + 10} L300 92 Q312 96 312 110 L312 123 Q312 130 304 130 Z`}
        fill={`url(#${id}-body)`}
      />
      {highRoof && (
        <g fill={GOLD} className="scene-lamp">
          {[110, 160, 210, 252].map((x) => (
            <rect key={x} x={x} y={top + 3} width="7" height="2.4" rx="1.2" />
          ))}
        </g>
      )}
      <Glass id={id} d={`M${rear + 6} 66 Q${rear + 6} 61 ${rear + 11} 61 L262 61 Q271 61 277 69 L292 92 L${rear + 6} 92 Z`} />
      <RimLight id={id} d={`M${rear + 8} 93.5 H292`} />
      <RimLight id={id} d="M263 61.5 Q271 61.5 277 69.5 L291 90" width={0.9} />
      {/* pillars inside the glass */}
      <path d="M150 62 V91 M206 62 V91" stroke="#000000" strokeWidth="2.5" />
      {/* sliding-door seam + handle */}
      <path d="M206 96 V128 M152 96 V128" stroke="#000000" strokeOpacity="0.12" strokeWidth="1" />
      <rect x="192" y="102" width="9" height="2" rx="1" fill="#9AA0A8" />
      <rect x={rear} y="116" width={312 - rear} height="2" fill={GOLD} />
      <Chevrons x={rear + 18} y={100} scale={0.6} />
      <Lamp id={id} d="M298 98 L311 102 L311 106 L297 103 Z" />
      <Lamp id={id} d={`M${rear - 0.5} 96 L${rear + 3} 96 L${rear + 3} 110 L${rear - 0.5} 110 Z`} color={TAIL} />
      <Wheel cx={highRoof ? 124 : 130} r={15} />
      <Wheel cx={268} r={15} />
    </g>
  );
}

function Coach({ id }: { id: string }) {
  return (
    <g>
      {/* curved mirror reaching forward */}
      <path d="M316 52 C330 50 334 56 334 64" stroke="#1C1E21" strokeWidth="2.2" fill="none" />
      <rect x="330" y="62" width="7" height="18" rx="2.5" fill="#1C1E21" stroke="#FFFFFF" strokeOpacity="0.3" strokeWidth="0.8" />
      <path
        d="M76 130 Q70 130 70 122 L70 52 Q70 40 82 40 L296 40 Q313 40 317 57 L322 100 Q324 108 324 116 L324 123 Q324 130 316 130 Z"
        fill={`url(#${id}-body)`}
      />
      <rect x="150" y="40.5" width="7" height="2.4" rx="1.2" fill={GOLD} className="scene-lamp" />
      <rect x="250" y="40.5" width="7" height="2.4" rx="1.2" fill={GOLD} className="scene-lamp" />
      <Glass id={id} d="M76 54 Q76 49 81 49 L296 49 Q308 49 311 61 L316 96 L76 96 Z" />
      <RimLight id={id} d="M78 97.5 H316" />
      <RimLight id={id} d="M297 49.5 Q308 49.5 311 61.5 L315.5 94" width={0.9} />
      <path d="M124 50 V95 M172 50 V95 M220 50 V95 M268 50 V95" stroke="#000000" strokeWidth="2.5" />
      {/* luggage bays */}
      <path d="M150 102 V128 M206 102 V128" stroke="#000000" strokeOpacity="0.12" strokeWidth="1" />
      <rect x="70" y="118" width="254" height="2" fill={GOLD} />
      <Chevrons x={92} y={102} scale={0.6} />
      <text x="214" y="112" textAnchor="middle" fontSize="7" fontWeight="800" letterSpacing="1.6" fill="#2A2D32" fillOpacity="0.75">
        WHITE WHEELS
      </text>
      <Lamp id={id} d="M318 104 L324 104 L324 109 L319 109 Z" />
      <Lamp id={id} d="M69.5 98 L73 98 L73 112 L69.5 112 Z" color={TAIL} />
      <Wheel cx={114} r={15} />
      <Wheel cx={282} r={15} />
    </g>
  );
}

function CourierVan({ id }: { id: string }) {
  return (
    <g>
      {/* cargo box */}
      <path d="M90 130 Q84 130 84 124 L84 54 Q84 46 92 46 L236 46 L236 130 Z" fill={`url(#${id}-box)`} />
      <Chevrons x={108} y={66} scale={1.3} />
      <rect x="138" y="70" width="70" height="5" rx="2.5" fill={GOLD} />
      <rect x="138" y="80" width="46" height="3.5" rx="1.75" fill="#AEB3BA" />
      {/* cab */}
      <path d="M236 130 L236 70 Q236 62 244 62 L268 62 Q278 62 284 72 L298 94 Q310 98 310 110 L310 123 Q310 130 302 130 Z" fill={`url(#${id}-body)`} />
      <Glass id={id} d="M242 92 L242 70 Q242 67 246 67 L267 67 Q274 67 279 74 L291 92 Z" />
      <RimLight id={id} d="M243 93.5 H291" />
      <RimLight id={id} d="M268 67.5 Q274 67.5 279 74.5 L290 90" width={0.9} />
      <path d="M236 50 V130" stroke="#000000" strokeOpacity="0.15" strokeWidth="1" />
      <rect x="84" y="116" width="226" height="2" fill={GOLD} />
      <Lamp id={id} d="M296 99 L309 103 L309 107 L295 104 Z" />
      <Lamp id={id} d="M83.5 96 L87 96 L87 110 L83.5 110 Z" color={TAIL} />
      <Wheel cx={124} r={15} />
      <Wheel cx={270} r={15} />
    </g>
  );
}

/* ─── Scene ─────────────────────────────────────────────────────── */

/** Where the headlight sits (for the beam) and the body's span (for the shadow). */
const LAYOUT: Record<SceneKind, { lamp: [number, number]; span: [number, number] }> = {
  sedan: { lamp: [302, 110], span: [100, 303] },
  van: { lamp: [311, 104], span: [90, 312] },
  highvan: { lamp: [311, 104], span: [82, 312] },
  coach: { lamp: [324, 106.5], span: [70, 324] },
  courier: { lamp: [309, 105], span: [84, 310] },
};

export function VehicleScene({ kind, className = '' }: { kind: SceneKind; className?: string }) {
  const id = useId().replace(/:/g, '');
  const { lamp, span } = LAYOUT[kind];
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid slice"
      className={`h-full w-full ${className}`}
      aria-hidden="true"
      fontFamily="inherit"
    >
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: v('sky-top') }} />
          <stop offset="1" style={{ stopColor: v('sky-bottom') }} />
        </linearGradient>
        <linearGradient id={`${id}-road`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: v('road') }} />
          <stop offset="1" style={{ stopColor: v('road-near') }} />
        </linearGradient>
        <linearGradient id={`${id}-cone`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={LAMP} stopOpacity="0.22" />
          <stop offset="1" stopColor={LAMP} stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}-beam`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={LAMP} stopOpacity="0.6" />
          <stop offset="0.5" stopColor={LAMP} stopOpacity="0.15" />
          <stop offset="1" stopColor={LAMP} stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`${id}-hotspot`}>
          <stop offset="0" stopColor={LAMP} stopOpacity="0.7" />
          <stop offset="0.35" stopColor={LAMP} stopOpacity="0.2" />
          <stop offset="1" stopColor={LAMP} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-halo`}>
          <stop offset="0.4" stopColor="#F4F1E8" stopOpacity="0.12" />
          <stop offset="1" stopColor="#F4F1E8" stopOpacity="0" />
        </radialGradient>
        {/* pearl-white body: bright crown, cooler toward the road */}
        <linearGradient id={`${id}-body`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.6" stopColor="#E9EAEC" />
          <stop offset="1" stopColor="#B3B7BD" />
        </linearGradient>
        <linearGradient id={`${id}-box`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F4F5F7" />
          <stop offset="1" stopColor="#C2C6CC" />
        </linearGradient>
        <linearGradient id={`${id}-glass`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1B1E23" />
          <stop offset="1" stopColor="#050607" />
        </linearGradient>
        <linearGradient id={`${id}-sheen`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.14" />
          <stop offset="0.4" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        {/* fades the wet-road reflection out below the tyres */}
        <linearGradient id={`${id}-fade`} gradientUnits="userSpaceOnUse" x1="0" y1={GROUND} x2="0" y2={H}>
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.5" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <mask id={`${id}-reflect`} maskUnits="userSpaceOnUse" x="0" y={GROUND} width={W} height={H - GROUND}>
          <rect x="0" y={GROUND} width={W} height={H - GROUND} fill={`url(#${id}-fade)`} />
        </mask>
        <mask id={`${id}-crescent`}>
          <rect width={W} height={H} fill="#FFFFFF" />
          <circle cx="340" cy="24" r="10" fill="#000000" />
        </mask>
        <filter id={`${id}-glow`} x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="1.6" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id={`${id}-soft`} x="-20%" y="-200%" width="140%" height="500%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <filter id={`${id}-haze`} x="-50%" y="-100%" width="200%" height="300%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
        <filter id={`${id}-blur`} x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="1.2" />
        </filter>
      </defs>

      <Backdrop id={id} />
      <Beam id={id} x={lamp[0]} y={lamp[1]} />

      {/* wet-road reflection: the vehicle mirrored about the ground line, blurred and fading */}
      <g mask={`url(#${id}-reflect)`} style={{ opacity: 'var(--scene-reflect-a)' }}>
        <use href={`#${id}-vehicle`} transform={`translate(0 ${GROUND * 2}) scale(1 -1)`} filter={`url(#${id}-blur)`} />
      </g>
      <ellipse cx={(span[0] + span[1]) / 2} cy={GROUND} rx={(span[1] - span[0]) / 2} ry="3" fill="#000000" opacity="0.5" />

      <g className="scene-body">
        <g id={`${id}-vehicle`}>
          {kind === 'sedan' && <Sedan id={id} />}
          {kind === 'van' && <Van id={id} />}
          {kind === 'highvan' && <Van id={id} highRoof />}
          {kind === 'coach' && <Coach id={id} />}
          {kind === 'courier' && <CourierVan id={id} />}
        </g>
      </g>
    </svg>
  );
}
