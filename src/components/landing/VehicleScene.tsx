'use client';

import { useId } from 'react';

/**
 * Cinematic, front-on vehicle scenes for the fleet cards: a white vehicle
 * rolling toward the viewer down a wet street, headlights on, rim light on the
 * pillars, fog drifting across the road.
 *
 * Scene colours come from CSS variables (`--scene-*` in globals.css): a foggy
 * night with a moon, stars and lit street lamps in dark mode; a misty morning
 * with a pale sun in light mode. Hover motion (the vehicle edging closer,
 * headlights flaring, fog drifting) is pure CSS keyed off the card's `group`
 * class; see globals.css.
 */

export type SceneKind = 'sedan' | 'van' | 'highvan' | 'coach' | 'courier';

const v = (name: string, alpha?: string) => `rgb(var(--scene-${name})${alpha ? ` / ${alpha}` : ''})`;

const W = 400;
const H = 170;
const HORIZON = 112;
const GROUND = 150; // tyres touch the road here
const GOLD = '#FFAA00';
const LAMP = '#FFF7E3';

/* ─── Shared parts ─────────────────────────────────────────────── */

function Chevrons({ x, y, scale = 1, color = GOLD }: { x: number; y: number; scale?: number; color?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} fill={color}>
      <path d="M0 6 L8 0 L16 6 L14 8.5 L8 3.5 L2 8.5 Z" />
      <path d="M0 13 L8 7 L16 13 L14 15.5 L8 10.5 L2 15.5 Z" />
    </g>
  );
}

/** Tinted glass with a faint sheen across the top. */
function Glass({ id, d }: { id: string; d: string }) {
  return (
    <g>
      <path d={d} fill={`url(#${id}-glass)`} />
      <path d={d} fill={`url(#${id}-sheen)`} />
    </g>
  );
}

/** The glowing white edge light running up the pillars, as in the reference. */
function RimLight({ id, d }: { id: string; d: string }) {
  return (
    <path
      d={d}
      fill="none"
      stroke="#FFFFFF"
      strokeWidth="1.6"
      strokeLinecap="round"
      filter={`url(#${id}-glow)`}
      className="scene-rim"
    />
  );
}

function Lamp({ id, d }: { id: string; d: string }) {
  return <path d={d} fill={LAMP} filter={`url(#${id}-glow)`} className="scene-lamp" />;
}

function LampDots({ id, xs, y, r = 2.4 }: { id: string; xs: number[]; y: number; r?: number }) {
  return (
    <g fill={LAMP} filter={`url(#${id}-glow)`} className="scene-lamp">
      {xs.map((x) => (
        <circle key={x} cx={x} cy={y} r={r} />
      ))}
    </g>
  );
}

function Tyres({ xs, w, top }: { xs: [number, number]; w: number; top: number }) {
  return (
    <g fill="#08090B">
      {xs.map((x) => (
        <rect key={x} x={x} y={top} width={w} height={GROUND - top} rx="3.5" />
      ))}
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
          [292, 40, 0.5], [372, 18, 0.6], [128, 40, 0.4], [238, 44, 0.4],
        ].map(([cx, cy, r]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} opacity="0.7" />
        ))}
      </g>

      {/* moon in dark mode, a pale sun in light mode */}
      <g style={{ opacity: 'var(--scene-moon-a)' }}>
        <circle cx="334" cy="30" r="24" fill="#F4F1E8" opacity="0.07" />
        <circle cx="334" cy="30" r="11" fill="#F4F1E8" mask={`url(#${id}-crescent)`} />
      </g>
      <g style={{ opacity: 'var(--scene-sun-a)' }}>
        <circle cx="334" cy="30" r="26" fill={GOLD} opacity="0.12" />
        <circle cx="334" cy="30" r="13" fill="#FFD37A" />
      </g>

      {/* far skyline on the horizon */}
      <g fill={v('city-far')}>
        <rect x="118" y="84" width="16" height="28" />
        <rect x="136" y="92" width="12" height="20" />
        <rect x="150" y="78" width="10" height="34" />
        <rect x="236" y="88" width="14" height="24" />
        <rect x="252" y="80" width="10" height="32" />
        <rect x="264" y="94" width="18" height="18" />
      </g>

      {/* near buildings, left */}
      <g fill={v('city')}>
        <rect x="0" y="22" width="46" height="90" />
        <rect x="46" y="48" width="34" height="64" />
        <rect x="80" y="66" width="26" height="46" />
      </g>
      {/* lit windows (night only) */}
      <g fill={v('window')} style={{ opacity: 'var(--scene-night-a)' }}>
        <rect x="10" y="34" width="5" height="7" opacity="0.8" />
        <rect x="28" y="52" width="5" height="7" opacity="0.5" />
        <rect x="10" y="74" width="5" height="7" opacity="0.35" />
        <rect x="56" y="60" width="4" height="6" opacity="0.6" />
        <rect x="88" y="78" width="4" height="6" opacity="0.4" />
      </g>

      {/* utility pole + street lamp, right */}
      <g fill={v('city')}>
        <rect x="350" y="34" width="3" height="78" />
        <rect x="340" y="42" width="24" height="2" />
        <rect x="343" y="50" width="18" height="1.6" />
        <path d="M352 58 Q352 52 340 52 L334 52 L334 55 L340 55 Q349 55 349 58 Z" />
        <rect x="318" y="70" width="18" height="42" />
        <rect x="368" y="60" width="32" height="52" />
      </g>
      <g style={{ opacity: 'var(--scene-night-a)' }}>
        <path d="M335 56 L312 112 L360 112 Z" fill={`url(#${id}-cone)`} />
        <circle cx="335" cy="55.5" r="2" fill={LAMP} filter={`url(#${id}-glow)`} />
      </g>

      {/* ground + wet road */}
      <rect y={HORIZON} width={W} height={H - HORIZON} fill={v('ground')} />
      <path d={`M186 ${HORIZON} L214 ${HORIZON} L430 ${H} L-30 ${H} Z`} fill={`url(#${id}-road)`} />
      <g stroke={v('line')} strokeWidth="1" opacity="0.5">
        <path d={`M188 ${HORIZON} L40 ${H}`} />
        <path d={`M212 ${HORIZON} L360 ${H}`} />
      </g>

      {/* low fog over the horizon */}
      <g filter={`url(#${id}-soft)`} fill={v('fog')} style={{ opacity: 'var(--scene-fog-a)' }}>
        <ellipse className="scene-fog" cx="120" cy="104" rx="140" ry="12" />
        <ellipse className="scene-fog-slow" cx="300" cy="110" rx="130" ry="10" />
      </g>
    </g>
  );
}

/** Headlight pools and wet-road reflections under the lamps. */
function RoadLight({ id, xs }: { id: string; xs: number[] }) {
  return (
    <g className="scene-beam" style={{ opacity: 'var(--scene-beam-a)' }}>
      <ellipse cx="200" cy="160" rx="110" ry="9" fill={LAMP} opacity="0.35" filter={`url(#${id}-soft)`} />
      <g fill={LAMP} filter={`url(#${id}-streak)`}>
        {xs.map((x) => (
          <rect key={x} x={x - 3} y={GROUND + 2} width="6" height="22" opacity="0.55" />
        ))}
      </g>
    </g>
  );
}

/* ─── Vehicles (front-on, centred on x=200) ──────────────────────── */

function Sedan({ id }: { id: string }) {
  const body = `url(#${id}-body)`;
  return (
    <g>
      <Tyres xs={[146, 238]} w={16} top={128} />
      {/* side mirrors */}
      <path d="M144 104 L133 101 Q130 101 130 104 L130 109 L144 110 Z" fill="#E4E4E4" />
      <path d="M256 104 L267 101 Q270 101 270 104 L270 109 L256 110 Z" fill="#E4E4E4" />
      {/* cabin */}
      <path d="M156 108 L169 80 Q171 75 177 75 L223 75 Q229 75 231 80 L244 108 Z" fill={body} />
      <Glass id={id} d="M163 106 L173 83 Q174.5 80 178 80 L222 80 Q225.5 80 227 83 L237 106 Z" />
      <RimLight id={id} d="M163.5 105 L173.5 83" />
      <RimLight id={id} d="M236.5 105 L226.5 83" />
      {/* lower body */}
      <path d="M142 138 L142 117 Q142 108 151 106 L249 106 Q258 108 258 117 L258 138 Q258 142 254 142 L146 142 Q142 142 142 138 Z" fill={body} />
      <path d="M150 108 H250" stroke="#FFFFFF" strokeOpacity="0.9" strokeWidth="1" />
      <path d="M146 112 L176 114.5 L173.5 124 L150 123 Q146 122 146 118 Z" fill="#15171A" />
      <path d="M254 112 L224 114.5 L226.5 124 L250 123 Q254 122 254 118 Z" fill="#15171A" />
      <Lamp id={id} d="M148 114 L174 116 L172 122 L151 121 Q148 120 148 117 Z" />
      <Lamp id={id} d="M252 114 L226 116 L228 122 L249 121 Q252 120 252 117 Z" />
      <rect x="180" y="117" width="40" height="11" rx="3" fill="#15171A" />
      <Chevrons x={195.6} y={118.2} scale={0.55} />
      <rect x="142" y="130" width="116" height="2" fill={GOLD} />
      <rect x="186" y="133" width="28" height="6" rx="1" fill="#F7F7F7" stroke="#BDBDBD" strokeWidth="0.6" />
      <circle cx="156" cy="135" r="2" fill="#FFD37A" className="scene-lamp" />
      <circle cx="244" cy="135" r="2" fill="#FFD37A" className="scene-lamp" />
    </g>
  );
}

function Van({ id, highRoof = false }: { id: string; highRoof?: boolean }) {
  const body = `url(#${id}-body)`;
  const top = highRoof ? 40 : 56;
  return (
    <g>
      <Tyres xs={[146, 236]} w={18} top={130} />
      {/* mirror stalks */}
      <path d="M141 76 Q130 76 128 84" stroke="#1C1E21" strokeWidth="2" fill="none" />
      <path d="M259 76 Q270 76 272 84" stroke="#1C1E21" strokeWidth="2" fill="none" />
      <rect x="122" y="83" width="8" height="15" rx="2.5" fill="#1C1E21" stroke="#FFFFFF" strokeOpacity="0.3" strokeWidth="0.8" />
      <rect x="270" y="83" width="8" height="15" rx="2.5" fill="#1C1E21" stroke="#FFFFFF" strokeOpacity="0.3" strokeWidth="0.8" />
      {/* body */}
      <path
        d={`M140 140 L140 ${top + 16} Q140 ${top} 156 ${top} L244 ${top} Q260 ${top} 260 ${top + 16} L260 140 Q260 144 256 144 L144 144 Q140 144 140 140 Z`}
        fill={body}
      />
      {highRoof && (
        <>
          {/* high-roof cap with amber clearance lights */}
          <path d="M150 58 H250" stroke="#000000" strokeOpacity="0.12" strokeWidth="1" />
          <rect x="160" y="44" width="7" height="2.6" rx="1.2" fill={GOLD} className="scene-lamp" />
          <rect x="196.5" y="44" width="7" height="2.6" rx="1.2" fill={GOLD} className="scene-lamp" />
          <rect x="233" y="44" width="7" height="2.6" rx="1.2" fill={GOLD} className="scene-lamp" />
        </>
      )}
      <Glass id={id} d="M148 98 L152 68 Q153 62 160 62 L240 62 Q247 62 248 68 L252 98 Z" />
      <RimLight id={id} d="M148.6 96 L152.4 68" />
      <RimLight id={id} d="M251.4 96 L247.6 68" />
      <path d="M168 96 L196 90" stroke="#0A0A0A" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M140 101 H260" stroke="#000000" strokeOpacity="0.1" strokeWidth="1" />
      {/* headlights: dark pod, three bright dots like the reference */}
      <rect x="145" y="105" width="28" height="10" rx="4" fill="#15171A" />
      <rect x="227" y="105" width="28" height="10" rx="4" fill="#15171A" />
      <LampDots id={id} xs={[151, 159, 167]} y={110} />
      <LampDots id={id} xs={[233, 241, 249]} y={110} />
      <rect x="178" y="104" width="44" height="12" rx="3" fill="#15171A" />
      <Chevrons x={194.8} y={104.8} scale={0.65} />
      <rect x="140" y="122" width="120" height="2.2" fill={GOLD} />
      <rect x="144" y="128" width="112" height="10" rx="3" fill="#D6D6D6" />
      <rect x="186" y="130" width="28" height="6" rx="1" fill="#F7F7F7" stroke="#BDBDBD" strokeWidth="0.6" />
    </g>
  );
}

function Coach({ id }: { id: string }) {
  const body = `url(#${id}-body)`;
  return (
    <g>
      <Tyres xs={[132, 248]} w={20} top={130} />
      {/* curved "rabbit-ear" mirrors reaching forward */}
      <path d="M126 50 C110 48 108 60 110 70" stroke="#1C1E21" strokeWidth="2.4" fill="none" />
      <path d="M274 50 C290 48 292 60 290 70" stroke="#1C1E21" strokeWidth="2.4" fill="none" />
      <rect x="104" y="68" width="11" height="24" rx="3" fill="#1C1E21" />
      <rect x="285" y="68" width="11" height="24" rx="3" fill="#1C1E21" />
      <path d="M115 70 V90 M285 70 V90" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="1" />
      {/* body */}
      <path d="M125 140 L125 56 Q125 36 145 36 L255 36 Q275 36 275 56 L275 140 Q275 144 271 144 L129 144 Q125 144 125 140 Z" fill={body} />
      {/* roof marker lights */}
      <rect x="146" y="36.5" width="7" height="2.6" rx="1.2" fill={GOLD} className="scene-lamp" />
      <rect x="247" y="36.5" width="7" height="2.6" rx="1.2" fill={GOLD} className="scene-lamp" />
      {/* destination sign */}
      <rect x="152" y="40.5" width="96" height="9" rx="2" fill="#0A0B0D" />
      <text x="200" y="47.4" textAnchor="middle" fontSize="6" fontWeight="700" letterSpacing="1.2" fill={GOLD}>
        WHITE WHEELS
      </text>
      {/* one big windshield edged with light */}
      <Glass id={id} d="M132 100 L134 58 Q135 53 140 53 L260 53 Q265 53 266 58 L268 100 Z" />
      <RimLight id={id} d="M132.8 98 L134.8 58" />
      <RimLight id={id} d="M267.2 98 L265.2 58" />
      <path d="M160 97 Q182 86 198 85" stroke="#0A0A0A" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      <path d="M202 85 Q218 86 240 97" stroke="#0A0A0A" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      {/* front panel seams */}
      <path d="M172 104 V142 M228 104 V142" stroke="#000000" strokeOpacity="0.14" strokeWidth="1" />
      {/* headlight clusters */}
      <rect x="133" y="109" width="28" height="10" rx="5" fill="#15171A" />
      <rect x="239" y="109" width="28" height="10" rx="5" fill="#15171A" />
      <LampDots id={id} xs={[139.5, 147, 154.5]} y={114} r={2.6} />
      <LampDots id={id} xs={[245.5, 253, 260.5]} y={114} r={2.6} />
      <Chevrons x={192.8} y={106} scale={0.9} />
      <rect x="125" y="124" width="150" height="2.2" fill={GOLD} />
      <rect x="130" y="130" width="140" height="10" rx="3" fill="#D6D6D6" />
      <rect x="185" y="132" width="30" height="6" rx="1" fill="#F7F7F7" stroke="#BDBDBD" strokeWidth="0.6" />
    </g>
  );
}

function CourierVan({ id }: { id: string }) {
  const body = `url(#${id}-body)`;
  return (
    <g>
      {/* cargo box behind the cab */}
      <rect x="136" y="38" width="128" height="80" rx="6" fill={`url(#${id}-box)`} />
      <Chevrons x={190.4} y={44} scale={1.2} />
      <rect x="136" y="64" width="128" height="2" fill={GOLD} />
      <Tyres xs={[150, 232]} w={18} top={130} />
      <path d="M146 84 Q136 84 134 90" stroke="#1C1E21" strokeWidth="2" fill="none" />
      <path d="M254 84 Q264 84 266 90" stroke="#1C1E21" strokeWidth="2" fill="none" />
      <rect x="128" y="89" width="8" height="14" rx="2.5" fill="#1C1E21" stroke="#FFFFFF" strokeOpacity="0.3" strokeWidth="0.8" />
      <rect x="264" y="89" width="8" height="14" rx="2.5" fill="#1C1E21" stroke="#FFFFFF" strokeOpacity="0.3" strokeWidth="0.8" />
      {/* cab */}
      <path d="M145 140 L145 84 Q145 72 157 72 L243 72 Q255 72 255 84 L255 140 Q255 144 251 144 L149 144 Q145 144 145 140 Z" fill={body} />
      <Glass id={id} d="M152 102 L155 80 Q156 77 160 77 L240 77 Q244 77 245 80 L248 102 Z" />
      <RimLight id={id} d="M152.6 100 L155.4 80" />
      <RimLight id={id} d="M247.4 100 L244.6 80" />
      <rect x="150" y="107" width="26" height="9" rx="4" fill="#15171A" />
      <rect x="224" y="107" width="26" height="9" rx="4" fill="#15171A" />
      <LampDots id={id} xs={[156, 163, 170]} y={111.5} r={2.2} />
      <LampDots id={id} xs={[230, 237, 244]} y={111.5} r={2.2} />
      <rect x="182" y="106" width="36" height="11" rx="3" fill="#15171A" />
      <rect x="145" y="122" width="110" height="2.2" fill={GOLD} />
      <rect x="149" y="128" width="102" height="10" rx="3" fill="#D6D6D6" />
      <rect x="186" y="130" width="28" height="6" rx="1" fill="#F7F7F7" stroke="#BDBDBD" strokeWidth="0.6" />
    </g>
  );
}

/* ─── Scene ─────────────────────────────────────────────────────── */

/** Headlight x positions (for road reflections) and half-width (for the shadow). */
const LAYOUT: Record<SceneKind, { lights: number[]; half: number }> = {
  sedan: { lights: [160, 240], half: 62 },
  van: { lights: [159, 241], half: 64 },
  highvan: { lights: [159, 241], half: 64 },
  coach: { lights: [147, 253], half: 80 },
  courier: { lights: [163, 237], half: 62 },
};

/** Smaller vehicles are drawn larger so each one fills its card. */
const SCALE: Record<SceneKind, number> = { sedan: 1.4, van: 1.25, highvan: 1.2, coach: 1.15, courier: 1.2 };

export function VehicleScene({ kind, className = '' }: { kind: SceneKind; className?: string }) {
  const id = useId().replace(/:/g, '');
  const { lights, half } = LAYOUT[kind];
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
          <stop offset="0" stopColor={LAMP} stopOpacity="0.32" />
          <stop offset="1" stopColor={LAMP} stopOpacity="0" />
        </linearGradient>
        {/* pearl-white body: bright crown, cooler toward the road */}
        <linearGradient id={`${id}-body`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.6" stopColor="#E9EAEC" />
          <stop offset="1" stopColor="#B9BCC1" />
        </linearGradient>
        <linearGradient id={`${id}-box`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F2F3F5" />
          <stop offset="1" stopColor="#C4C7CC" />
        </linearGradient>
        <linearGradient id={`${id}-glass`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1B1E23" />
          <stop offset="1" stopColor="#050607" />
        </linearGradient>
        <linearGradient id={`${id}-sheen`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.12" />
          <stop offset="0.35" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <mask id={`${id}-crescent`}>
          <rect width={W} height={H} fill="#FFFFFF" />
          <circle cx="340" cy="26" r="10" fill="#000000" />
        </mask>
        <filter id={`${id}-glow`} x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="1.8" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id={`${id}-soft`} x="-20%" y="-200%" width="140%" height="500%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <filter id={`${id}-streak`} x="-200%" y="-20%" width="500%" height="140%">
          <feGaussianBlur stdDeviation="2 4" />
        </filter>
      </defs>

      <Backdrop id={id} />
      {/* the vehicle fills the frame like the reference; scaled about the road centre */}
      <g transform={`translate(200 ${GROUND}) scale(${SCALE[kind]}) translate(-200 -${GROUND})`}>
        <RoadLight id={id} xs={lights} />
        <ellipse cx="200" cy={GROUND} rx={half + 8} ry="3.5" fill="#000000" opacity="0.55" />
        <g className="scene-body">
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
