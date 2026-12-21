import { C, D, E, G, INK, K, L, P, R, T, git, govde, iliski, kalp, kirp, kose, kupler, kutu, matris, s, sek, soru, sutunlar, ucgen, yaz, type Ham } from '../../lib/ciz.ts';
import { cilek, elma } from './k1.ts';

const SIYAH = '#111827';
const KIRMIZI = '#ef4444';
const TURUNCU = '#fb923c';
const MOR = '#7c3aed';
const PEMBE = '#ec4899';
const SARI = '#facc15';
const CAM = '#bae6fd';
const orta = (ic: string, r = 0) => G(50, 50, ic, { r });

/* 1: pencere sayısı = nokta sayısı */
const boncuk = (x: number, ic: string, v: number[]) => G(x, 0, E(60, 86, 52, 74, '#fff', K(SIYAH, 4)) + G(60, 86, ic) + v.map((a) => C(60 + Math.cos((a * Math.PI) / 180) * 52, 86 + Math.sin((a * Math.PI) / 180) * 74, 11, '#1d4ed8')).join(''));
const ucak =
  D('M-40 4 C-40 -10 -20 -12 0 -12 L26 -12 L38 -26 L42 -26 L40 -4 C36 8 10 14 -16 14 C-32 14 -40 12 -40 4Z', '#a5b4fc', K('#3730a3', 2)) + D('M-4 6 L18 6 L6 30 L-4 30Z', '#f43f5e', K('#9f1239', 2)) + [-28, -17, -6, 5, 16].map((x) => C(x, -2, 4, SARI, K('#3730a3', 1.5))).join('');
const ev = R(-26, -6, 52, 38, '#fecdd3', K('#9f1239', 2)) + P('-34,-4 0,-34 34,-4', '#b45309', K('#7c2d12', 2)) + C(0, -15, 6, CAM, K('#7c2d12', 2)) + [-20, 8].map((x) => R(x, 0, 12, 12, CAM, K('#7c2d12', 2))).join('') + R(-6, 14, 12, 18, '#7c2d12');
const otobus = R(-42, -18, 84, 34, SARI, `rx="6" ${K('#92400e', 2)}`) + [0, 1, 2, 3, 4, 5, 6].map((i) => R(-39 + i * 11.2, -12, 9, 11, CAM, K('#92400e', 1.2))).join('') + L(-42, 5, 42, 5, 3, '#92400e') + [-24, 24].map((x) => C(x, 17, 8, SIYAH) + C(x, 17, 3, '#e2e8f0')).join('');
const araba3 = D('M8 66 L12 48 L24 46 C34 26 72 26 80 46 L92 50 L94 66Z', KIRMIZI, K('#7f1d1d', 3)) + D('M30 46 C34 36 40 34 44 34 L44 46Z M48 34 L60 34 L60 46 L48 46Z M64 34 C70 36 72 40 74 46 L64 46Z', CAM, K('#7f1d1d', 1.5)) + [28, 74].map((x) => C(x, 68, 10, SIYAH) + C(x, 68, 4, '#e2e8f0')).join('');
const tren =
  R(8, 46, 58, 24, '#16a34a', K('#14532d', 2.5)) + R(58, 22, 32, 48, '#0ea5e9', K('#0c4a6e', 2.5)) + R(54, 16, 40, 8, SARI, K('#92400e', 2)) + [63, 77].map((x) => R(x, 32, 9, 13, '#fff', K('#0c4a6e', 2))).join('') + D('M16 46 L16 28 L12 20 L28 20 L24 28 L24 46Z', '#f97316', K('#7c2d12', 2)) + [20, 42].map((x) => C(x, 74, 8, SIYAH) + C(x, 74, 3, '#e2e8f0')).join('') + C(76, 72, 11, '#b91c1c', K('#7f1d1d', 2)) + C(76, 72, 4, SARI);
const bisiklet = [24, 76].map((x) => C(x, 66, 17, 'none', K(SIYAH, 4)) + C(x, 66, 3)).join('') + D('M24 66 L40 40 L66 40 L76 66 M40 40 L50 66 L66 40 M24 66 L50 66 M66 40 L62 26 L74 24 M40 40 L37 32 M30 31 L44 31', 'none', K('#0f766e', 4.5));
const kepce =
  R(24, 70, 56, 16, '#475569', 'rx="8"') + [34, 47, 60, 71].map((x) => C(x, 78, 4.5, '#cbd5e1')).join('') + D('M36 68 L36 46 L52 46 L52 26 L76 26 L84 68Z', '#f59e0b', K('#92400e', 2.5)) + R(56, 31, 16, 17, CAM, K('#92400e', 2)) + D('M42 50 L26 18 L10 40', 'none', K('#f59e0b', 7)) + D('M2 40 L18 40 L16 56 L6 54Z', '#92400e');

/* 2 */
const DIS2 = { daire: C(50, 50, 36, PEMBE), kare: R(18, 18, 64, 64, TURUNCU), ucgen: G(50, 55, ucgen(44, MOR)) };
const gunes = Array.from({ length: 10 }, (_, i) => G(0, 0, L(0, -11, 0, -17, 2.5, '#fde047'), { r: i * 36 })).join('') + C(0, 0, 9, '#67e8f9');
const papatya = Array.from({ length: 7 }, (_, i) => G(0, 0, E(0, -9, 4, 7, '#fff'), { r: (i * 360) / 7 })).join('') + C(0, 0, 4.5, '#fbbf24');
const ay = (c: string) => D('M4 -15 C-8 -15 -15 -6 -14 3 C-13 14 0 19 11 11 C-1 10 -6 -4 4 -15Z', c);
const ic2 = (d: keyof typeof DIS2, i: string) => DIS2[d] + G(50, d === 'ucgen' ? 58 : 50, i);

/* 3 */
const kare3 = (x: number, y: number, yon: '/' | '\\' | '' | 'x' | '|', k = 36) =>
  R(x, y, k, k, KIRMIZI, K(SIYAH, 2.5)) + (yon.match(/[/x]/) ? L(x, y + k, x + k, y, 2.5, SIYAH, '') : '') + (yon.match(/[\\x]/) ? L(x, y, x + k, y + k, 2.5, SIYAH, '') : '') + (yon === '|' ? L(x + k / 2, y, x + k / 2, y + k, 2.5, SIYAH, '') : '');
const kule = (a: Parameters<typeof kare3>[2], b: Parameters<typeof kare3>[2], ad: string) => sek(kare3(28, 6, a, 44) + kare3(28, 50, b, 44), ad);

/* 4 */
const basak = (r: number, x: number) => G(x, 86, L(0, 0, 0, -44, 3, '#a16207') + [0, 1, 2, 3].map((i) => E(-5, -44 - i * 8, 4, 6, '#eab308', K('#a16207', 1)) + E(5, -44 - i * 8, 4, 6, '#eab308', K('#a16207', 1))).join('') + E(0, -78, 4, 7, '#eab308', K('#a16207', 1)), { r });
const bugday = basak(-14, 44) + basak(12, 58);
const tarla = P('8,62 50,42 92,62 50,86', '#92400e', K('#451a03', 2)) + [[30, 62], [42, 56], [54, 50], [42, 68], [54, 62], [66, 56], [54, 74], [66, 68], [78, 62]].map(([x, y]) => D(`M${x} ${y} C${x - 6} ${y - 10} ${x - 7} ${y - 16} ${x - 6} ${y - 22} M${x} ${y} L${x} ${y - 26} M${x} ${y} C${x + 6} ${y - 10} ${x + 7} ${y - 16} ${x + 6} ${y - 22}`, 'none', K('#22c55e', 3))).join('');
const musluk = D('M20 30 L58 30 C72 30 74 40 74 52 L60 52 C60 46 58 44 52 44 L20 44Z', '#94a3b8', K('#334155', 2.5)) + R(14, 24, 8, 26, '#64748b', K('#334155', 2)) + R(38, 18, 8, 12, '#64748b') + R(28, 12, 28, 7, '#64748b', 'rx="3"') + D('M67 58 L67 74', 'none', K('#38bdf8', 7)) + D('M67 78 C74 86 73 94 67 94 C61 94 60 86 67 78Z', '#38bdf8');
const dag = P('4,84 36,26 58,62 70,42 96,84', '#a8a29e', K('#57534e', 2.5)) + P('36,26 26,44 34,40 40,48 46,42', '#fff') + P('70,42 63,54 70,51 77,54', '#fff');
const sehir = [[8, 40, 18], [28, 20, 20], [50, 50, 16], [68, 30, 22]].map(([x, y, w], i) => R(x, y, w, 86 - y, ['#fb923c', '#60a5fa', '#f472b6', '#a78bfa'][i], K('#334155', 2)) + Array.from({ length: Math.floor((80 - y) / 12) }, (_, k) => [0.2, 0.6].map((f) => R(x + w * f, y + 6 + k * 12, 4, 6, '#fef9c3')).join('')).join('')).join('') + L(4, 86, 96, 86, 3, '#334155');
const gol = E(50, 58, 44, 28, '#65a30d') + D('M18 58 C22 40 46 46 56 40 C76 36 88 52 80 64 C70 78 36 78 24 70 C18 66 16 62 18 58Z', '#38bdf8', K('#0369a1', 2)) + D('M32 56 L46 56 M50 64 L68 64 M58 52 L70 52', 'none', K('#fff', 2.5)) + D('M14 56 L12 36 M19 52 L20 32 M88 52 L90 34', 'none', K('#166534', 3));
const col = R(4, 14, 92, 72, '#fef3c7', 'rx="6"') + C(28, 32, 10, '#f59e0b') + D('M4 66 C24 46 44 52 56 62 C68 50 84 50 96 58 L96 80 C96 84 94 86 90 86 L10 86 C6 86 4 84 4 80Z', '#fbbf24') + D('M70 74 L70 44 M70 60 L60 60 L60 50 M70 56 L80 56 L80 46', 'none', K('#15803d', 6));

/* 5: dört kanat, sırayla kapanır: üst, sağ, sol, alt */
const acik5 = (ust: string, sag: string, sol: string, alt: string, orta5: string) => P('36,36 50,0 64,36', ust) + P('64,36 100,50 64,64', sag) + P('36,36 0,50 36,64', sol) + P('36,64 50,100 64,64', alt) + R(36, 36, 28, 28, orta5);
type Yon = 'ust' | 'sag' | 'sol' | 'alt';
const KANAT: Record<Yon, string> = { ust: '0,0 50,86 100,0', sag: '100,0 14,50 100,100', sol: '0,0 86,50 0,100', alt: '0,100 50,14 100,100' };
const kapali = (sira: [Yon, string][], zemin: string) => R(0, 0, 100, 100, zemin) + sira.map(([y, c]) => P(KANAT[y], c, K('#fff', 1.5))).join('') + R(0, 0, 100, 100, 'none', K(INK, 2));
const LIM = '#84cc16';
const EFL = '#6d28d9';
const FUS = '#e879f9';
const BORDO = '#b91c1c';

/* 6: ok ve iki yıldız */
const alti = P(kose(6, 13, 0.62), '#dc2626');
const cok = P(kose(14, 13, 0.72), '#dc2626');
/** Yukarı bakan ok; solunda ve sağında birer yıldız */
const ok6 = (solY: string, sagY: string, r: number) => orta(P('0,-34 34,2 16,2 16,34 -16,34 -16,2 -34,2', TURUNCU) + G(-31, 17, solY, { r: -r }) + G(31, 17, sagY, { r: -r }), r);

/* 7 */
const YSR = '#a3e635';
const d7 = (c: string, r = 34) => C(50, 50, r, c);
const k7 = (c: string, r = 32) => R(50 - r, 50 - r, 2 * r, 2 * r, c);

/* 8: terazi */
const kavun = C(0, 0, 25, '#fbbf24', K('#a16207', 2)) + kirp(C(0, 0, 25), [-18, -9, 0, 9, 18].map((v) => L(v - 14, -26, v + 14, 26, 1.2, '#fef3c7') + L(v + 14, -26, v - 14, 26, 1.2, '#fef3c7')).join('')) + L(0, -25, 4, -33, 4, '#4d7c0f');
const terazi = (x: number, y: number, yuk: string) => G(x, y, L(85, 72, 85, 96, 6, '#334155') + R(55, 96, 60, 6, '#65a30d', 'rx="3"') + D('M24 76 Q85 60 146 76', 'none', K('#65a30d', 6)) + [24, 146].map((c) => D(`M${c - 30} 62 L${c + 30} 62 Q${c + 22} 76 ${c} 76 Q${c - 22} 76 ${c - 30} 62Z`, SARI, K('#a16207', 2))).join('') + yuk);
const cl = (x: number, y: number, k = 0.42) => G(x, y, cilek, { s: k });
const el8 = (x: number) => G(x, 44, elma, { s: 0.62 });
const yigin = (n: number) => {
  const taban = n === 7 ? 4 : n === 8 ? 4 : n === 9 ? 4 : 5;
  const sira = n === 7 ? [taban, 3] : n === 8 ? [4, 3, 1] : n === 9 ? [4, 3, 2] : [4, 3, 2, 1];
  return sek(sira.map((k, i) => Array.from({ length: k }, (_, j) => cl(50 + (j - (k - 1) / 2) * 23, 82 - i * 21, 0.4)).join('')).join(''), `${n} çilek`);
};

/* 9: delikli sayfa */
const Y9 = [
  P(kose(4, 15, 0.16), SIYAH) + [0, 90, 180, 270].map((r) => G(0, 0, C(0, -14, 2.6, SIYAH), { r })).join(''),
  P(kose(4, 15, 0.42), SIYAH),
  P(kose(8, 15, 0.45), SIYAH),
  P(kose(5, 15, 0.45), SIYAH),
  [0, 60, 120].map((r) => G(0, 0, L(0, -14, 0, 14, 3, SIYAH), { r })).join(''),
  P(kose(5, 13, 0.45), '#fff', K(SIYAH, 2.5)),
];
const KRM = '#f43f5e';
const serit = (x: number) => Array.from({ length: 8 }, (_, i) => R(x, 5 + i * 9.4, 5, 5, '#fff')).join('');
const S9 = [30, 62, 94];
/** Kapanmış sayfa: sol üst, sağ üst, sol alt delikten görünenler */
const kapali9 = (a: string, b: string, c: string) => R(0, 0, 116, 82, KRM, 'rx="4"') + serit(4) + ([[30, 24, a], [94, 24, b], [30, 58, c]] as [number, number, string][]).map(([x, y, g]) => C(x, y, 17, '#fff') + G(x, y, g)).join('');

/* 11: kalpli tablo */
type K11 = [string, number];
const tablo11 = (v: K11[]) => v.map(([c, r], i) => G((i % 3) * 52, Math.floor(i / 3) * 52, R(2, 2, 48, 48, '#99f6e4', `rx="6" ${K(SIYAH, 3)}`) + G(26, 26, kalp(14, c, K(SIYAH, 5)), { r }))).join('');
const PB: K11 = [FUS, 0];
const SR: K11 = ['#fde047', 180];
const EF: K11 = ['#8b5cf6', 90];
const YS: K11 = ['#22c55e', 45];
const MV: K11 = ['#38bdf8', 225];
const TR: K11 = ['#f97316', 270];
const ters = ([c, r]: K11): K11 => [c, (r + 180) % 360];

/* 12: renk şifresi */
const RENK12: Record<string, string> = { S: '#22d3ee', A: '#4ade80', L: '#d9f99d', T: '#15803d', I: '#94a3b8', K: '#052e16' };
const RENK12_AD: Record<string, string> = { A: 'parlak yeşil', L: 'açık yeşil', T: 'yeşil', K: 'çok koyu yeşil' };
const kod12 = (v: string) => sek([...v].map((h, i) => R(3 + i * 33, 3, 27, 40, RENK12[h], `rx="5" ${K(INK, 1.5)}`)).join(''), [...v].map((h) => RENK12_AD[h]).join(', '), 165, 46);

/* 13: kenara bağlı parçalar; ic = içeride */
type Nk = [number, number];
const kenar13 = (p: Nk, q: Nk, pts: Nk[], ice: boolean, renk: string) => {
  const [dx, dy] = [q[0] - p[0], q[1] - p[1]];
  const y = ice ? -1 : 1;
  // köşeler saat yönünde; dışarı = (dy, -dx)
  return P(pts.map(([u, v]) => `${(p[0] + dx * u + dy * v * y).toFixed(1)},${(p[1] + dy * u - dx * v * y).toFixed(1)}`).join(' '), renk);
};
const KANAT13: Nk[] = [[0, 0], [0, 0.72], [0.08, 0.7], [0.16, 0.6], [0.24, 0.42], [0.36, 0.3], [0.6, 0.26], [0.8, 0.2], [0.92, 0.1], [1, 0]];
const UCG13: Nk[] = [[0, 0], [0.62, 0.62], [1, 0]];
const hex13 = (don: number, siyah: [number, boolean], mavi1: boolean, mavi2: boolean) => {
  const k = kose(6, 32).split(' ').map((p) => p.split(',').map(Number) as Nk);
  const e = (i: number, pts: Nk[], ice: boolean, renk: string) => kenar13(k[i], k[(i + 1) % 6], pts, ice, renk);
  // kenarlar: 0 sağ üst, 1 sağ, 2 sağ alt, 3 sol alt, 4 sol, 5 sol üst
  return G(50, 50, P(kose(6, 32), '#d8b4fe', K(MOR, 1.5)) + e(4, KANAT13, mavi2, '#1d4ed8') + e(1, KANAT13, mavi1, '#1d4ed8') + e(siyah[0], UCG13, siyah[1], SIYAH), { r: don, s: 0.9 });
};
const kare13 = (ice: boolean) =>
  R(28, 28, 46, 46, '#fda4af', K('#be123c', 1.5)) + (ice ? D('M28 30 L62 30 C56 34 54 36 50 42 C44 52 36 52 28 52Z M74 72 L40 72 C46 68 48 66 52 60 C58 50 66 50 74 50Z', '#16a34a') : D('M28 30 L-2 30 C4 34 6 36 10 42 C14 52 20 52 28 52Z M74 72 L104 72 C98 68 96 66 92 60 C88 50 82 50 74 50Z', '#16a34a')) + (ice ? C(80, 22, 9, SIYAH) : C(68, 34, 9, SIYAH));

/* 14: dart tahtası */
const dart = C(90, 90, 86, '#dc2626', K('#7f1d1d', 3)) + C(90, 90, 62, '#fff') + C(90, 90, 40, '#dc2626') + C(90, 90, 28, '#fff') + C(90, 90, 18, '#dc2626') + T(90, 91, 12, 20, '#fff') + ([[17, 90, 8, '#fff'], [163, 90, 2, '#fff'], [54, 54, 1, INK], [126, 54, 7, INK], [54, 126, 6, INK], [126, 126, 5, INK]] as [number, number, number, string][]).map(([x, y, v, c]) => T(x, y, v, 22, c)).join('');

/* 15: patlıcan aşçılar */
type Yuz = 'uzgun' | 'dil' | 'saskin' | 'gulen';
const patlican = (y: Yuz) =>
  C(66, 14, 8, '#fff', K(INK, 2)) + C(78, 12, 8, '#fff', K(INK, 2)) + C(86, 19, 7, '#fff', K(INK, 2)) + P('64,20 88,24 82,34 64,30', '#fff', K(INK, 2)) + D('M62 34 C50 36 46 44 40 52 C28 64 22 76 30 88 C40 100 68 98 74 82 C78 70 70 60 74 46 C76 38 72 34 62 34Z', '#6b21a8', K('#3b0764', 2)) + D('M56 34 L84 36 L74 46 L66 40 L58 46Z', '#65a30d') +
  C(44, 66, 6, '#fff') + C(60, 66, 6, '#fff') + (y === 'saskin' ? C(44, 63, 2.6) + C(60, 63, 2.6) : C(45, 67, 2.8) + C(59, 67, 2.8)) +
  { uzgun: D('M44 84 Q51 77 58 84', 'none', K('#fff', 3)), dil: D('M42 77 Q51 92 61 77Z', '#fff') + E(52, 84, 4, 4, '#f43f5e'), saskin: E(51, 82, 4.5, 6, '#fda4af', K('#fff', 1.5)), gulen: D('M38 75 L64 75 Q60 92 51 92 Q42 92 38 75Z', '#fff', K('#f43f5e', 2)) }[y];
const YUZ_AD: Record<Yuz, string> = { uzgun: 'üzgün patlıcan', dil: 'dilini çıkaran patlıcan', saskin: 'şaşıran patlıcan', gulen: 'kahkaha atan patlıcan' };

/* 16: meyve yığını ve gölgesi */
const meyveler = ({ golge = false, uzum = 0, cilekVar = true, yaprak = 0 }: { golge?: boolean; uzum?: number; cilekVar?: boolean; yaprak?: 0 | 1 } = {}) => {
  const f = (c: string) => (golge ? SIYAH : c);
  const k = (c: string, w = 1.5) => K(golge ? SIYAH : c, w);
  return (
    [-34, -17, 0, 17, 34].map((r) => G(56, 34, P('-5,0 0,-32 5,0', f('#4d7c0f'), k('#365314', 1)), { r })).join('') + E(56, 54, 17, 24, f('#fbbf24'), k('#92400e')) + (golge ? '' : D('M44 40 L70 66 M40 52 L62 76 M68 40 L42 66 M72 52 L50 76', 'none', K('#92400e', 1.2))) +
    C(86, 56, 17, f('#f97316'), k('#9a3412')) + (yaprak ? G(100, 40, E(0, -7, 4, 9, f('#22c55e')), { r: 35 }) + G(104, 44, E(0, -7, 4, 8, f('#22c55e')), { r: 80 }) : G(82, 40, E(0, -7, 4, 9, f('#22c55e')), { r: -30 }) + G(84, 40, E(0, -6, 3.5, 8, f('#22c55e')), { r: 15 })) +
    C(28, 60, 15, f('#e11d48'), k('#881337')) + P('22,46 24,38 28,43 32,38 34,46', f('#e11d48'), k('#881337')) +
    D('M40 66 C56 76 76 70 80 58 L86 60 C86 78 64 92 44 82Z', f('#facc15'), k('#a16207')) +
    [[0, 0], [9, 0], [18, 0], [4, 7], [13, 7], [22, 7], [9, 14], [18, 14], [14, 21]].map(([x, y]) => C(18 + uzum + x, 74 + y, 5.2, f('#9333ea'), k('#581c87', 1))).join('') +
    (cilekVar ? G(76, 88, cilekGolge(golge), { s: 0.6 }) : '')
  );
};
const cilekGolge = (g: boolean) => (g ? D('M0 32 C-24 18 -30 -6 -20 -14 C-10 -20 10 -20 20 -14 C30 -6 24 18 0 32Z M-18 -16 L0 -26 L18 -16Z', SIYAH) : cilek);

/* 17: 3 ve roket */
const uc17 = D('M22 28 C34 2 80 8 74 34 C70 48 56 49 46 49 C60 49 80 52 77 74 C72 100 30 100 18 78', 'none', K('#ef4444', 17));
const roket = G(72, 78, D('M0 -30 C12 -20 12 6 7 14 L-7 14 C-12 6 -12 -20 0 -30Z', SARI, K('#92400e', 2)) + D('M0 -30 C5 -26 8 -21 9 -16 L-9 -16 C-8 -21 -5 -26 0 -30Z', '#e11d48') + C(0, -5, 5, CAM, K('#1d4ed8', 2)) + D('M-8 4 L-17 16 L-7 14Z M8 4 L17 16 L7 14Z', '#60a5fa', K('#1d4ed8', 1.5)) + P('-5,15 0,30 5,15', '#f97316'), { r: 45 });
const ayna = (ic: string) => G(100, 0, ic, { sx: -1 });

/* 18 */
const kare18 = (src: string, ad: string) => sek(src.split('/').map((r, i) => [...r].map((c, j) => (c === 'X' ? R(4 + j * 13.2, 22 + i * 13.2, 13.2, 13.2, '#fde047', K('#713f12', 1.4)) : '')).join('')).join(''), ad);

/* 19: tatlı deseni; v: hangi ayrıntı değişti */
const sarmal = (x: number, y: number, r: number) => {
  const pts = Array.from({ length: 49 }, (_, i) => `${(x + Math.cos(i / 4) * (r * i) / 48).toFixed(1)} ${(y + Math.sin(i / 4) * (r * i) / 48).toFixed(1)}`);
  return C(x, y, r + 2, '#fff', K(INK, 2)) + D(`M${pts.join(' L')}`, 'none', K(INK, 1.6));
};
const kurabiye = (x: number, y: number, r: number) => G(x, y, E(0, -5, 17, 9, '#fff', K(INK, 2)) + D('M-17 -1 Q-9 5 0 1 Q9 5 17 -1 L17 4 Q0 14 -17 4Z', '#fff', K(INK, 2)) + D('M-8 -9 L-6 -8 M2 -10 L4 -9 M8 -6 L10 -5', 'none', K(INK, 1.8)), { r });
const sekerleme = (x: number, y: number, r: number) => G(x, y, P('-14,-4 -24,-9 -24,9 -14,4', '#fff', K(INK, 2)) + P('14,-4 24,-9 24,9 14,4', '#fff', K(INK, 2)) + E(0, 0, 15, 9, '#fff', K(INK, 2)) + D('M-7 -8 Q-3 0 -7 8 M1 -9 Q5 0 1 9 M8 -7 Q11 0 8 7', 'none', K(INK, 1.8)), { r });
const top19 = (x: number, y: number, r = 6) => C(x, y, r, '#fff', K(INK, 2));
const desen = (v: '' | 'top' | 'sarmal' | 'kurabiye' = '') =>
  R(0, 0, 170, 170, '#fff') + P('8,34 44,10 60,34', '#fff', K(INK, 2)) + R(8, 34, 52, 16, '#fff', K(INK, 2)) + L(8, 42, 60, 42, 2) + top19(44, 10, 4) +
  D('M78 32 C70 18 84 12 90 6 C98 14 112 16 106 32Z', '#fff', K(INK, 2)) + P('80,34 104,34 100,54 84,54', '#fff', K(INK, 2)) + L(88, 34, 90, 54, 1.6) + L(97, 34, 95, 54, 1.6) + C(140, 26, 18, '#fff', K(INK, 2)) + [[134, 20], [146, 22], [138, 32], [148, 33]].map(([x, y]) => C(x, y, 1.8)).join('') +
  (v === 'sarmal' ? sarmal(44, 76, 9) : L(26, 82, 20, 118, 3) + sarmal(27, 72, 12)) + kurabiye(72, 78, v === 'kurabiye' ? 0 : 38) + sekerleme(48, 114, 48) + top19(84, 108, 8) + (v === 'top' ? D('M80 105 L88 111 M80 111 L88 105', 'none', K(INK, 2)) : '') + top19(98, 86, 5) + L(62, 98, 68, 103, 2.5) + L(94, 100, 100, 96, 2.5) + top19(30, 98, 3) +
  kurabiye(140, 76, -20) + sarmal(136, 116, 13) + L(144, 128, 158, 156, 3) + kurabiye(104, 146, 10) + P('10,140 38,140 34,162 14,162', '#fff', K(INK, 2)) + D('M8 140 C8 126 40 126 40 140Z', '#fff', K(INK, 2)) + sekerleme(72, 150, -15) + top19(118, 104, 4) + top19(160, 100, 4);
const kes19 = (v: Parameters<typeof desen>[0], ad: string) => sek(G(-28, -62, kirp(R(28, 62, 76, 58), desen(v))), ad, 76, 58);

/** Deneme 3 — 20 soru */
export const k3 = (): Ham[] => [
  s('sayma', 'Noktaları ve pencereleri say. Soru işareti yerine hangisi gelmelidir?', govde(494, 172, boncuk(2, ucak, [-90, -45, 60, 95, 130]) + boncuk(126, ev, [-120, -55, 90]) + boncuk(250, otobus, [-140, -90, -40, 35, 70, 110, 145]) + boncuk(374, T(0, 2, '?', 56, '#4f46e5'), [-90, 90])), [sek(araba3, 'üç pencereli araba'), sek(tren, 'iki pencereli tren'), sek(bisiklet, 'penceresiz bisiklet'), sek(kepce, 'bir pencereli iş makinesi')], 'B', 'Mavi nokta sayısı pencere sayısına eşit: uçakta 5, evde 3, otobüste 7. Son çerçevede 2 nokta var; iki pencereli olan tren.'),
  s('matris', 'Soru işareti yerine hangi şekil gelmelidir?', matris([ic2('daire', gunes), ic2('kare', gunes), ic2('ucgen', gunes), ic2('kare', papatya), ic2('ucgen', papatya), ic2('daire', papatya), ic2('ucgen', ay(SIYAH)), null, ic2('kare', ay(SIYAH))]), [sek(ic2('daire', ay(SIYAH)), 'pembe dairenin içinde siyah ay'), sek(ic2('daire', ay('#fff')), 'pembe dairenin içinde beyaz ay'), sek(ic2('daire', papatya), 'pembe dairenin içinde çiçek'), sek(ic2('daire', gunes), 'pembe dairenin içinde güneş')], 'A', 'Her satırda daire, kare ve üçgen birer kez var; içlerindeki resim aynı. Son satırda siyah ay var, daire eksik.'),
  s(
    'butun',
    'İlk şekilden ikinci şekildeki kareler çıkarılıyor. Geriye hangisi kalır?',
    govde(366, 108, kutu(2, 4, 100, kare3(14, 14, '\\') + kare3(50, 14, '/') + kare3(14, 50, '/') + kare3(50, 50, '\\')) + T(117, 54, '−', 34, '#dc2626') + kutu(132, 4, 100, kare3(50, 14, '/') + kare3(14, 50, '/')) + T(248, 54, '=', 34, '#dc2626') + soru(264, 4, 100)),
    [kule('x', 'x', 'ikisi de çarpılı kareler'), kule('/', '', 'üstü çizgili, altı boş kareler'), kule('\\', '\\', 'ikisi de sağa alçalan çizgili kareler'), kule('|', '|', 'ikisi de dik çizgili kareler')],
    'C',
    'Sağa yükselen çizgili iki kare gidince, geriye sağa alçalan çizgili iki kare kalır.',
    'Kaynakta çıkarılan karelerin çizgileri büyük şekildeki yerleriyle uyuşmuyordu; kareler doğru köşelere alındı.',
  ),
  s('sozel', 'Buğday tarlada bulunur. Su nerede bulunur?', iliski(bugday, tarla, musluk), [sek(dag, 'dağ'), sek(sehir, 'şehir'), sek(gol, 'göl'), sek(col, 'çöl')], 'C', 'Buğday tarladan gelir. Su da gölde bulunur.'),
  s(
    'katlama',
    'Kanatlar sırayla kapanıyor: üst, sağ, sol, en son alt. Soru işareti yerine hangisi gelmelidir?',
    govde(
      332,
      196,
      ([[SARI, '#dc2626', '#16a34a', '#38bdf8', SIYAH], ['#c084fc', '#06b6d4', TURUNCU, '#1d4ed8', '#059669'], [SIYAH, EFL, FUS, LIM, BORDO]] as [string, string, string, string, string][])
        .map(([u, sg, sl, a, o], i) => G(4 + i * 112, 2, acik5(u, sg, sl, a, o) + G(50, 104, git(0, 0, 22, '#2563eb'), { r: 90 }) + (i < 2 ? G(19, 130, kapali([['ust', u], ['sag', sg], ['sol', sl], ['alt', a]], o), { s: 0.62 }) : soru(19, 130, 62))))
        .join(''),
    ),
    [
      sek(kapali([['sag', SIYAH], ['ust', EFL], ['sol', LIM], ['alt', FUS]], BORDO), 'en üstte pembe kanat'),
      sek(kapali([['sag', SIYAH], ['ust', FUS], ['alt', EFL], ['sol', LIM]], BORDO), 'yeşil kanat solda'),
      sek(kapali([['ust', SIYAH], ['sag', EFL], ['sol', FUS], ['alt', LIM]], BORDO), 'en üstte alttan kapanan yeşil kanat'),
      sek(kapali([['ust', LIM], ['sag', EFL], ['sol', FUS], ['alt', SIYAH]], BORDO), 'en üstte siyah kanat'),
    ],
    'C',
    'Her kanat kendi tarafında kalır: siyah üstte, mor sağda, pembe solda, yeşil altta. En son alt kanat kapandığı için yeşil en üstte görünür.',
  ),
  s('oruntu', 'Soru işareti yerine hangi şekil gelmelidir?', matris([ok6(alti, cok, 90), ok6(cok, alti, 0), ok6(alti, cok, 270), null], 4, '#fff', 12), [sek(ok6(cok, alti, 180), 'aşağı bakan ok, solunda az uçlu yıldız'), sek(ok6(alti, cok, 0), 'yukarı bakan ok, solunda az uçlu yıldız'), sek(ok6(alti, cok, 180), 'aşağı bakan ok, solunda çok uçlu yıldız'), sek(ok6(cok, alti, 0), 'yukarı bakan ok, solunda çok uçlu yıldız')], 'A', 'Ok her adımda sola doğru çeyrek tur dönüyor: sağ, yukarı, sol, aşağı. Yıldızlar da her adımda yer değiştiriyor. Aşağı bakan okun solunda az uçlu yıldız olur.'),
  s('matris', 'Soru işareti yerine hangi şekil gelmelidir?', matris([d7(YSR), k7(TURUNCU), d7(TURUNCU) + k7(YSR, 17), k7(SARI), d7(PEMBE), null]), [sek(k7(PEMBE) + d7(SARI, 19), 'pembe karenin içinde sarı daire'), sek(d7(PEMBE) + k7(SARI, 17), 'pembe dairenin içinde sarı kare'), sek(k7(SARI) + d7(PEMBE, 19), 'sarı karenin içinde pembe daire'), sek(d7(SARI) + k7(PEMBE, 17), 'sarı dairenin içinde pembe kare')], 'A', 'Birinci şekil dışa, ikinci şekil içe geçiyor ve renklerini değiş tokuş ediyorlar. Kare dışta ve pembe, daire içte ve sarı olur.'),
  s(
    'mantik',
    'Teraziler dengede. Soru işareti yerine kaç çilek gelmelidir?',
    govde(382, 226, terazi(8, 6, el8(24) + cl(134, 50) + cl(158, 50) + cl(146, 34)) + terazi(204, 6, el8(8) + el8(40) + G(146, 36, kavun)) + terazi(106, 120, G(14, 36, kavun) + el8(44) + cl(132, 50) + T(158, 44, '?', 34, '#dc2626'))),
    [8, 9, 10, 7].map(yigin),
    'A',
    'Elma 3 çilek ağırlığında. Kavun 2 elma, yani 6 çilek. Kavun ile elma 9 çilek eder. Sağda 1 çilek zaten var; 8 çilek daha gerekir.',
  ),
  s(
    'katlama',
    'Delikli sayfa öbür sayfanın üstüne kapanınca deliklerden hangi şekiller görünür?',
    govde(400, 110, D('M96 18 Q120 2 142 14', 'none', K('#f97316', 4)) + P('136,6 150,20 132,21', '#f97316') + G(2, 24, R(0, 0, 116, 82, KRM, 'rx="4"') + serit(107) + [[22, 24], [86, 24], [86, 58]].map(([x, y]) => C(x, y, 17, '#fff')).join('')) + G(120, 24, R(0, 0, 116, 82, KRM, 'rx="4"') + serit(4) + Y9.map((g, i) => G(S9[i % 3], i < 3 ? 24 : 58, C(0, 0, 16, '#fff', 'opacity="0.35"') + g)).join('')) + git(244, 65, 30) + G(282, 24, kapali9(...(['', '', ''].map(() => T(0, 1, '?', 22, '#4f46e5')) as [string, string, string])))),
    [sek(kapali9(Y9[3], Y9[2], Y9[0]), 'üstte iki, altta bir yıldız; altta ince yıldız', 116, 82), sek(kapali9(Y9[0], Y9[3], Y9[2]), 'solda ince, sağda beş uçlu, altta sekiz uçlu yıldız', 116, 82), sek(kapali9(Y9[1], Y9[5], Y9[4]), 'ortadaki sütunun yıldızları', 116, 82), sek(kapali9(Y9[0], Y9[2], Y9[3]), 'solda ince, sağda sekiz uçlu, altta beş uçlu yıldız', 116, 82)],
    'D',
    'Sayfa kapanınca sağ ile sol yer değişir. Sağ üst delik birinci yıldıza, sol üst delik üçüncü yıldıza, sağ alt delik sol alttaki yıldıza gelir.',
  ),
  s(
    'sifre',
    'Bir öğrenci adını şifreliyor: her harfin yerine, alfabede ondan bir önceki ve bir sonraki harfi yazıyor. Bu öğrencinin adı nedir?',
    govde(330, 74, ['df', 'ıj', 'vz', 'ln', 'st'].map((v, i) => R(4 + i * 65, 8, 58, 56, '#fce7f3', `rx="12" ${K(PEMBE, 2.5)}`) + T(33 + i * 65, 37, v, 32)).join('')),
    yaz('EYMEN', 'EMİNE', 'YEŞİM', 'ŞEYMA'),
    'C',
    'd ile f arasında e, ı ile j arasında i, v ile z arasında y, l ile n arasında m, s ile t arasında ş var. Harfler e, i, y, m, ş: YEŞİM.',
  ),
  s(
    'uzamsal',
    'Tablo yarım tur dönüp baş aşağı gelirse hangisi olur?',
    govde(158, 106, tablo11([PB, SR, EF, YS, MV, TR])),
    [
      sek(tablo11([TR, MV, YS, EF, SR, PB].map(ters)), 'üstte turuncu, mavi, yeşil; altta mor, sarı, pembe', 158, 106),
      sek(tablo11([TR, SR, YS, EF, MV, PB].map(ters)), 'üstte turuncu, sarı, yeşil; altta mor, mavi, pembe', 158, 106),
      sek(tablo11([PB, MV, YS, EF, SR, TR].map(ters)), 'üstte pembe, mavi, yeşil; altta mor, sarı, turuncu', 158, 106),
      sek(tablo11([TR, MV, EF, YS, SR, PB].map(ters)), 'üstte turuncu, mavi, mor; altta yeşil, sarı, pembe', 158, 106),
    ],
    'A',
    'Yarım tur dönünce son kalp ilk sıraya, ilk kalp son sıraya geçer. Sondan başa oku: turuncu, mavi, yeşil, mor, sarı, pembe.',
  ),
  s(
    'sifre',
    '“TAKLA” kelimesi hangi renklerle yazılır?',
    govde(420, 104, R(1, 1, 418, 102, '#fcd34d', 'rx="10"') + [...'SALATALIK'].map((h, i) => R(9 + i * 45.2, 8, 40, 40, RENK12[h], `rx="6" ${K(INK, 1.5)}`) + R(9 + i * 45.2, 54, 40, 42, '#fff', K(INK, 1.5)) + T(29 + i * 45.2, 76, h, 28)).join('')),
    ['TAKAL', 'KATLA', 'TLKAL', 'TAKLA'].map(kod12),
    'D',
    'Harflerin üstündeki renklere bak ve T, A, K, L, A sırasıyla yaz. İkinci ve son renk aynı olmalı, çünkü ikisi de A.',
  ),
  s(
    'katlama',
    'İçerideki parçalar dışarı, dışarıdakiler içeri katlanıyor. Hangisi oluşur? Şekil biraz dönmüş olabilir.',
    iliski(kare13(false), kare13(true), hex13(0, [0, false], false, true)),
    [sek(hex13(170, [0, true], true, false), 'siyah ve bir mavi içeride yan yana, öbür mavi dışarıda'), sek(hex13(190, [5, true], true, false), 'siyah içeride, dışarıdaki mavinin yanında'), sek(hex13(20, [0, false], true, true), 'siyah dışarıda, iki mavi içeride'), sek(hex13(160, [5, false], true, true), 'siyah dışarıda, iki mavi içeride, ters dizilmiş')],
    'A',
    'Dışarıdaki siyah ve mavi içeri girer, yan yana kalırlar. İçerideki mavi ise dışarı çıkar. Buna yalnız A uyar.',
  ),
  s('sayi', 'Dart atan Yunus tam 27 puan almak istiyor. En az kaç isabetli atış yapmalıdır?', govde(180, 180, dart), yaz(4, 3, 2, 5), 'B', 'İki atışla en çok 12 + 12 = 24 puan alınır, yetmez. Üç atış yeter: 12 + 8 + 7 = 27.'),
  s(
    'oruntu',
    'Soru işareti yerine hangi patlıcan gelmelidir?',
    govde(540, 218, (['uzgun', 'uzgun', 'dil', 'uzgun', 'uzgun', 'saskin', null, 'uzgun', 'gulen', 'uzgun'] as (Yuz | null)[]).map((y, i) => G(6 + (i % 5) * 108, i < 5 ? 2 : 112, y ? patlican(y) : soru(8, 8, 84))).join('')),
    (['gulen', 'uzgun', 'saskin', 'dil'] as Yuz[]).map((y) => sek(patlican(y), YUZ_AD[y])),
    'B',
    'İki üzgün patlıcandan sonra değişik bir yüz geliyor. Şaşıran patlıcandan sonra yine iki üzgün patlıcan olmalı.',
  ),
  s(
    'gorsel',
    'Meyvelerin gölgesi hangisidir?',
    govde(124, 112, G(4, 0, meyveler())),
    [sek(G(4, 0, meyveler({ golge: true, uzum: -13 })), 'üzümü sola kaymış gölge', 124, 112), sek(G(4, 0, meyveler({ golge: true, cilekVar: false })), 'çileği olmayan gölge', 124, 112), sek(G(4, 0, meyveler({ golge: true, yaprak: 1 })), 'portakal yaprağı sağda olan gölge', 124, 112), sek(G(4, 0, meyveler({ golge: true })), 'bütün çıkıntıları resme uyan gölge', 124, 112)],
    'D',
    'A’da üzüm fazla solda, B’de çilek yok, C’de portakalın yaprağı yanlış yerde. Bütün çıkıntılar yalnız D’de doğru.',
  ),
  s('uzamsal', 'Mavi çizgi bir ayna olsaydı, aynada hangisini görürdük?', govde(240, 104, G(2, 2, uc17 + roket) + R(116, 2, 8, 100, '#38bdf8') + T(182, 54, '?', 60, '#4f46e5')), [sek(G(2, 1, ayna(uc17) + roket, { s: 0.96 }), 'üç ters, roket sağda'), sek(G(2, 1, uc17 + ayna(roket), { s: 0.96 }), 'üç düz, roket solda'), sek(G(2, 1, uc17 + roket, { s: 0.96 }), 'üç düz, roket sağda'), sek(G(2, 1, ayna(uc17 + roket), { s: 0.96 }), 'üç ters, roket solda')], 'D', 'Aynada her şey sağdan sola geçer: 3 ters görünür, roket de sola geçip sola doğru uçar.'),
  s('sayma', 'Hangisi diğerlerinden farklıdır?', { k: 'yok' }, [kare18('..X..../XXXXXXX/XXXXXX./.XXX...', 'üstte bir, altta üç kare'), kare18('..XX.../XXXXXXX/.XXXXX./.XXX...', 'üstte iki, altta üç kare'), kare18('..XX.../XXXXXXX/XXXXXX./.XX....', 'üstte iki, altta iki kare'), kare18('..X..../XXXXXXX/XXXXXX./..XX...', 'üstte bir, altta iki kare')], 'D', 'Küçük kareleri say: A, B ve C’de 17 kare var, D’de 16 kare var.'),
  s('butun', 'İki resim aynı. Kapalı yere hangi parça gelmelidir?', govde(360, 174, G(2, 2, desen()) + G(186, 2, desen() + soru(28, 62, 76, 58))), [kes19('top', 'şeker topunun içinde çarpı var'), kes19('sarmal', 'sarmal şeker küçük ve kaymış'), kes19('', 'soldaki resimle aynı parça'), kes19('kurabiye', 'kurabiye düz duruyor')], 'C', 'Soldaki resimde aynı yere bak ve tek tek karşılaştır: sarmal şeker, eğik kurabiye, çizgili şeker ve boş top. Hepsi C’de aynı.'),
  s('uzamsal', 'Şekil kaç küpten oluşmuştur?', govde(170, 176, G(84, 92, kupler(sutunlar([[0, 2, 1], [1, 2, 2], [1, 1, 2], [2, 1, 1], [1, 0, 3], [2, 0, 2]]), 26))), yaz(10, 11, 12, 13), 'B', 'Sütunları tek tek say: önde 1 ve 2, ortada 2 ve 1, arkada 3 ve 2. Toplam 11 küp.'),
];
