import { useId } from 'react';
import { BADGE_CATEGORIES, type BadgeDef } from '../data/badges';

/**
 * Renkli SVG rozet madalyası: kategori rengine göre kurdeleli, ışıltılı madalya ve ortasında simge.
 * Kilitli rozet gri silüet olarak çizilir.
 */
export function BadgeMedal({ badge, size = 88, locked = false }: { badge: BadgeDef; size?: number; locked?: boolean }) {
  const id = useId().replace(/:/g, '');
  const cat = BADGE_CATEGORIES.find((c) => c.id === badge.category) ?? BADGE_CATEGORIES[0];
  const [main, light] = locked ? ['#94a3b8', '#e2e8f0'] : cat.colors;
  return (
    <svg viewBox="0 0 100 110" width={size} height={size * 1.1} aria-hidden className={locked ? '' : 'drop-shadow-md'}>
      <defs>
        <radialGradient id={`${id}-g`} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#fff" />
          <stop offset="0.45" stopColor={light} />
          <stop offset="1" stopColor={main} />
        </radialGradient>
        <linearGradient id={`${id}-r`} x1="0" x2="1">
          <stop offset="0" stopColor={main} />
          <stop offset="1" stopColor={light} />
        </linearGradient>
      </defs>
      {/* kurdeleler */}
      <path d="M30 68 L22 106 L36 98 L44 108 L50 72 Z" fill={`url(#${id}-r)`} opacity={locked ? 0.5 : 1} />
      <path d="M70 68 L78 106 L64 98 L56 108 L50 72 Z" fill={`url(#${id}-r)`} opacity={locked ? 0.5 : 1} />
      {/* tırtıklı dış halka */}
      <g transform="translate(50 45)">
        {Array.from({ length: 16 }, (_, i) => (
          <circle key={i} cx={0} cy={-40} r={6} fill={main} transform={`rotate(${i * 22.5})`} />
        ))}
      </g>
      <circle cx="50" cy="45" r="40" fill={main} />
      <circle cx="50" cy="45" r="34" fill={`url(#${id}-g)`} stroke="#fff" strokeWidth="3" />
      {!locked && <path d="M26 30 A30 30 0 0 1 56 16" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.7" />}
      <text x="50" y="58" textAnchor="middle" fontSize="34" style={locked ? { filter: 'grayscale(1)', opacity: 0.35 } : undefined}>
        {locked ? '🔒' : badge.emoji}
      </text>
    </svg>
  );
}
