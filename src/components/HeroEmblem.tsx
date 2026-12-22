import { useId, type ReactNode } from 'react';
import type { EmblemKind, HeroRank } from '../data/heroRanks';

interface Props {
  rank: HeroRank;
  /** 0 tabanlı rütbe sırası: yüksek rütbelerde defne dalları ve taç eklenir */
  tier: number;
  size?: number;
  /** Kilitli: gri silüet */
  locked?: boolean;
  /** Hafif süzülme ve parıltı animasyonu */
  animated?: boolean;
  className?: string;
}

/** Amblemin ortasındaki sembol (viewBox 0–100, merkez 50,50) */
function Symbol({ kind, ink, accent }: { kind: EmblemKind; ink: string; accent: string }): ReactNode {
  switch (kind) {
    case 'pusula':
      return (
        <g>
          <circle cx="50" cy="50" r="20" fill="none" stroke={ink} strokeWidth="4" />
          <path d="M50 30 L56 50 L50 50 Z" fill={accent} />
          <path d="M50 30 L44 50 L50 50 Z" fill={accent} opacity="0.75" />
          <path d="M50 70 L44 50 L56 50 Z" fill={ink} />
          <circle cx="50" cy="50" r="3" fill={ink} />
          {[0, 90, 180, 270].map((a) => (
            <rect key={a} x="48.5" y="25" width="3" height="5" rx="1.5" fill={ink} transform={`rotate(${a} 50 50)`} />
          ))}
        </g>
      );
    case 'iz':
      return (
        <g fill={ink}>
          <g transform="rotate(-18 40 58)">
            <ellipse cx="40" cy="60" rx="7" ry="11" />
            <circle cx="34" cy="45" r="2.6" />
            <circle cx="39" cy="43.5" r="2.6" />
            <circle cx="44" cy="44.5" r="2.4" />
          </g>
          <g transform="rotate(14 62 42)">
            <ellipse cx="62" cy="44" rx="7" ry="11" fill={accent} />
            <circle cx="56" cy="29" r="2.6" fill={accent} />
            <circle cx="61" cy="27.5" r="2.6" fill={accent} />
            <circle cx="66" cy="28.5" r="2.4" fill={accent} />
          </g>
        </g>
      );
    case 'kirlangic':
      // Stilize kırlangıç: geriye açılmış kanatlar ve çatal kuyruk
      return (
        <g>
          <path
            d="M50 36 C44 39 32 35 18 28 C28 41 37 47 44 51 L39 75 L48 61 L50 65 L52 61 L61 75 L56 51 C63 47 72 41 82 28 C68 35 56 39 50 36 Z"
            fill={ink}
          />
          <path d="M44 51 C47 55 53 55 56 51 C54 46 46 46 44 51 Z" fill={accent} />
          <circle cx="50" cy="35" r="5.5" fill={ink} />
          <path d="M50 30.5 L53 27 L54.5 31 Z" fill={accent} />
        </g>
      );
    case 'okcu':
      return (
        <g>
          <circle cx="50" cy="50" r="21" fill="#fff" stroke={ink} strokeWidth="3" />
          <circle cx="50" cy="50" r="14" fill={accent} />
          <circle cx="50" cy="50" r="7" fill="#fff" />
          <circle cx="50" cy="50" r="3.5" fill={ink} />
          {/* ok: hedefin tam ortasında */}
          <path d="M50 50 L78 22" stroke={ink} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M74 20 L82 18 L80 26 Z" fill={ink} />
          <path d="M72 24 L77 17 M76 28 L83 23" stroke={ink} strokeWidth="2.4" strokeLinecap="round" />
        </g>
      );
    case 'mavi-ay':
      return (
        <g>
          <path d="M58 26 A25 25 0 1 0 58 74 A19 19 0 1 1 58 26 Z" fill={accent} stroke={ink} strokeWidth="2.5" />
          <path d="M67 32 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2 z" fill="#fff" />
          <path d="M72 56 l1.4 3.4 3.4 1.4 -3.4 1.4 -1.4 3.4 -1.4 -3.4 -3.4 -1.4 3.4 -1.4 z" fill="#fff" />
          {/* kalkan */}
          <path d="M46 42 L58 46 L58 54 C58 61 52 65 46 67 C40 65 34 61 34 54 L34 46 Z" fill={ink} />
          <path d="M46 47 L46 62" stroke={accent} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      );
    case 'drone':
      return (
        <g>
          {[
            [30, 32],
            [70, 32],
            [30, 66],
            [70, 66],
          ].map(([x, y]) => (
            <g key={`${x}-${y}`}>
              <path d={`M50 49 L${x} ${y}`} stroke={ink} strokeWidth="4" strokeLinecap="round" />
              <ellipse cx={x} cy={y} rx="11" ry="3.4" fill={accent} stroke={ink} strokeWidth="1.6" />
              <circle cx={x} cy={y} r="2.4" fill={ink} />
            </g>
          ))}
          <rect x="40" y="42" width="20" height="14" rx="5" fill={ink} />
          <circle cx="50" cy="49" r="3.4" fill={accent} />
          {/* dişli: mühendislik */}
          <g transform="translate(50 72)">
            <circle r="5" fill="none" stroke={ink} strokeWidth="3" />
            {[0, 60, 120, 180, 240, 300].map((a) => (
              <rect key={a} x="-1.5" y="-8.5" width="3" height="4" fill={ink} transform={`rotate(${a})`} />
            ))}
          </g>
        </g>
      );
    case 'zaman':
      return (
        <g>
          <path d="M36 26 H64 M36 74 H64" stroke={ink} strokeWidth="4.5" strokeLinecap="round" />
          <path d="M39 28 C39 42 48 45 48 50 C48 55 39 58 39 72 H61 C61 58 52 55 52 50 C52 45 61 42 61 28 Z" fill="#fff" stroke={ink} strokeWidth="3" />
          <path d="M42 33 H58 C57 40 51 43 50 47 C49 43 43 40 42 33 Z" fill={accent} />
          <path d="M43 70 C45 63 49 61 50 56 C51 61 55 63 57 70 Z" fill={accent} />
          <path d="M50 47 V56" stroke={accent} strokeWidth="1.6" strokeDasharray="1.5 2" />
          {/* yörünge: zaman yolculuğu */}
          <ellipse cx="50" cy="50" rx="30" ry="11" fill="none" stroke={ink} strokeWidth="1.8" transform="rotate(-25 50 50)" />
          <circle cx="76" cy="38" r="3" fill={ink} />
        </g>
      );
    case 'kalem':
      return (
        <g transform="rotate(-35 50 50)">
          <rect x="44" y="22" width="12" height="40" rx="2" fill={accent} stroke={ink} strokeWidth="3" />
          <rect x="44" y="22" width="12" height="7" fill={ink} />
          <path d="M44 62 L50 76 L56 62 Z" fill="#fde68a" stroke={ink} strokeWidth="3" strokeLinejoin="round" />
          <path d="M48.5 71 L50 76 L51.5 71 Z" fill={ink} />
          <path d="M50 30 V58" stroke="#fff" strokeWidth="2" opacity="0.6" />
        </g>
      );
    case 'lale':
      return (
        <g>
          <path d="M50 58 V78" stroke="#15803d" strokeWidth="4" strokeLinecap="round" />
          <path d="M50 74 C40 72 34 66 33 58 C41 60 47 66 50 74 Z" fill="#16a34a" />
          <path d="M50 70 C59 68 65 62 67 55 C59 57 53 62 50 70 Z" fill="#22c55e" />
          <path d="M50 60 C38 58 34 46 37 30 C41 38 45 40 50 40 C55 40 59 38 63 30 C66 46 62 58 50 60 Z" fill={accent} stroke={ink} strokeWidth="2.5" />
          <path d="M50 58 C45 50 45 36 50 22 C55 36 55 50 50 58 Z" fill="#fff" fillOpacity="0.55" stroke={ink} strokeWidth="2" />
        </g>
      );
    case 'yildiz':
      return (
        <g>
          <rect x="33" y="33" width="34" height="34" fill={accent} stroke={ink} strokeWidth="3" />
          <rect x="33" y="33" width="34" height="34" fill={accent} stroke={ink} strokeWidth="3" transform="rotate(45 50 50)" />
          <circle cx="50" cy="50" r="10" fill="#fff" stroke={ink} strokeWidth="2.5" />
          <circle cx="50" cy="50" r="4" fill={ink} />
        </g>
      );
    case 'kervansaray':
      // Selçuklu taç kapısı: sivri kemer, mukarnas dişleri, geçme süsleme
      return (
        <g>
          <rect x="28" y="26" width="44" height="50" rx="2" fill={accent} stroke={ink} strokeWidth="3" />
          <rect x="32" y="30" width="36" height="42" fill="none" stroke={ink} strokeWidth="1.5" strokeDasharray="3 2" />
          <path d="M39 76 V52 C39 44 44 39 50 35 C56 39 61 44 61 52 V76 Z" fill="#fff" stroke={ink} strokeWidth="2.5" />
          <path d="M43 76 V55 C43 50 46 46 50 43 C54 46 57 50 57 55 V76 Z" fill={ink} />
          {[40, 45, 50, 55, 60].map((x) => (
            <path key={x} d={`M${x - 2.5} 30 L${x} 34 L${x + 2.5} 30`} fill="none" stroke={ink} strokeWidth="1.5" />
          ))}
          <path d="M24 76 H76" stroke={ink} strokeWidth="3.5" strokeLinecap="round" />
        </g>
      );
    case 'usturlap':
      // Usturlap: halka, gök ağı ve gösterge kolu
      return (
        <g>
          <circle cx="50" cy="20" r="4" fill="none" stroke={ink} strokeWidth="2.5" />
          <circle cx="50" cy="50" r="25" fill={accent} stroke={ink} strokeWidth="3" />
          <circle cx="50" cy="50" r="18" fill="#fff" fillOpacity="0.85" stroke={ink} strokeWidth="1.6" />
          <ellipse cx="50" cy="54" rx="18" ry="9" fill="none" stroke={ink} strokeWidth="1.4" />
          <path d="M32 50 H68 M50 32 V68" stroke={ink} strokeWidth="1.2" />
          {Array.from({ length: 12 }, (_, i) => (
            <rect key={i} x="49.2" y="25.5" width="1.6" height="4" fill={ink} transform={`rotate(${i * 30} 50 50)`} />
          ))}
          <path d="M34 62 L66 38" stroke={ink} strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="50" cy="50" r="3.5" fill={ink} />
          <path d="M62 33 l1.2 3 3 1.2 -3 1.2 -1.2 3 -1.2 -3 -3 -1.2 3 -1.2 z" fill="#facc15" />
        </g>
      );
    case 'kubbe':
      // Soğan kubbeli yapı ve iki ince minare
      return (
        <g>
          <path d="M28 76 V40 M72 76 V40" stroke={ink} strokeWidth="4" strokeLinecap="round" />
          <path d="M25.5 40 L28 32 L30.5 40 Z M69.5 40 L72 32 L74.5 40 Z" fill={ink} />
          <path d="M50 24 C58 32 66 36 64 46 H36 C34 36 42 32 50 24 Z" fill="#fff" stroke={ink} strokeWidth="2.5" />
          <path d="M50 24 V18" stroke={ink} strokeWidth="2" />
          <circle cx="50" cy="17" r="2" fill={accent} />
          <rect x="34" y="46" width="32" height="30" fill={accent} stroke={ink} strokeWidth="2.5" />
          <path d="M44 76 V62 C44 58 47 55 50 53 C53 55 56 58 56 62 V76 Z" fill={ink} />
          <path d="M22 76 H78" stroke={ink} strokeWidth="3.5" strokeLinecap="round" />
        </g>
      );
    case 'harita':
      // Kıyılı eski harita parşömeni ve pusula gülü
      return (
        <g>
          <path d="M24 30 C34 26 40 34 50 30 C60 26 66 34 76 30 V72 C66 76 60 68 50 72 C40 76 34 68 24 72 Z" fill="#fef3c7" stroke={ink} strokeWidth="2.5" />
          <path d="M30 40 C36 36 40 46 46 42 C48 50 40 56 34 54 C30 50 28 46 30 40 Z" fill={accent} />
          <path d="M58 54 C62 50 70 52 70 58 C68 64 60 66 56 62 Z" fill={accent} />
          <path d="M30 64 C40 60 46 66 54 62" fill="none" stroke={ink} strokeWidth="1.4" strokeDasharray="3 2.5" />
          <g transform="translate(62 41)">
            <circle r="7" fill="#fff" stroke={ink} strokeWidth="1.5" />
            <path d="M0 -7 L2 0 L0 7 L-2 0 Z" fill={ink} />
            <path d="M-7 0 L0 -2 L7 0 L0 2 Z" fill={ink} opacity="0.6" />
          </g>
        </g>
      );
    case 'cinar':
      // Ulu çınar: geniş tepe, kalın gövde ve yayılan kökler
      return (
        <g>
          <path d="M45 78 C46 70 46 62 44 56 L56 56 C54 62 54 70 55 78 Z" fill="#92400e" stroke={ink} strokeWidth="2" />
          <path d="M36 80 C40 76 44 76 46 74 M64 80 C60 76 56 76 54 74 M50 80 V75" fill="none" stroke="#92400e" strokeWidth="3" strokeLinecap="round" />
          <path d="M44 58 L36 50 M56 58 L64 48 M50 58 V46" stroke="#92400e" strokeWidth="3" strokeLinecap="round" />
          {[
            [50, 34, 15],
            [34, 42, 12],
            [66, 42, 12],
            [40, 28, 10],
            [60, 28, 10],
            [50, 48, 11],
          ].map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} fill={i % 2 ? '#22c55e' : '#16a34a'} stroke={ink} strokeWidth="2" />
          ))}
          {[
            [44, 32],
            [58, 38],
            [36, 44],
            [64, 30],
          ].map(([x, y], i) => (
            <path key={i} d={`M${x} ${y - 4} l3 3 -1 4 -4 0 -1 -4 z`} fill={accent} opacity="0.85" />
          ))}
        </g>
      );
  }
}

/** Defne dalı (sol); sağ taraf aynalanır */
function Laurel({ color }: { color: string }) {
  const leaves = [0, 1, 2, 3, 4];
  return (
    <g fill={color}>
      {[1, -1].map((side) => (
        <g key={side} transform={side === -1 ? 'translate(100 0) scale(-1 1)' : undefined}>
          {leaves.map((i) => {
            const a = 200 - i * 26; // dairesel yerleşim (derece)
            const rad = (a * Math.PI) / 180;
            const x = 50 + 44 * Math.cos(rad);
            const y = 52 - 44 * Math.sin(rad);
            return <ellipse key={i} cx={x} cy={y} rx="3.2" ry="7" transform={`rotate(${90 - a + 30} ${x} ${y})`} />;
          })}
        </g>
      ))}
    </g>
  );
}

/** Kahraman rütbesi amblemi: madalyon + sembol; üst rütbelerde defne ve taç */
export function HeroEmblem({ rank, tier, size = 96, locked, animated, className = '' }: Props) {
  const uid = useId().replace(/:/g, '');
  const [main, light] = locked ? ['#94a3b8', '#e2e8f0'] : rank.colors;
  const ink = locked ? '#64748b' : '#1e293b';
  const gold = locked ? '#cbd5e1' : '#f59e0b';
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      role="img"
      aria-label={locked ? `${rank.title} (kilitli)` : rank.title}
      className={`${animated ? 'animate-float' : ''} ${className}`}
    >
      <defs>
        <radialGradient id={`bg-${uid}`} cx="40%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#fff" />
          <stop offset="45%" stopColor={light} />
          <stop offset="100%" stopColor={main} />
        </radialGradient>
        <linearGradient id={`ring-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={locked ? '#e2e8f0' : '#fde68a'} />
          <stop offset="50%" stopColor={gold} />
          <stop offset="100%" stopColor={locked ? '#94a3b8' : '#b45309'} />
        </linearGradient>
      </defs>

      {tier >= 3 && <Laurel color={locked ? '#cbd5e1' : '#65a30d'} />}
      <circle cx="50" cy="52" r="36" fill={`url(#ring-${uid})`} />
      <circle cx="50" cy="52" r="31" fill={`url(#bg-${uid})`} />
      <g transform="translate(5 7) scale(0.9)">
        <Symbol kind={rank.emblem} ink={ink} accent={locked ? '#94a3b8' : main} />
      </g>
      {/* taç: üst rütbeler */}
      {tier >= 5 && (
        <path d="M36 14 L41 22 L50 11 L59 22 L64 14 L62 26 H38 Z" fill={`url(#ring-${uid})`} stroke={locked ? '#94a3b8' : '#b45309'} strokeWidth="1.2" />
      )}
      {/* parıltı */}
      {!locked && animated && (
        <g className="animate-twinkle" fill="#fff">
          <path d="M80 22 l1.6 4 4 1.6 -4 1.6 -1.6 4 -1.6 -4 -4 -1.6 4 -1.6 z" />
          <path d="M20 78 l1.2 3 3 1.2 -3 1.2 -1.2 3 -1.2 -3 -3 -1.2 3 -1.2 z" />
        </g>
      )}
      {locked && (
        <g transform="translate(66 66)">
          <circle r="11" fill="#475569" />
          <rect x="-5.5" y="-2" width="11" height="8.5" rx="1.6" fill="#fff" />
          <path d="M-3.5 -2 V-5 A3.5 3.5 0 0 1 3.5 -5 V-2" fill="none" stroke="#fff" strokeWidth="2" />
        </g>
      )}
    </svg>
  );
}
