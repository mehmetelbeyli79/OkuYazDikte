import type { CarSkin, DroneSkin, RocketSkin } from '../data/shopItems';

/** Yukarıdan görünüşlü sevimli yarış arabası (Yıldız Atölyesi görünümleriyle) */
export function RaceCar({ skin, turbo = false, className = 'w-full drop-shadow-lg' }: { skin: CarSkin; turbo?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 60 100" className={className} aria-hidden>
      {turbo && (
        <g style={{ transformOrigin: '30px 92px', animation: 'flame 0.15s ease-in-out infinite' }}>
          <path d="M18 90 Q22 112 26 90 Z" fill="#f97316" />
          <path d="M34 90 Q38 112 42 90 Z" fill="#f97316" />
          <path d="M20 90 Q22 102 24 90 Z" fill="#fde047" />
          <path d="M36 90 Q38 102 40 90 Z" fill="#fde047" />
        </g>
      )}
      <rect x="2" y="16" width="10" height="20" rx="4" fill="#1e293b" />
      <rect x="48" y="16" width="10" height="20" rx="4" fill="#1e293b" />
      <rect x="2" y="64" width="10" height="22" rx="4" fill="#1e293b" />
      <rect x="48" y="64" width="10" height="22" rx="4" fill="#1e293b" />
      <path d="M14 10 Q30 0 46 10 L50 84 Q30 96 10 84 Z" fill={skin.body} />
      <path d="M26 4 H34 V92 H26 Z" fill={skin.stripe} opacity="0.9" />
      {skin.decal === 'simsek' && <path d="M16 58 L24 50 L21 60 L29 54 L20 70 L23 60 Z" fill="#fde047" stroke="#1e3a8a" strokeWidth="0.8" />}
      {skin.decal === 'simsek' && <path d="M44 58 L36 50 L39 60 L31 54 L40 70 L37 60 Z" fill="#fde047" stroke="#1e3a8a" strokeWidth="0.8" />}
      {skin.decal === 'yildiz' && (
        <g fill="#fff">
          <path d="M18 62 l1.6 3.4 3.6 0.4 -2.7 2.4 0.8 3.6 -3.3 -1.9 -3.3 1.9 0.8 -3.6 -2.7 -2.4 3.6 -0.4 z" />
          <path d="M42 62 l1.6 3.4 3.6 0.4 -2.7 2.4 0.8 3.6 -3.3 -1.9 -3.3 1.9 0.8 -3.6 -2.7 -2.4 3.6 -0.4 z" />
        </g>
      )}
      <path d="M17 30 Q30 22 43 30 L41 44 Q30 40 19 44 Z" fill="#7dd3fc" />
      <circle cx="30" cy="54" r="8" fill="#fde047" stroke="#1e293b" strokeWidth="2" />
      <text x="30" y="58" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#1e293b">
        1
      </text>
      <circle cx="19" cy="11" r="3" fill="#fef08a" />
      <circle cx="41" cy="11" r="3" fill="#fef08a" />
      <rect x="8" y="86" width="44" height="6" rx="3" fill={skin.trim} />
    </svg>
  );
}

/** Dört pervaneli teslimat dronu */
export function DroneSprite({ skin, className = 'w-full drop-shadow-lg' }: { skin: DroneSkin; className?: string }) {
  return (
    <svg viewBox="0 0 160 70" className={className} aria-hidden>
      {[22, 138].map((x) => (
        <g key={x}>
          <rect x={x - 3} y="14" width="6" height="16" fill="#475569" />
          <ellipse cx={x} cy="12" rx="22" ry="4" fill={skin.rotor} opacity="0.85" style={{ transformOrigin: `${x}px 12px`, animation: 'rotor 0.08s linear infinite alternate' }} />
          <circle cx={x} cy="12" r="3" fill="#1e293b" />
        </g>
      ))}
      <path d="M22 30 H138" stroke="#334155" strokeWidth="6" strokeLinecap="round" />
      <rect x="44" y="22" width="72" height="30" rx="14" fill={skin.body} />
      <rect x="52" y="27" width="56" height="12" rx="6" fill={skin.window} />
      {skin.emblem === 'kirlangic' && (
        <path d="M80 43 C77 44 71 42 64 39 C69 45 73 47 77 49 L75 56 L79.5 51 L80 53 L80.5 51 L85 56 L83 49 C87 47 91 45 96 39 C89 42 83 44 80 43 Z" fill="#fff" />
      )}
      {skin.emblem === 'kartal' && (
        <g fill="#e2e8f0">
          <path d="M80 42 C74 40 66 40 60 44 C68 44 72 46 76 50 L80 56 L84 50 C88 46 92 44 100 44 C94 40 86 40 80 42 Z" />
          <circle cx="80" cy="42" r="2.4" fill="#fbbf24" />
        </g>
      )}
      {skin.emblem === 'yildiz' && <path d="M80 39 l3 6.2 6.8 0.8 -5 4.6 1.4 6.7 -6.2 -3.5 -6.2 3.5 1.4 -6.7 -5 -4.6 6.8 -0.8 z" fill="#fde047" />}
      <circle cx="58" cy="33" r="3" fill="#22c55e" className="animate-twinkle" />
      <path d="M56 52 L50 62 M104 52 L110 62" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

export function AstronautSprite({ skin, className = 'w-full drop-shadow-lg' }: { skin: RocketSkin; className?: string }) {
  return (
    <svg viewBox="0 0 60 80" className={className} aria-hidden>
      {skin.crest === 'anten' && (
        <g>
          <path d="M30 3 V-6" stroke="#94a3b8" strokeWidth="2" />
          <circle cx="30" cy="-6" r="3" fill="#60a5fa" />
        </g>
      )}
      <rect x="12" y="34" width="10" height="26" rx="5" fill="#cbd5e1" />
      <rect x="16" y="32" width="28" height="32" rx="10" fill={skin.suit} />
      <rect x="22" y="40" width="16" height="10" rx="3" fill="#60a5fa" />
      <circle cx="26" cy="45" r="2" fill="#f43f5e" />
      <circle cx="33" cy="45" r="2" fill="#facc15" />
      <rect x="18" y="60" width="10" height="16" rx="4" fill={skin.suit} />
      <rect x="32" y="60" width="10" height="16" rx="4" fill={skin.suit} />
      <rect x="40" y="36" width="8" height="20" rx="4" fill={skin.suit} transform="rotate(-25 44 36)" />
      <circle cx="30" cy="20" r="17" fill={skin.suit} />
      <ellipse cx="31" cy="21" rx="12" ry="10" fill={skin.visor} />
      <ellipse cx="27" cy="17" rx="4" ry="3" fill="#fff" opacity="0.6" />
      {skin.crest === 'yildiz' && <path d="M30 0 l2.2 4.6 5 0.6 -3.7 3.4 1 5 -4.5 -2.6 -4.5 2.6 1 -5 -3.7 -3.4 5 -0.6 z" fill="#fde047" stroke="#c2410c" strokeWidth="0.8" />}
    </svg>
  );
}

export function RocketSprite({ skin, firing = false, boarded = false, className = 'w-full drop-shadow-xl' }: { skin: RocketSkin; firing?: boolean; boarded?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 60 120" className={className} aria-hidden>
      {firing && (
        <g style={{ transformOrigin: '30px 98px', animation: 'flame 0.12s ease-in-out infinite' }}>
          <path d="M18 96 Q30 140 42 96 Z" fill="#f97316" />
          <path d="M23 96 Q30 124 37 96 Z" fill="#fde047" />
        </g>
      )}
      <path d="M10 70 L2 98 L18 90 Z" fill={skin.fin} />
      <path d="M50 70 L58 98 L42 90 Z" fill={skin.fin} />
      <path d="M30 4 C46 18 50 44 48 92 H12 C10 44 14 18 30 4 Z" fill={skin.body} />
      <path d="M30 4 C38 11 43 20 45 30 H15 C17 20 22 11 30 4 Z" fill={skin.nose} />
      <circle cx="30" cy="48" r="10" fill={skin.visor} stroke="#94a3b8" strokeWidth="3" />
      {boarded && <circle cx="30" cy="48" r="6" fill={skin.suit} />}
      {boarded && <ellipse cx="30" cy="49" rx="4" ry="3" fill="#60a5fa" />}
      <rect x="14" y="88" width="32" height="8" rx="2" fill="#475569" />
    </svg>
  );
}
