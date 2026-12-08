import { useId, type ReactNode } from 'react';
import type { AvatarKind } from '../data/heroes';

/**
 * Kahraman avatarları — özgün, çocuk dostu SVG çizimler.
 * Tek bir "çocuk" figürü (Kid) farklı saç, kıyafet ve aksesuarlarla kahramanlara dönüşür; Tıkır (robot) ve
 * Bilge Baykuş ayrı çizimlerdir.
 */

type HairStyle = 'kirpi' | 'kisa' | 'kivircik' | 'oruk' | 'kep' | 'atkuyrugu';

interface KidProps {
  x: number;
  y: number;
  s?: number;
  skin: string;
  hair: string;
  style: HairStyle;
  shirt: string;
  /** Bakış yönü (göz bebeği kayması) */
  look?: number;
  extra?: ReactNode;
  front?: ReactNode;
}

function Kid({ x, y, s = 1, skin, hair, style, shirt, look = 0, extra, front }: KidProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {extra}
      {/* gövde */}
      <path d="M-26 62 C-26 40 -14 32 0 32 C14 32 26 40 26 62 Z" fill={shirt} />
      <path d="M-8 33 L0 42 L8 33" fill="none" stroke="#fff" strokeOpacity="0.5" strokeWidth="2.5" />
      {/* boyun ve baş */}
      <rect x="-6" y="22" width="12" height="12" rx="4" fill={skin} />
      {style === 'oruk' && (
        <g fill={hair}>
          <ellipse cx="-23" cy="6" rx="7" ry="11" />
          <ellipse cx="23" cy="6" rx="7" ry="11" />
          <circle cx="-21" cy="-6" r="4" fill="#3b82f6" />
          <circle cx="21" cy="-6" r="4" fill="#3b82f6" />
        </g>
      )}
      {style === 'atkuyrugu' && <path d="M14 -16 C34 -18 38 6 30 26 C26 12 22 2 12 -6 Z" fill={hair} />}
      <circle cx="0" cy="0" r="22" fill={skin} />
      <circle cx="-22" cy="2" r="4.5" fill={skin} />
      <circle cx="22" cy="2" r="4.5" fill={skin} />
      {/* saç */}
      {style === 'kirpi' && <path d="M-22 -2 C-24 -18 -14 -26 -6 -24 L-8 -32 L0 -25 L4 -33 L8 -24 L16 -30 L15 -21 C22 -16 23 -8 22 -2 C16 -12 6 -15 -2 -14 C-10 -13 -18 -9 -22 -2 Z" fill={hair} />}
      {style === 'kisa' && <path d="M-22 0 C-24 -20 -10 -26 0 -25 C14 -25 24 -16 22 0 C18 -10 10 -14 0 -14 C-6 -10 -14 -8 -22 0 Z" fill={hair} />}
      {style === 'kivircik' && (
        <g fill={hair}>
          {[-18, -9, 0, 9, 18].map((cx, i) => (
            <circle key={cx} cx={cx} cy={-18 + (i % 2) * 3} r="9" />
          ))}
          <circle cx="-21" cy="-6" r="6" />
          <circle cx="21" cy="-6" r="6" />
        </g>
      )}
      {style === 'oruk' && <path d="M-22 2 C-24 -20 -10 -25 0 -25 C10 -25 24 -20 22 2 C20 -10 12 -14 4 -15 C0 -10 -8 -8 -22 2 Z" fill={hair} />}
      {style === 'atkuyrugu' && (
        <g>
          <path d="M-22 0 C-24 -20 -10 -26 0 -25 C14 -25 24 -16 22 0 C18 -12 8 -15 -4 -13 C-10 -10 -16 -6 -22 0 Z" fill={hair} />
          <circle cx="16" cy="-16" r="4" fill="#f472b6" />
        </g>
      )}
      {style === 'kep' && (
        <g>
          <path d="M-22 -4 C-22 -22 22 -22 22 -4 Z" fill={hair} />
          <path d="M8 -6 C20 -8 30 -6 34 -2 L10 -1 Z" fill={hair} />
          <circle cx="0" cy="-20" r="2.5" fill="#fff" opacity="0.7" />
        </g>
      )}
      {/* yüz */}
      <ellipse cx={-8 + look} cy="2" rx="3.4" ry="4.2" fill="#1e293b" />
      <ellipse cx={8 + look} cy="2" rx="3.4" ry="4.2" fill="#1e293b" />
      <circle cx={-7 + look} cy="0.5" r="1.2" fill="#fff" />
      <circle cx={9 + look} cy="0.5" r="1.2" fill="#fff" />
      <ellipse cx="-14" cy="10" rx="4" ry="2.5" fill="#fb7185" opacity="0.45" />
      <ellipse cx="14" cy="10" rx="4" ry="2.5" fill="#fb7185" opacity="0.45" />
      <path d="M-6 11 Q0 17 6 11" fill="none" stroke="#7c2d12" strokeWidth="2.4" strokeLinecap="round" />
      {front}
    </g>
  );
}

function Scene({ kind, uid }: { kind: AvatarKind; uid: string }) {
  switch (kind) {
    case 'iskender':
      return (
        <>
          {/* zaman halkası */}
          <circle cx="60" cy="58" r="40" fill="none" stroke="#fde68a" strokeWidth="3" strokeDasharray="4 7" opacity="0.8" />
          <Kid
            x={60}
            y={58}
            skin="#f5c8a0"
            hair="#7c3f1d"
            style="kirpi"
            shirt="#b91c1c"
            look={1}
            extra={
              <g>
                {/* sadak ve oklar (omuz arkası) */}
                <rect x="10" y="-8" width="10" height="40" rx="4" fill="#92400e" transform="rotate(25 15 12)" />
                {[0, 5, 10].map((d) => (
                  <g key={d} transform={`rotate(25 15 12) translate(${d - 2} 0)`}>
                    <path d={`M13 -8 V-18`} stroke="#78350f" strokeWidth="2" />
                    <path d={`M10 -18 L13 -24 L16 -18 Z`} fill="#fbbf24" />
                  </g>
                ))}
              </g>
            }
            front={
              <g>
                {/* kafa bandı */}
                <path d="M-22 -8 C-10 -14 10 -14 22 -8 L22 -3 C10 -9 -10 -9 -22 -3 Z" fill="#fbbf24" />
                <path d="M20 -6 L30 -2 L24 2 Z" fill="#fbbf24" />
                {/* yay */}
                <path d="M-34 70 C-48 50 -48 20 -34 2" fill="none" stroke="#a16207" strokeWidth="4" strokeLinecap="round" />
                <path d="M-34 2 L-34 70" stroke="#fef3c7" strokeWidth="1.2" />
              </g>
            }
          />
        </>
      );
    case 'yigit':
      return (
        <>
          {/* küçük drone */}
          <g transform="translate(92 22)">
            <rect x="-9" y="-3" width="18" height="7" rx="3" fill="#0f172a" />
            <ellipse cx="-12" cy="-5" rx="7" ry="1.6" fill="#94a3b8" />
            <ellipse cx="12" cy="-5" rx="7" ry="1.6" fill="#94a3b8" />
            <circle cx="0" cy="0.5" r="1.6" fill="#22c55e" />
          </g>
          <Kid
            x={58}
            y={60}
            skin="#e8b48a"
            hair="#1f2937"
            style="kisa"
            shirt="#0284c7"
            look={-1}
            front={
              <g>
                {/* gözlük kaskı alına itilmiş */}
                <rect x="-20" y="-16" width="40" height="5" rx="2.5" fill="#334155" />
                <circle cx="-9" cy="-14" r="6.5" fill="#f97316" stroke="#334155" strokeWidth="2.5" />
                <circle cx="9" cy="-14" r="6.5" fill="#f97316" stroke="#334155" strokeWidth="2.5" />
                <circle cx="-11" cy="-16" r="2" fill="#fff" opacity="0.7" />
                <circle cx="7" cy="-16" r="2" fill="#fff" opacity="0.7" />
                {/* kulaklık + mikrofon */}
                <path d="M-23 -2 C-24 -26 24 -26 23 -2" fill="none" stroke="#334155" strokeWidth="3" />
                <rect x="-27" y="-4" width="7" height="12" rx="3" fill="#334155" />
                <path d="M-24 8 C-22 16 -14 18 -8 17" fill="none" stroke="#334155" strokeWidth="2" />
                <circle cx="-7" cy="17" r="2.2" fill="#334155" />
                {/* gömlekte kırlangıç */}
                <path d="M0 46 C-2 47 -7 45 -11 43 C-8 47 -5 49 -2 50 L-3 55 L0 52 L3 55 L2 50 C5 49 8 47 11 43 C7 45 2 47 0 46 Z" fill="#fff" />
              </g>
            }
          />
        </>
      );
    case 'mavi-ay':
      return (
        <>
          <path d="M70 12 A26 26 0 1 0 98 46 A20 20 0 1 1 70 12 Z" fill="#93c5fd" opacity="0.9" />
          <circle cx="24" cy="20" r="2" fill="#fff" />
          <circle cx="100" cy="64" r="1.6" fill="#fff" />
          <Kid x={38} y={66} s={0.8} skin="#f1c7a3" hair="#3f2a1d" style="kisa" shirt="#4338ca" look={1} />
          <Kid x={84} y={68} s={0.78} skin="#f5d0b0" hair="#6b3a1d" style="oruk" shirt="#2563eb" look={-1} />
        </>
      );
    case 'icat':
      return (
        <>
          {/* kalkan */}
          <path d="M60 8 L92 18 L92 44 C92 64 76 76 60 82 C44 76 28 64 28 44 L28 18 Z" fill={`url(#shield-${uid})`} opacity="0.55" />
          <Kid
            x={36}
            y={66}
            s={0.8}
            skin="#d9a27a"
            hair="#111827"
            style="kivircik"
            shirt="#0f766e"
            look={1}
            front={
              <g>
                <rect x="-20" y="-14" width="40" height="5" rx="2.5" fill="#475569" />
                <rect x="-16" y="-18" width="12" height="9" rx="3" fill="#22d3ee" stroke="#475569" strokeWidth="2" />
                <rect x="4" y="-18" width="12" height="9" rx="3" fill="#22d3ee" stroke="#475569" strokeWidth="2" />
              </g>
            }
          />
          <Kid
            x={86}
            y={68}
            s={0.78}
            skin="#f2c49b"
            hair="#f59e0b"
            style="kep"
            shirt="#ea580c"
            look={-1}
            front={
              <g transform="translate(26 40) rotate(-30)">
                {/* İngiliz anahtarı */}
                <rect x="-2.5" y="-4" width="5" height="22" rx="2" fill="#94a3b8" />
                <path d="M-7 -10 A7 7 0 1 0 7 -10 L3 -10 L3 -4 L-3 -4 L-3 -10 Z" fill="#94a3b8" />
              </g>
            }
          />
        </>
      );
    case 'tikir':
      return (
        <g transform="translate(60 64)">
          {/* anten */}
          <path d="M0 -40 V-52" stroke="#475569" strokeWidth="3" />
          <circle cx="0" cy="-54" r="5" fill="#f43f5e" className="animate-twinkle" />
          {/* baş: teneke kutu */}
          <rect x="-28" y="-42" width="56" height="44" rx="12" fill="#cbd5e1" stroke="#475569" strokeWidth="3" />
          <rect x="-22" y="-34" width="44" height="22" rx="8" fill="#0f172a" />
          <circle cx="-10" cy="-23" r="6" fill="#67e8f9" />
          <circle cx="10" cy="-23" r="6" fill="#67e8f9" />
          <circle cx="-8" cy="-25" r="2" fill="#fff" />
          <circle cx="12" cy="-25" r="2" fill="#fff" />
          {/* radyo ızgarası ağız */}
          {[-12, -6, 0, 6, 12].map((x) => (
            <rect key={x} x={x - 1.5} y="-8" width="3" height="7" rx="1.5" fill="#64748b" />
          ))}
          <circle cx="-30" cy="-20" r="5" fill="#f59e0b" stroke="#475569" strokeWidth="2" />
          <circle cx="30" cy="-20" r="5" fill="#f59e0b" stroke="#475569" strokeWidth="2" />
          {/* gövde */}
          <rect x="-24" y="4" width="48" height="40" rx="10" fill="#94a3b8" stroke="#475569" strokeWidth="3" />
          <circle cx="-8" cy="20" r="8" fill="#fde68a" stroke="#475569" strokeWidth="2" />
          <path d="M-8 20 L-4 15" stroke="#b45309" strokeWidth="2" strokeLinecap="round" />
          <path d="M6 14 H16 M6 20 H16 M6 26 H16" stroke="#475569" strokeWidth="2.5" strokeLinecap="round" />
          {/* kalp yaması */}
          <path d="M0 38 C-6 32 -12 36 -8 41 L0 46 L8 41 C12 36 6 32 0 38 Z" fill="#f43f5e" transform="translate(0 -6) scale(0.7)" />
        </g>
      );
    case 'defne':
      return (
        <>
          <Kid
            x={52}
            y={60}
            skin="#f4cba5"
            hair="#7c2d12"
            style="oruk"
            shirt="#db2777"
            look={1}
            front={
              <g>
                {/* büyüteç */}
                <g transform="translate(26 30) rotate(-25)">
                  <rect x="-2.5" y="8" width="5" height="18" rx="2" fill="#78350f" />
                  <circle cx="0" cy="0" r="10" fill="#bae6fd" fillOpacity="0.6" stroke="#f59e0b" strokeWidth="3.5" />
                  <path d="M-4 -4 A6 6 0 0 1 2 -6" stroke="#fff" strokeWidth="2" fill="none" />
                </g>
              </g>
            }
          />
          {/* beyaz kedi Pamuk */}
          <g transform="translate(92 92)">
            <ellipse cx="0" cy="10" rx="14" ry="10" fill="#fff" stroke="#cbd5e1" strokeWidth="1.5" />
            <circle cx="0" cy="-6" r="11" fill="#fff" stroke="#cbd5e1" strokeWidth="1.5" />
            <path d="M-10 -12 L-9 -22 L-3 -15 Z M10 -12 L9 -22 L3 -15 Z" fill="#fff" stroke="#cbd5e1" strokeWidth="1.5" />
            <path d="M-8.5 -18 L-6 -15 M8.5 -18 L6 -15" stroke="#fda4af" strokeWidth="2" />
            <circle cx="-4" cy="-7" r="1.8" fill="#16a34a" />
            <circle cx="4" cy="-7" r="1.8" fill="#16a34a" />
            <path d="M-1.5 -3 L1.5 -3 L0 -1.5 Z" fill="#fb7185" />
            <path d="M-12 -3 H-5 M-12 0 H-5 M12 -3 H5 M12 0 H5" stroke="#94a3b8" strokeWidth="0.8" />
            <path d="M13 12 C22 10 22 0 18 -2" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" />
          </g>
        </>
      );
    case 'deniz':
      return (
        <>
          {/* deniz, martı ve küçük vapur */}
          <path d="M70 26 l4 -3 l4 3 M80 18 l3 -2 l3 2" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" />
          <g transform="translate(92 74)">
            <path d="M-18 0 H18 L13 9 H-13 Z" fill="#fff" stroke="#1e3a8a" strokeWidth="2" />
            <rect x="-10" y="-8" width="18" height="8" rx="2" fill="#fde68a" stroke="#1e3a8a" strokeWidth="1.5" />
            <rect x="2" y="-16" width="5" height="8" fill="#e11d48" />
          </g>
          <Kid
            x={50}
            y={60}
            skin="#e9b98e"
            hair="#3f2a1d"
            style="kisa"
            shirt="#1e3a8a"
            look={1}
            front={
              <g>
                {/* kaptan şapkası */}
                <path d="M-24 -10 C-24 -30 24 -30 24 -10 Z" fill="#fff" stroke="#1e3a8a" strokeWidth="2" />
                <rect x="-25" y="-12" width="50" height="7" rx="3" fill="#1e3a8a" />
                <path d="M-6 -22 L0 -26 L6 -22 L0 -18 Z" fill="#f59e0b" />
                {/* çizgili yaka */}
                <path d="M-18 40 H18 M-20 46 H20 M-22 52 H22" stroke="#fff" strokeWidth="2.5" />
                <path d="M-8 33 L0 44 L8 33" fill="#e11d48" />
              </g>
            }
          />
          <path d="M0 104 Q15 98 30 104 T60 104 T90 104 T120 104 V120 H0 Z" fill="#38bdf8" opacity="0.85" />
        </>
      );
    case 'efe':
      return (
        <>
          {/* şimşekler */}
          <path d="M20 14 L28 14 L22 26 L30 26 L16 44 L20 30 L12 30 Z" fill="#fde047" opacity="0.9" />
          <path d="M96 20 L103 20 L98 30 L105 30 L93 45 L96 34 L90 34 Z" fill="#fde047" opacity="0.9" />
          <Kid
            x={60}
            y={60}
            skin="#eab68c"
            hair="#1c1917"
            style="kirpi"
            shirt="#dc2626"
            look={0}
            extra={<path d="M-24 34 C-40 50 -44 70 -36 80 L36 80 C44 70 40 50 24 34 Z" fill="#facc15" />}
            front={
              <g>
                {/* şimşek desenli atkı */}
                <path d="M-14 30 C-6 36 6 36 14 30 L16 36 C6 42 -6 42 -16 36 Z" fill="#facc15" stroke="#a16207" strokeWidth="1.5" />
                <path d="M-2 38 L4 38 L0 44 L5 44 L-3 54 L-1 46 L-5 46 Z" fill="#fde047" stroke="#a16207" strokeWidth="1" />
                {/* gözde şimşek maskesi */}
                <path d="M-18 -2 C-10 -7 10 -7 18 -2 L16 5 C8 2 -8 2 -16 5 Z" fill="#1e3a8a" opacity="0.85" />
                <ellipse cx="-8" cy="1.5" rx="3.5" ry="3" fill="#fff" />
                <ellipse cx="8" cy="1.5" rx="3.5" ry="3" fill="#fff" />
                <circle cx="-8" cy="1.8" r="1.8" fill="#1e293b" />
                <circle cx="8" cy="1.8" r="1.8" fill="#1e293b" />
                {/* mıknatıs eldiven */}
                <g transform="translate(30 40) rotate(-20)">
                  <path d="M-8 -10 V2 A8 8 0 0 0 8 2 V-10 H3 V2 A3 3 0 0 1 -3 2 V-10 Z" fill="#dc2626" />
                  <rect x="-8" y="-14" width="5" height="4" fill="#e5e7eb" />
                  <rect x="3" y="-14" width="5" height="4" fill="#e5e7eb" />
                </g>
              </g>
            }
          />
        </>
      );
    case 'ada':
      return (
        <>
          {/* buz kristalleri */}
          {[
            [22, 24],
            [98, 30],
            [100, 92],
          ].map(([x, y]) => (
            <g key={x} transform={`translate(${x} ${y})`} stroke="#ecfeff" strokeWidth="2" strokeLinecap="round">
              <path d="M0 -7 V7 M-6 -3.5 L6 3.5 M-6 3.5 L6 -3.5" />
            </g>
          ))}
          <Kid
            x={56}
            y={60}
            skin="#f3c9a5"
            hair="#7c2d12"
            style="atkuyrugu"
            shirt="#0891b2"
            look={1}
            front={
              <g>
                {/* mucit gözlüğü */}
                <rect x="-20" y="-14" width="40" height="5" rx="2.5" fill="#334155" />
                <circle cx="-9" cy="-12" r="6" fill="#a5f3fc" stroke="#334155" strokeWidth="2.5" />
                <circle cx="9" cy="-12" r="6" fill="#a5f3fc" stroke="#334155" strokeWidth="2.5" />
                {/* yakada şimşek */}
                <path d="M-2 40 L4 40 L0 46 L5 46 L-3 56 L-1 48 L-5 48 Z" fill="#fde047" />
                {/* buz ışını tabancası */}
                <g transform="translate(30 38) rotate(-15)">
                  <rect x="-6" y="-4" width="20" height="8" rx="3" fill="#e2e8f0" stroke="#334155" strokeWidth="1.5" />
                  <rect x="-4" y="3" width="5" height="9" rx="2" fill="#334155" />
                  <circle cx="16" cy="0" r="4" fill="#67e8f9" />
                  <path d="M20 0 H32" stroke="#a5f3fc" strokeWidth="3" strokeLinecap="round" strokeDasharray="3 3" />
                </g>
              </g>
            }
          />
        </>
      );
    case 'bilge':
      return (
        <g transform="translate(60 64)">
          {/* gövde */}
          <ellipse cx="0" cy="12" rx="32" ry="36" fill="#a16207" />
          <ellipse cx="0" cy="20" rx="20" ry="24" fill="#fde68a" />
          {[8, 16, 24, 32].map((y) => (
            <path key={y} d={`M-8 ${y} q4 4 8 0 q4 4 8 0`} stroke="#ca8a04" strokeWidth="1.6" fill="none" />
          ))}
          {/* kulak tüyleri */}
          <path d="M-26 -20 L-30 -40 L-14 -28 Z M26 -20 L30 -40 L14 -28 Z" fill="#854d0e" />
          {/* gözler + gözlük */}
          <circle cx="-12" cy="-12" r="11" fill="#fff" />
          <circle cx="12" cy="-12" r="11" fill="#fff" />
          <circle cx="-11" cy="-11" r="5.5" fill="#1e293b" />
          <circle cx="11" cy="-11" r="5.5" fill="#1e293b" />
          <circle cx="-9.5" cy="-13" r="1.8" fill="#fff" />
          <circle cx="12.5" cy="-13" r="1.8" fill="#fff" />
          <circle cx="-12" cy="-12" r="12.5" fill="none" stroke="#7c3aed" strokeWidth="2.5" />
          <circle cx="12" cy="-12" r="12.5" fill="none" stroke="#7c3aed" strokeWidth="2.5" />
          <path d="M0 -12 H0.1" stroke="#7c3aed" strokeWidth="3" />
          <path d="M-4 0 L0 7 L4 0 Z" fill="#f59e0b" />
          {/* kitap */}
          <g transform="translate(0 40)">
            <path d="M-24 -6 L0 -2 L24 -6 V10 L0 14 L-24 10 Z" fill="#7c3aed" />
            <path d="M-21 -4 L-1 0 V12 L-21 8 Z M21 -4 L1 0 V12 L21 8 Z" fill="#fff" />
          </g>
          {/* ay */}
          <path d="M36 -44 A10 10 0 1 0 46 -32 A8 8 0 1 1 36 -44 Z" fill="#fef08a" />
        </g>
      );
  }
}

const BG: Record<AvatarKind, [string, string]> = {
  iskender: ['#fde68a', '#f97316'],
  yigit: ['#bae6fd', '#0ea5e9'],
  'mavi-ay': ['#c7d2fe', '#312e81'],
  icat: ['#99f6e4', '#0f766e'],
  tikir: ['#e2e8f0', '#64748b'],
  defne: ['#fce7f3', '#db2777'],
  deniz: ['#e0f2fe', '#0369a1'],
  bilge: ['#ddd6fe', '#3b0764'],
  efe: ['#fef9c3', '#dc2626'],
  ada: ['#cffafe', '#0e7490'],
};

interface Props {
  kind: AvatarKind;
  size?: number;
  locked?: boolean;
  className?: string;
}

export function HeroAvatar({ kind, size = 96, locked, className = '' }: Props) {
  const uid = useId().replace(/:/g, '');
  const [a, b] = BG[kind];
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} className={className} role="img" aria-hidden>
      <defs>
        <radialGradient id={`bg-${uid}`} cx="50%" cy="35%" r="75%">
          <stop offset="0%" stopColor={a} />
          <stop offset="100%" stopColor={b} />
        </radialGradient>
        <linearGradient id={`shield-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#5eead4" />
          <stop offset="100%" stopColor="#0f766e" />
        </linearGradient>
        <clipPath id={`clip-${uid}`}>
          <circle cx="60" cy="60" r="58" />
        </clipPath>
      </defs>
      <circle cx="60" cy="60" r="58" fill={`url(#bg-${uid})`} />
      <g clipPath={`url(#clip-${uid})`} style={locked ? { filter: 'grayscale(1) brightness(0.35)' } : undefined}>
        <Scene kind={kind} uid={uid} />
      </g>
      <circle cx="60" cy="60" r="57" fill="none" stroke={locked ? '#94a3b8' : '#fff'} strokeWidth="3" />
      {locked && (
        <g transform="translate(60 62)">
          <circle r="16" fill="#475569" />
          <rect x="-8" y="-3" width="16" height="12" rx="2" fill="#fff" />
          <path d="M-5 -3 V-7 A5 5 0 0 1 5 -7 V-3" fill="none" stroke="#fff" strokeWidth="2.6" />
        </g>
      )}
    </svg>
  );
}
