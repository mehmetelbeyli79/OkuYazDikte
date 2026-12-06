import { useMemo, type ReactNode } from 'react';
import type { Place, SceneSpec } from '../data/storiesAndListening';

/**
 * Metne özel canlı SVG sahne: mekân çizimi (okul, çiftlik, deniz, kış, gece…) ve
 * hikâyenin kahramanları/nesneleri (emoji) hafifçe süzülerek canlanır.
 */
export function StoryScene({ scene, className = '', children }: { scene: SceneSpec; className?: string; children?: ReactNode }) {
  const night = scene.place === 'gece';
  const winter = scene.place === 'kis';
  const indoor = scene.place === 'ev';
  const id = useMemo(() => `sc-${Math.random().toString(36).slice(2, 8)}`, []);
  const skyTop = night ? '#1e1b4b' : winter ? '#cbd5e1' : '#7dd3fc';
  const skyBottom = night ? '#4338ca' : winter ? '#f1f5f9' : '#e0f2fe';
  const n = scene.props.length;

  return (
    <div className={`relative overflow-hidden rounded-3xl ring-4 ring-white shadow-lg ${className}`}>
      <svg viewBox="0 0 400 220" className="block h-full w-full" role="img" aria-label="Hikâye resmi">
        <defs>
          <linearGradient id={`${id}-sky`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor={skyTop} />
            <stop offset="1" stopColor={skyBottom} />
          </linearGradient>
        </defs>
        {indoor ? <Indoor /> : <rect width="400" height="220" fill={`url(#${id}-sky)`} />}

        {!indoor && (night ? <NightSky /> : <Sun winter={winter} />)}
        {!indoor && !night && (
          <g fill="#fff" opacity="0.9">
            <g style={{ animation: 'float 6s ease-in-out infinite' }}>
              <ellipse cx="90" cy="40" rx="30" ry="12" />
              <ellipse cx="110" cy="34" rx="20" ry="12" />
            </g>
            <g style={{ animation: 'float 7s ease-in-out infinite', animationDelay: '1s' }}>
              <ellipse cx="250" cy="30" rx="26" ry="10" />
              <ellipse cx="268" cy="25" rx="16" ry="10" />
            </g>
          </g>
        )}

        <Landscape place={scene.place} />

        {/* hikâye figürleri */}
        {scene.props.map((p, i) => {
          const x = 60 + ((i + 0.5) * 280) / n;
          const y = 186 - (i % 2) * 10;
          return (
            <g key={i} style={{ animation: `float ${3 + (i % 3) * 0.6}s ease-in-out infinite`, animationDelay: `${i * 0.35}s`, transformBox: 'fill-box' }}>
              <ellipse cx={x} cy={y + 8} rx="20" ry="5" fill="#000" opacity="0.12" />
              <text x={x} y={y} textAnchor="middle" fontSize="46">
                {p}
              </text>
            </g>
          );
        })}

        {winter && <Snow />}
      </svg>
      {children}
    </div>
  );
}

function Sun({ winter }: { winter: boolean }) {
  return (
    <g style={{ transformOrigin: '345px 45px', animation: 'spin 30s linear infinite' }}>
      {Array.from({ length: 10 }, (_, i) => (
        <line key={i} x1="345" y1="13" x2="345" y2="3" stroke={winter ? '#fde68a' : '#fbbf24'} strokeWidth="4" strokeLinecap="round" transform={`rotate(${i * 36} 345 45)`} />
      ))}
      <circle cx="345" cy="45" r="22" fill={winter ? '#fef3c7' : '#fde047'} />
    </g>
  );
}

function NightSky() {
  const stars = useMemo(() => Array.from({ length: 24 }, () => ({ x: Math.random() * 400, y: Math.random() * 110, r: Math.random() * 1.6 + 0.6, d: Math.random() * 2 })), []);
  return (
    <g>
      {stars.map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fff" className="animate-twinkle" style={{ animationDelay: `${s.d}s` }} />
      ))}
      <circle cx="330" cy="45" r="24" fill="#fef9c3" />
      <circle cx="342" cy="38" r="22" fill="#312e81" opacity="0.0" />
    </g>
  );
}

function Snow() {
  const flakes = useMemo(() => Array.from({ length: 26 }, () => ({ x: Math.random() * 400, d: Math.random() * 6, s: 4 + Math.random() * 4, r: 1.5 + Math.random() * 2 })), []);
  return (
    <g fill="#fff">
      {flakes.map((f, i) => (
        <circle key={i} cx={f.x} cy={-10} r={f.r} style={{ animation: `snow-fall ${f.s}s linear infinite`, animationDelay: `${f.d}s` }} />
      ))}
    </g>
  );
}

function Indoor() {
  return (
    <g>
      <rect width="400" height="220" fill="#fde68a" />
      <rect width="400" height="150" fill="#fef3c7" />
      <rect x="0" y="146" width="400" height="6" fill="#d97706" />
      {/* pencere */}
      <rect x="40" y="25" width="90" height="70" rx="6" fill="#bae6fd" stroke="#92400e" strokeWidth="5" />
      <path d="M85 25 V95 M40 60 H130" stroke="#92400e" strokeWidth="4" />
      {/* tablo */}
      <rect x="290" y="30" width="60" height="44" rx="4" fill="#fff" stroke="#b45309" strokeWidth="4" />
      <path d="M296 68 L312 48 L324 60 L334 50 L344 68 Z" fill="#86efac" />
      {/* minder */}
      <rect x="250" y="150" width="110" height="20" rx="10" fill="#f472b6" />
    </g>
  );
}

function Landscape({ place }: { place: Place }) {
  switch (place) {
    case 'deniz':
      return (
        <g>
          <rect y="120" width="400" height="40" fill="#38bdf8" />
          <path d="M0 125 Q20 118 40 125 T80 125 T120 125 T160 125 T200 125 T240 125 T280 125 T320 125 T360 125 T400 125" stroke="#fff" strokeWidth="3" fill="none" style={{ animation: 'float 3s ease-in-out infinite' }} />
          <rect y="155" width="400" height="65" fill="#fde68a" />
        </g>
      );
    case 'kis':
      return (
        <g>
          <path d="M0 150 Q100 130 200 150 T400 145 V220 H0 Z" fill="#fff" />
          <Tree x={40} y={150} snow />
          <Tree x={370} y={148} snow />
        </g>
      );
    case 'ev':
      return null;
    case 'okul':
      return (
        <g>
          <rect y="160" width="400" height="60" fill="#86efac" />
          <rect x="250" y="70" width="130" height="92" fill="#fca5a5" stroke="#991b1b" strokeWidth="3" />
          <path d="M240 72 L315 35 L390 72 Z" fill="#b91c1c" />
          {[262, 292, 330, 360].map((x) => (
            <rect key={x} x={x} y="90" width="18" height="18" fill="#bae6fd" stroke="#991b1b" strokeWidth="2" />
          ))}
          <rect x="303" y="125" width="24" height="37" fill="#92400e" />
          <path d="M315 35 V10" stroke="#475569" strokeWidth="2" />
          <path d="M315 10 H335 V22 H315 Z" fill="#dc2626" style={{ transformOrigin: '315px 16px', animation: 'wiggle 2s ease-in-out infinite' }} />
          <rect x="0" y="182" width="400" height="10" fill="#cbd5e1" opacity="0.6" />
        </g>
      );
    case 'ciftlik':
      return (
        <g>
          <path d="M0 150 Q120 120 240 150 T400 140 V220 H0 Z" fill="#86efac" />
          <rect x="290" y="82" width="90" height="70" fill="#dc2626" stroke="#7f1d1d" strokeWidth="3" />
          <path d="M282 86 L335 50 L388 86 Z" fill="#991b1b" />
          <rect x="320" y="112" width="30" height="40" fill="#fef3c7" />
          <path d="M320 112 L350 152 M350 112 L320 152" stroke="#dc2626" strokeWidth="3" />
          {[20, 60, 100, 140, 180].map((x) => (
            <rect key={x} x={x} y="150" width="6" height="26" fill="#a16207" />
          ))}
          <path d="M10 156 H200 M10 168 H200" stroke="#a16207" strokeWidth="4" />
        </g>
      );
    case 'market':
      return (
        <g>
          <rect y="160" width="400" height="60" fill="#e2e8f0" />
          <rect x="230" y="70" width="150" height="92" fill="#fff" stroke="#64748b" strokeWidth="3" />
          <path d="M226 70 H384 V92 H226 Z" fill="#ef4444" />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <rect key={i} x={226 + i * 22.6} y="70" width="11.3" height="22" fill="#fff" />
          ))}
          <rect x="245" y="105" width="55" height="40" fill="#bae6fd" stroke="#64748b" strokeWidth="2" />
          <text x="272" y="133" textAnchor="middle" fontSize="22">
            🍎🍋
          </text>
          <rect x="315" y="105" width="45" height="57" fill="#94a3b8" />
        </g>
      );
    case 'gece':
      return (
        <g>
          <path d="M0 160 Q120 140 240 160 T400 150 V220 H0 Z" fill="#1e3a8a" />
          <rect x="300" y="100" width="70" height="62" fill="#312e81" />
          <path d="M292 104 L335 70 L378 104 Z" fill="#1e1b4b" />
          <rect x="315" y="118" width="16" height="16" fill="#fde047" />
          <rect x="342" y="118" width="16" height="16" fill="#fde047" />
        </g>
      );
    case 'orman':
      return (
        <g>
          <path d="M0 150 Q100 130 200 150 T400 145 V220 H0 Z" fill="#4ade80" />
          {[30, 90, 330, 380].map((x, i) => (
            <Tree key={x} x={x} y={150 - (i % 2) * 6} />
          ))}
        </g>
      );
    case 'park':
    case 'bahce':
    default:
      return (
        <g>
          <path d="M0 150 Q100 132 200 150 T400 146 V220 H0 Z" fill="#86efac" />
          <Tree x={30} y={150} />
          <Tree x={375} y={148} />
          {place === 'bahce' &&
            [140, 170, 230, 260].map((x, i) => (
              <g key={x}>
                <path d={`M${x} 205 V190`} stroke="#16a34a" strokeWidth="3" />
                <circle cx={x} cy={188} r="6" fill={['#f472b6', '#facc15', '#f87171', '#c084fc'][i]} />
              </g>
            ))}
          {place === 'park' && <path d="M120 220 Q200 170 290 220" fill="#d6d3d1" />}
        </g>
      );
  }
}

function Tree({ x, y, snow }: { x: number; y: number; snow?: boolean }) {
  return (
    <g>
      <rect x={x - 5} y={y - 30} width="10" height="32" fill="#92400e" />
      <circle cx={x} cy={y - 45} r="26" fill={snow ? '#e2e8f0' : '#22c55e'} />
      <circle cx={x - 14} cy={y - 34} r="16" fill={snow ? '#f8fafc' : '#16a34a'} />
      <circle cx={x + 14} cy={y - 34} r="16" fill={snow ? '#f1f5f9' : '#15803d'} />
    </g>
  );
}
