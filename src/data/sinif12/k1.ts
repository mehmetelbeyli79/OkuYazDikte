import { C, D, E, G, INK, K, L, P, R, RENK, T, dilim, dizi, git, govde, iliski, izgara, kirp, kose, kupler, matris, s, sek, soru, sutunlar, ucgen, yaz, type Ham } from '../../lib/ciz.ts';

const SIYAH = '#111827';
const CATLAK = '72,0 37,55 72,54 44,100 42,141 67,139 21,219 26,164 0,166 34,73 5,77';

/* 3: köşegen oklar */
const kucukOk = (yon: number, x: number, y: number) => G(x, y, L(0, 17, 0, -10, 5, SIYAH) + P('-8,-6 0,-20 8,-6', SIYAH), { r: yon });
const YON: Record<number, [number, number]> = { 45: [1, -1], 135: [1, 1], 225: [-1, 1], 315: [-1, -1] };
const okKutu = (yon: number, k: number) => kucukOk(yon, 50 + YON[yon][0] * k, 50 + YON[yon][1] * k);

/* 4: halkalar */
const halkalar = (cx: number, cy: number) => C(cx, cy, 7, SIYAH) + Array.from({ length: 9 }, (_, i) => C(cx, cy, 16 + i * 10, 'none', K(SIYAH, 5))).join('');

/* 5: el ve ayak */
const PARMAK: [number, number, number, number][] = [[0, -16, 30, -36], [2, -8, 42, -16], [2, 2, 42, 5], [0, 12, 32, 24], [-14, 14, 4, 42]];
const el =
  R(-34, -22, 38, 42, INK, 'rx="12"') + PARMAK.map((v) => L(...v, 13, INK)).join('') + R(-31.5, -19.5, 33, 37, RENK.ten, 'rx="10"') + PARMAK.map((v) => L(...v, 8, RENK.ten)).join('') + D('M-24 8 Q-12 0 -10 -14', 'none', K('#d08a5b', 2));
const ayak =
  D('M34 -14 C46 -14 48 14 34 16 C16 18 6 8 -8 14 C-24 22 -34 12 -32 -6 C-30 -24 -14 -22 -2 -16 C10 -10 20 -14 34 -14Z', '#fba883', K('#c2683f', 2)) +
  [[-38, -20, 7], [-42, -8, 5], [-42, 2, 4.5], [-40, 11, 4], [-36, 18, 3.5]].map(([x, y, r]) => C(x, y, r, '#fba883', K('#c2683f', 2))).join('');

/* 6 */
const ok6 = P('-40,-18 -6,-18 -14,-36 14,-36 42,0 14,36 -14,36 -6,18 -40,18', '#b91c1c');
const adam = C(20, -32, 12, SIYAH) + D('M8 -16 L-12 10 L-8 40 M-12 10 L-34 38 M8 -16 L20 2 L14 20', 'none', K(SIYAH, 11));

/* 7: çizgiler */
type Cizgi = [number, number, number, number];
const cz = (...v: Cizgi[]) => v.map((x) => L(...x, 5)).join('');
const KARE7: Cizgi[] = [[20, 20, 80, 20], [80, 20, 80, 80], [80, 80, 20, 80], [20, 80, 20, 20]];

/* 8: timsah, 5 dilim */
const timsah =
  D('M200 40 C190 20 160 24 150 48 C120 40 110 44 92 52 L64 56 L6 62 C2 72 6 80 14 82 L70 88 C90 98 130 98 156 90 C176 84 190 66 200 40Z', '#4ade80', K('#15803d', 3)) +
  D('M10 76 L68 82 C96 94 130 92 152 84 C130 86 100 84 72 74 L12 70Z', '#fde047') +
  [[84, 52], [102, 46], [120, 45], [138, 47], [158, 36], [176, 27]].map(([x, y]) => P(`${x - 8},${y + 3} ${x},${y - 11} ${x + 8},${y + 3}`, '#166534')).join('') +
  [[92, 92], [140, 92]].map(([x, y]) => D(`M${x - 8} ${y - 8} L${x - 10} ${y + 18} L${x + 12} ${y + 18} L${x + 8} ${y - 8}Z`, '#22c55e', K('#15803d', 3))).join('') +
  C(60, 46, 13, '#4ade80', K('#15803d', 3)) + C(58, 45, 8, '#fff') + C(56, 45, 4, SIYAH) + C(12, 62, 3, '#166534') +
  [20, 32, 44].map((x) => P(`${x},72 ${x + 4},79 ${x + 8},73`, '#fff')).join('');
/** i. dilimi, verilen harfle, sıradaki yerine çizer */
const dilim8 = (i: number, ad: string, sira: number) => T(32 + sira * 58, 14, ad, 20) + G(12 + sira * 58 - i * 40, 30, kirp(R(i * 40, 0, 40, 124), timsah));

/* 9: dört şekil; sayı = üçgenin yönü */
const dort = (...v: ('d' | 'k' | number)[]) =>
  v.map((c, i) => G(i % 2 ? 73 : 27, i < 2 ? 27 : 73, c === 'd' ? C(0, 0, 21, SIYAH) : c === 'k' ? R(-19, -19, 38, 38, SIYAH, 'rx="8"') : ucgen(22, SIYAH), { r: typeof c === 'number' ? c : 0 })).join('');

/* 10: dişli parça. d: ucu altta üçgen, u: ucu üstte üçgen, r: dikdörtgen */
type Dis = ['d' | 'u' | 'r', number, number];
const DISLER: Dis[] = [['d', 0, 12], ['u', 28, 41], ['r', 47, 55], ['d', 61, 74], ['u', 81, 93]];
const disler = (v: Dis[], fill: string) => v.map(([t, a, b]) => (t === 'r' ? R(0, a, 16, b - a, fill) : P(t === 'd' ? `0,${a} 20,${b} 0,${b}` : `0,${a} 20,${a} 0,${b}`, fill))).join('');
const parca = (v: Dis[]) => sek(R(30, 0, 46, 100, '#2563eb') + G(29.5, 0, disler(v, '#fff')), 'dişli mavi parça');

/* 11: ayna */
export const ananas =
  E(0, 12, 17, 23, '#fbbf24', K('#b45309', 2)) + D('M-12 2 L10 28 M-15 14 L2 33 M12 2 L-10 28 M15 14 L-2 33', 'none', K('#b45309', 1.5)) + D('M0 -10 C-14 -18 -14 -30 -18 -36 C-6 -34 -2 -30 0 -20 C2 -30 14 -40 24 -38 C18 -30 14 -20 0 -10Z', '#16a34a', K('#166534', 1.5));
const ucOk = P('-30,-26 34,0 -30,26 -12,0', '#b91c1c');

/* 12: direk ve kollar: / \ - */
const direk = (v: string) => {
  const kol = [...v].map((c, i) => {
    const y = 14 + i * 18;
    const e = c === '-' ? 0 : c === '/' ? 7 : -7;
    return L(20, y + e, 80, y - e, 5, SIYAH);
  });
  return L(50, 6, 50, 94, 6, SIYAH) + kol.join('');
};

/* 13 */
const gunes = C(50, 50, 24, '#ef4444') + Array.from({ length: 12 }, (_, i) => G(50, 50, L(0, -32, 0, -45, 4, '#eab308'), { r: i * 30 })).join('');
const gozluk = C(27, 54, 19, '#475569', K(SIYAH, 4)) + C(73, 54, 19, '#475569', K(SIYAH, 4)) + D('M44 48 Q50 40 56 48', 'none', K(SIYAH, 5)) + D('M17 48 L28 42 M63 48 L74 42', 'none', K('#cbd5e1', 4));
const bere = D('M16 66 C16 20 84 20 84 66Z', '#fb7185', K('#be123c', 3)) + R(11, 62, 78, 18, '#fecdd3', `rx="8" ${K('#be123c', 3)}`) + C(50, 24, 10, '#38bdf8') + [32, 50, 68].map((x) => C(x, 50, 4, '#fff')).join('');
const araba =
  D('M8 66 L12 48 L30 44 C38 28 66 28 74 46 L90 50 L92 66Z', '#fb923c', K('#9a3412', 3)) + D('M36 45 C40 34 48 34 49 34 L49 45Z M54 34 C62 34 66 40 68 45 L54 45Z', '#bae6fd') + [28, 72].map((x) => C(x, 68, 10, SIYAH) + C(x, 68, 4, '#e2e8f0')).join('');
const semsiye = D('M50 20 L50 78 C50 90 34 90 34 78', 'none', K('#475569', 5)) + D('M10 52 C12 12 88 12 90 52 C82 44 72 44 64 52 C58 44 42 44 36 52 C28 44 18 44 10 52Z', '#34d399', K('#047857', 3));

/* 14: zürafa ve gölgesi */
const BACAK = [[24, 21], [32, 35], [50, 47], [58, 61]];
const zurafa = (golge: boolean, top = false) => {
  const b = golge ? SIYAH : '#fbbf24';
  const t = golge ? SIYAH : '#78350f';
  const benek = [[28, 54, 4], [38, 50, 4.5], [48, 46, 4], [34, 58, 3], [46, 56, 4], [56, 52, 3.5], [58, 38, 3], [63, 30, 3], [68, 22, 2.5], [55, 44, 2.5]];
  return (
    L(20, 52, 10, 72, 3, t) + C(9, 74, 3.5, t) + BACAK.map(([x, z]) => L(x, 58, z, 92, 6, b, '')).join('') + BACAK.map(([, z]) => (top ? C(z, 92, 5.5, SIYAH) : R(z - 3.5, 89, 7, 5, t))).join('') +
    D('M20 58 C22 46 40 44 50 36 L72 10 C74 4 90 4 90 14 C90 24 80 26 76 20 L62 44 C62 52 62 58 60 62 L20 62Z', b) + L(78, 7, 77, 0, 2.5, t) + L(85, 7, 86, 0, 2.5, t) + C(77, 1.5, 2.5, t) + C(86, 1.5, 2.5, t) +
    (golge ? '' : benek.map(([x, y, r]) => C(x, y, r, t)).join('') + C(82, 12, 1.8, SIYAH) + D('M82 18 Q86 20 88 16', 'none', K(SIYAH, 1.5)))
  );
};

/* 15: altıgenler */
const hx = (cx: number, cy: number, r: number) => P(kose(6, r, 0, cx, cy), 'none', K(SIYAH, 4));
const MOL =
  hx(92, 312, 46) + hx(174, 311, 32) + hx(137, 244, 32) +
  ([[137, 212, 137, 162], [165, 260, 222, 260], [92, 358, 92, 384], [174, 343, 174, 368]] as Cizgi[]).map((v) => L(...v, 4, SIYAH)).join('') +
  [[137, 160], [222, 260], [109, 228], [165, 228], [92, 266], [132, 289], [132, 335], [52, 335], [202, 327]].map(([x, y]) => C(x, y, 7.5, SIYAH)).join('');
const mol = (sx: 1 | -1, sy: 1 | -1, ad: string) => sek(G(50, 50, G(-137, -272, MOL), { s: 0.42, sx, sy }), ad);

/* 16: sayılı küp */
const zar = (x: number, on: string, sag: number) =>
  G(
    x,
    0,
    P('5,32 55,32 55,86 5,86', '#fff', K('#1d4ed8', 3)) + P('5,32 28,10 78,10 55,32', '#eff6ff', K('#1d4ed8', 3)) + P('55,32 78,10 78,62 55,86', '#dbeafe', K('#1d4ed8', 3)) + T(42, 21, 4, 19) + T(30, 60, on, 30, on === '?' ? '#dc2626' : INK) + T(67, 48, sag, 21),
  );

/* 17–18: meyveler */
export const elma = D('M0 -14 C-10 -24 -30 -18 -28 4 C-26 24 -12 34 0 28 C12 34 26 24 28 4 C30 -18 10 -24 0 -14Z', '#dc2626', K('#7f1d1d', 2)) + D('M0 -14 C0 -24 4 -30 8 -32', 'none', K('#78350f', 4)) + E(16, -26, 10, 5, '#22c55e', 'transform="rotate(-20 16 -26)"');
export const cilek =
  D('M0 32 C-24 18 -30 -6 -20 -14 C-10 -20 10 -20 20 -14 C30 -6 24 18 0 32Z', '#fb7185', K('#9f1239', 2)) + D('M-18 -16 L-8 -8 L0 -16 L8 -8 L18 -16 L0 -26Z', '#22c55e', K('#166534', 1.5)) + [[-12, 2], [0, -2], [12, 2], [-6, 12], [7, 12], [0, 22]].map(([x, y]) => E(x, y, 1.6, 2.6, '#fef9c3')).join('');
const karpuz = D('M-34 4 L20 -28 C36 0 20 28 -4 34Z', '#ef4444') + D('M20 -28 C36 0 20 28 -4 34', 'none', K('#16a34a', 7)) + [[-8, 2], [6, -8], [2, 14], [14, 4], [-14, 10]].map(([x, y]) => E(x, y, 2, 3.2, SIYAH)).join('');
const kiraz = D('M-10 10 C-6 -10 6 -24 22 -30 M14 14 C14 -4 16 -16 22 -30', 'none', K('#15803d', 3.5)) + C(-12, 18, 12, '#dc2626', K('#7f1d1d', 2)) + C(14, 22, 12, '#dc2626', K('#7f1d1d', 2)) + E(6, -28, 13, 6, '#22c55e');
const denklem = (y: number, a: string, b: string, v: string) => G(40, y, a, { s: 0.75 }) + T(80, y, '+', 30) + G(120, y, b, { s: 0.75 }) + T(162, y, '=', 30) + T(196, y, v, 32, v === '?' ? '#dc2626' : INK);

/* 19 */
const pasta = (yon: number, aci: number) => R(0, 0, 100, 100, SIYAH) + C(50, 50, 42, '#fff') + dilim(50, 50, 38, yon, aci, SIYAH);

/* 20 */
const daire = (renk: string, ...v: Cizgi[]) => C(50, 50, 42, '#fff', K(renk, 4)) + v.map((x) => L(...x, 4, INK, '')).join('');
const MOR = '#a21caf';

/* 21: çit */
const direkCit = (x: number, ust: number, alt = 100) => P(`${x - 8},${alt} ${x - 8},${ust + 10} ${x},${ust} ${x + 8},${ust + 10} ${x + 8},${alt}`, '#fff', K(SIYAH, 3));
const citParca = (a: number, b: number, ad: string, uc = true) =>
  sek(R(14, 78, 72, 9, '#fff', K(SIYAH, 3)) + (uc ? direkCit(34, 82 - a, 98) + direkCit(68, 82 - b, 98) : [26, 42, 60, 76].map((x) => L(x, 24, x, 98, 3, SIYAH)).join('')), ad);

/* 22: terazi */
const elmas = (x: number, y: number, r = 9) => P(`${x},${y - r * 1.3} ${x + r},${y} ${x},${y + r * 1.3} ${x - r},${y}`, '#4ade80', K('#15803d', 1.5));
const terazi = (x: number, y: number, yuk: string) => G(x, y, P('60,40 78,66 42,66', SIYAH) + R(10, 36, 100, 5, SIYAH) + D('M2 28 L42 28 L34 36 L10 36Z M78 28 L118 28 L110 36 L86 36Z', SIYAH) + yuk);
const kirmizi = (x: number) => C(x, 18, 9, '#ef4444');
const mor = (x: number) => R(x - 9, 9, 18, 18, '#7e22ce');
const ELMAS_YER = [[], [[50, 50]], [[32, 50], [68, 50]], [[32, 30], [68, 30], [50, 72]], [[32, 30], [68, 30], [32, 72], [68, 72]]];
const elmaslar = (k: number) => sek(ELMAS_YER[k].map(([x, y]) => elmas(x, y, 15)).join(''), `${k} elmas`);

/* 23: tavşan */
const tavsan = ({ renk, kenar, sapka = '', esya = '', atki = '', bukuk = false }: { renk: string; kenar: string; sapka?: string; esya?: string; atki?: string; bukuk?: boolean }) => {
  const k = K(kenar, 2);
  return (
    E(38, 17, 6, 16, renk, k) + (bukuk ? D('M58 26 C58 4 84 0 82 20 C80 28 70 18 66 28Z', renk, k) : E(62, 17, 6, 16, renk, k)) +
    E(50, 74, 24, 24, renk, k) + E(50, 80, 14, 15, '#fff', 'opacity="0.55"') + E(38, 97, 9, 4, renk, k) + E(62, 97, 9, 4, renk, k) + C(50, 40, 18, renk, k) +
    C(43, 39, 2.4, SIYAH) + C(57, 39, 2.4, SIYAH) + P('47,44 53,44 50,48', '#7f1d1d') + D('M46 51 Q50 54 54 51', 'none', K('#7f1d1d', 1.6)) +
    (sapka ? D('M34 30 C34 12 66 12 66 30Z', sapka, K(INK, 1)) + R(32, 27, 36, 6, '#fff', `rx="3" ${K(sapka, 2)}`) + C(50, 14, 4, '#fff', K(sapka, 1.5)) : '') +
    (atki ? R(34, 55, 32, 7, atki, 'rx="3"') + R(58, 58, 7, 20, atki, 'rx="2"') : '') + esya
  );
};
const kupa = R(41, 64, 18, 16, '#5eead4', `rx="3" ${K('#0f766e', 2)}`) + D('M59 67 C67 67 67 77 59 77', 'none', K('#0f766e', 2.5)) + E(38, 72, 6, 4, '#f97316') + E(63, 80, 5, 4, '#f97316');
const havuc = P('44,64 56,64 50,82', '#f97316') + D('M50 64 L46 56 M50 64 L50 54 M50 64 L54 56', 'none', K('#16a34a', 3));
const BIZIMKI = { renk: '#fb923c', kenar: '#9a3412', sapka: '#0d9488', esya: kupa };

/* 24–25: küpler */
const ustten = (g: string, ad: string) => sek(izgara(g, 20, 0, 60, { X: '#0ea5e9' }, '#fff'), ad);

/* 26 */
const kaplumbaga =
  E(82, 60, 12, 10, '#86efac', K('#166534', 2)) + C(86, 57, 2, SIYAH) + E(28, 76, 9, 7, '#86efac', K('#166534', 2)) + E(60, 76, 9, 7, '#86efac', K('#166534', 2)) +
  D('M10 72 C12 30 72 30 74 72Z', '#d97706', K('#422006', 3)) + D('M20 52 L65 52 M13 62 L71 62 M42 41 L42 72 M30 45 L25 72 M54 45 L59 72', 'none', K('#422006', 2.5));
const agTop = kirp(C(50, 50, 38), R(0, 0, 100, 100, SIYAH) + D('M10 34 Q50 24 92 36 M8 54 Q50 46 94 56 M12 74 Q50 68 90 76 M30 8 Q22 50 34 94 M50 8 Q46 50 54 94 M70 8 Q74 50 74 94', 'none', K('#fff', 3)));
const sarmal = (r: number, tur: number, sw = 6) => {
  const m = tur * 24;
  const pts = Array.from({ length: m + 1 }, (_, i) => {
    const a = (i / 24) * Math.PI * 2;
    const q = 2 + (r - 2) * (i / m);
    return `${(Math.cos(a) * q).toFixed(1)} ${(Math.sin(a) * q).toFixed(1)}`;
  });
  return D(`M${pts.join(' L')}`, 'none', K(SIYAH, sw));
};
const salyangoz =
  D('M10 84 C30 74 60 86 76 66 L78 48 C80 40 94 42 92 54 C90 74 80 86 62 88 L14 90Z', '#bef264', K('#4d7c0f', 2.5)) + L(82, 44, 80, 32, 3, '#4d7c0f') + L(90, 45, 94, 34, 3, '#4d7c0f') + C(80, 31, 3) + C(94, 33, 3) + C(42, 54, 28, '#f59e0b', K('#78350f', 3)) + G(42, 54, sarmal(24, 3, 3.5));

/* 29: noktalar; boş yerler satır+sütun */
const noktalar = (...bos: number[]) =>
  Array.from({ length: 64 }, (_, i) => {
    const r = Math.floor(i / 8);
    const c = i % 8;
    return bos.includes((r + 1) * 10 + c + 1) ? '' : R(4 + c * 11.6, 4 + r * 11.6, 9.4, 9.4, SIYAH, 'rx="2.5"');
  }).join('');

/* 30: resimli harfler */
const SIFRE: Record<string, [string, string]> = {
  T: [P(kose(5, 20, 0.45), SIYAH), 'yıldız'],
  A: [D('M0 -18 C-22 -18 -24 14 -4 18 C6 20 2 8 8 6 C22 4 20 -18 0 -18Z', SIYAH) + [[-9, -8], [2, -11], [11, -4], [-12, 3]].map(([x, y]) => C(x, y, 2.8, '#fff')).join(''), 'palet'],
  S: [Array.from({ length: 10 }, (_, i) => G(0, 0, C(0, -14, 4.5, '#fff', K(SIYAH, 2)), { r: i * 36 })).join('') + C(0, 0, 11, SIYAH), 'çiçek'],
  M: [Array.from({ length: 8 }, (_, i) => G(0, 0, R(-3.5, -20, 7, 10, SIYAH), { r: i * 45 })).join('') + C(0, 0, 14, SIYAH) + C(0, 0, 5.5, '#fff'), 'çark'],
};
const sifre = (v: string) => sek([...v].map((h, i) => G(26 + i * 49, 26, SIFRE[h][0])).join(''), [...v].map((h) => SIFRE[h][1]).join(', '), 200, 52);

/** Deneme 1 — 30 soru */
export const k1 = (): Ham[] => [
  s(
    'butun',
    'Kırık camın eksik parçası hangi seçenektedir?',
    govde(170, 170, R(0, 0, 170, 170, '#b45309') + P('0,0 170,0 156,14 14,14 14,156 0,170', '#d97706') + R(14, 14, 142, 142, '#bfdbfe') + G(63, 27, P(CATLAK, SIYAH), { s: 0.53 })),
    [
      '72,0 37,55 72,54 44,108 67,107 47,140 66,176 36,174 3,219 28,150 12,160 34,126 5,128 34,73 5,77',
      '72,0 37,55 72,54 44,100 50,128 78,126 16,219 24,178 0,180 28,120 5,122 34,73 5,77',
      '72,0 48,34 72,33 50,68 68,67 44,104 42,141 67,139 21,219 26,164 0,166 34,96 12,98 34,62 12,64 38,36',
      CATLAK,
    ].map((p, i) => sek(G(33, 2, P(p, SIYAH), { s: 0.44 }), i === 3 ? 'köşeleri kırıkla aynı parça' : 'kenarları farklı bir parça')),
    'D',
    'Kırığın kenarlarını parmağınla izle. D parçasının bütün köşeleri kırığa tam uyar; öbürlerinde fazladan ya da farklı çıkıntı var.',
  ),
  s(
    'analoji',
    'Boş kutuya hangi şekil gelmelidir?',
    iliski(G(50, 54, ucgen(44, SIYAH)) + R(36, 52, 28, 28, '#fff'), R(14, 14, 72, 72, SIYAH) + G(50, 54, ucgen(26, '#fff')), R(14, 14, 72, 72, SIYAH) + P(kose(5, 26, 0, 50, 52), '#fff')),
    [
      sek(R(14, 14, 72, 72, SIYAH) + R(36, 36, 28, 28, '#fff'), 'siyah karenin içinde beyaz kare'),
      sek(P(kose(5, 44, 0, 50, 52), '#fff', K(SIYAH, 3)) + R(36, 38, 28, 28, SIYAH), 'beyaz beşgenin içinde siyah kare'),
      sek(P(kose(5, 44, 0, 50, 52), SIYAH) + R(36, 38, 28, 28, '#fff'), 'siyah beşgenin içinde beyaz kare'),
      sek(R(14, 14, 72, 72, SIYAH) + P(kose(5, 26, 0, 50, 52), '#fff'), 'siyah karenin içinde beyaz beşgen'),
    ],
    'C',
    'İçteki ve dıştaki şekil yer değiştiriyor: dışarıya siyah beşgen, içeriye beyaz kare gelir.',
  ),
  s(
    'matris',
    'Soru işareti yerine hangisi gelmelidir?',
    (() => {
      const uzak = [[0, -24, 22, 44], [22, -24, 44, 0], [44, 0, 22, -24], [22, 44, 0]];
      const kareler = Array.from({ length: 15 }, (_, i) => R(24 + (i % 4) * 112, 24 + Math.floor(i / 4) * 112, 98, 98, '#fff', K('#94a3b8', 1.5)));
      const oklar = uzak.flatMap((r, i) => r.map((k, j) => G(23 + j * 112, 23 + i * 112, okKutu([45, 135, 225, 315][i], k))));
      return govde(482, 482, kareler.join('') + oklar.join('') + soru(24 + 3 * 112, 24 + 3 * 112, 98));
    })(),
    (
      [
        [27, 68, 'sol altta, sol üstü gösteren ok'],
        [50, 28, 'üst ortada, sol üstü gösteren ok'],
        [50, 50, 'ortada, sol üstü gösteren ok'],
        [74, 74, 'sağ altta, sol üstü gösteren ok'],
      ] as [number, number, string][]
    ).map(([x, y, ad]) => sek(R(3, 3, 94, 94, '#fff', K('#94a3b8', 1.5)) + kucukOk(315, x, y), ad)),
    'D',
    'Her satırda ok dört ayrı yerde duruyor: başlangıç köşesinde, ortada, karşı köşede ve kutudan taşarken. Son satırda başlangıç köşesi, yani sağ alt eksik.',
  ),
  s(
    'butun',
    'Resmin eksik parçası hangisidir?',
    govde(200, 200, kirp(C(100, 100, 100), halkalar(100, 100)) + R(73, 101, 54, 54, '#fff', K('#6366f1', 2)) + T(100, 130, '?', 32, '#4f46e5')),
    [sek(halkalar(27, -1), 'üstte yarım nokta, altında yaylar', 54), sek(halkalar(42, 26), 'sağda nokta, solunda yaylar', 54), sek(halkalar(27, 27), 'ortada nokta ve halkalar', 54), sek(halkalar(54, 54), 'sağ alt köşeden açılan yaylar', 54)],
    'A',
    'Boşluk, ortadaki noktanın hemen altında başlıyor. O hâlde parçanın üstünde yarım nokta, altında aşağı bakan yaylar olmalı.',
  ),
  s(
    'analoji',
    'Soru işareti yerine hangi şekil gelmelidir?',
    iliski(G(52, 50, ayak), G(48, 50, ayak, { sx: -1 }), G(48, 48, el)),
    [
      sek(G(52, 48, el, { sx: -1 }), 'parmaklar solda, başparmak aşağıda'),
      sek(G(48, 48, el), 'parmaklar sağda, başparmak aşağıda'),
      sek(G(48, 48, el, { r: 90, sx: -1 }), 'parmaklar aşağıda, başparmak sağda'),
      sek(G(52, 48, el, { r: 60, sx: -1 }), 'parmaklar sol altta, başparmak sağ altta'),
    ],
    'A',
    'Ayağın aynadaki görüntüsü çizilmiş: sağ sol yer değişmiş, üst alt aynı kalmış. Elde de parmaklar sola geçer, başparmak aşağıda kalır.',
  ),
  s(
    'analoji',
    'Boş kutuya hangi şekil gelmelidir?',
    matris([G(50, 50, ok6), G(50, 50, ok6), G(50, 50, adam), null], 2),
    [sek(G(50, 50, ok6, { r: 90 }), 'aşağı bakan ok'), sek(G(50, 50, adam), 'sağa eğilen kişi'), sek(G(50, 50, adam, { sx: -1 }), 'sola eğilen kişi'), sek(G(50, 50, ok6, { r: -90 }), 'yukarı bakan ok')],
    'B',
    'Üst satırda iki şekil tıpatıp aynı. Alt satırda da aynı kişi, aynı yöne eğilmiş olmalı.',
  ),
  s(
    'matris',
    'Soru işareti yerine hangi şekil gelmelidir?',
    matris(
      [
        cz([25, 80, 25, 20], [25, 20, 50, 74], [50, 74, 75, 20], [75, 20, 75, 80]),
        cz([50, 74, 75, 20], [75, 20, 75, 80]),
        cz([25, 80, 25, 20], [25, 20, 50, 74]),
        cz(...KARE7, [50, 20, 50, 80], [20, 50, 80, 50]),
        cz([20, 20, 80, 20], [20, 80, 80, 80], [50, 20, 50, 80]),
        cz([20, 20, 20, 80], [80, 20, 80, 80], [20, 50, 80, 50]),
        cz(...KARE7, [20, 52, 52, 20], [20, 80, 80, 20], [48, 80, 80, 48]),
        cz([20, 52, 52, 20], [48, 80, 80, 48]),
        null,
      ],
      3,
      '#fff',
      12,
    ),
    [
      sek(cz(...KARE7, [20, 80, 80, 20]), 'köşeden köşeye çizgili kare'),
      sek(cz(...KARE7, [20, 52, 52, 20]), 'sol üst köşesi çizgili kare'),
      sek(cz(...KARE7, [48, 80, 80, 48]), 'sağ alt köşesi çizgili kare'),
      sek(cz(...KARE7, [50, 20, 50, 80]), 'ortası dik çizgili kare'),
    ],
    'A',
    'Birinci şekilden ikinci şekildeki çizgileri çıkar. İki kısa çizgi gidince kare ve ortadaki uzun çizgi kalır.',
  ),
  s(
    'butun',
    'Parçalar soldan sağa doğru sıralanınca timsah tamamlanıyor. Doğru sıra hangisidir?',
    govde(296, 156, dilim8(2, 'A', 0) + dilim8(0, 'B', 1) + dilim8(3, 'C', 2) + dilim8(1, 'D', 3) + dilim8(4, 'E', 4)),
    yaz('A B C D E', 'D E A C B', 'B D A C E', 'E B C D A'),
    'C',
    'Burun B, göz D, ön bacak A, arka bacak C, kuyruk E parçasında. Sıra: B D A C E.',
  ),
  s(
    'oruntu',
    'Soru işareti yerine hangi şekil gelmelidir?',
    dizi([dort('d', 'k', 'd', 0), dort('d', 'd', 90, 'k'), dort(180, 'd', 'k', 'd')], '#fde047'),
    [
      sek(dort('k', 270, 'd', 'd'), 'sol üstte kare, sağ üstte sola bakan üçgen'),
      sek(dort('k', 180, 'd', 'd'), 'sol üstte kare, sağ üstte aşağı bakan üçgen'),
      sek(dort('k', 90, 'd', 'd'), 'sol üstte kare, sağ üstte sağa bakan üçgen'),
      sek(dort('d', 270, 'k', 'd'), 'sağ üstte sola bakan üçgen, sol altta kare'),
    ],
    'A',
    'Resim her adımda saat yönünde çeyrek tur dönüyor. Üçgen sağ üste gelir ve ucu sola bakar; kare sol üste gelir.',
  ),
  s(
    'butun',
    'Soldaki parçayı tamamlayan parça hangisidir?',
    govde(116, 112, G(22, 6, R(0, 0, 46, 100, '#2563eb') + G(45.5, 0, disler(DISLER, '#2563eb')))),
    [
      parca([['d', 0, 12], ['u', 28, 41], ['r', 42, 60], ['d', 61, 74], ['u', 81, 93]]),
      parca(DISLER),
      parca([['d', 0, 12], ['d', 28, 41], ['r', 47, 55], ['d', 61, 74], ['u', 81, 93]]),
      parca([['d', 0, 12], ['u', 28, 41], ['r', 47, 55], ['d', 61, 74], ['d', 81, 93]]),
    ],
    'B',
    'Her çıkıntının karşısına aynı biçimde bir girinti gelmeli. Yukarıdan aşağıya tek tek karşılaştır: yalnız B hepsine uyar.',
  ),
  s(
    'analoji',
    'Soru işareti yerine hangisi gelmelidir?',
    govde(
      200,
      330,
      [ananas, T(0, 0, 'F', 60, '#059669'), T(0, 0, '2', 60), ucOk].map((g, i) => G(48, 44 + i * 80, g) + (i < 3 ? G(152, 44 + i * 80, g, { sx: -1 }) : soru(118, 250, 68))).join('') + L(100, 6, 100, 324, 3, '#818cf8', 'stroke-dasharray="8 7"'),
    ),
    [sek(G(50, 50, ucOk), 'sağa bakan ok ucu'), sek(G(50, 50, ucOk, { sx: -1 }), 'sola bakan ok ucu'), sek(G(50, 50, ucOk, { r: 90 }), 'aşağı bakan ok ucu'), sek(G(50, 50, ucOk, { r: -90 }), 'yukarı bakan ok ucu')],
    'B',
    'Sağdakiler, soldakilerin aynadaki görüntüsü. Sağa bakan ok ucu aynada sola bakar.',
  ),
  s(
    'oruntu',
    'Dördüncü şekil hangisi olmalıdır?',
    dizi([direk('\\/\\/\\'), direk('/\\/\\/'), direk('\\/\\/\\')]),
    [sek(direk('-/\\/-'), 'üst ve alt kolu düz olan direk'), sek(direk('/\\/\\/'), 'en üstteki kolu sağa doğru yükselen direk'), sek(direk('\\/\\/\\'), 'en üstteki kolu sağa doğru alçalan direk'), sek(direk('//\\//'), 'ilk iki kolu aynı yöne eğik direk')],
    'B',
    'Şekiller bir öyle bir böyle: birinci ile üçüncü aynı, ikinci ile dördüncü aynı olmalı.',
  ),
  s('sozel', 'Resimle ilişkili olan seçenek hangisidir?', govde(100, 100, gunes), [sek(gozluk, 'güneş gözlüğü'), sek(bere, 'bere'), sek(araba, 'araba'), sek(semsiye, 'şemsiye')], 'A', 'Güneşli havada gözümüzü korumak için güneş gözlüğü takarız.'),
  s(
    'gorsel',
    'Hangisi bu zürafanın gölgesi değildir?',
    govde(100, 100, G(0, 2, zurafa(false))),
    [false, false, false, true].map((t) => sek(G(0, 2, zurafa(true, t)), t ? 'ayakları yuvarlak gölge' : 'ayakları düz gölge')),
    'D',
    'D seçeneğindeki gölgenin ayaklarında yuvarlak toplar var. Zürafanın ayakları öyle değil.',
  ),
  s(
    'uzamsal',
    'Şeklin sağ tarafa yansıması hangisidir?',
    govde(400, 270, R(2, 2, 396, 266, '#fff', K('#94a3b8', 2)) + L(200, 6, 200, 264, 3, '#818cf8', 'stroke-dasharray="8 7"') + G(-37, -138, MOL) + T(300, 135, '?', 60, '#4f46e5')),
    [mol(1, 1, 'büyük altıgen solda, yan çubuk sağda'), mol(-1, 1, 'büyük altıgen sağda, yan çubuk solda'), mol(-1, -1, 'baş aşağı, büyük altıgen sağda'), mol(1, -1, 'baş aşağı, büyük altıgen solda')],
    'B',
    'Aynada sağ ile sol yer değişir, üst ile alt değişmez. Büyük altıgen sağa, yandaki çubuk sola geçer; tepedeki çubuk yukarıda kalır.',
  ),
  s(
    'uzamsal',
    'Aynı küp her adımda yana dönüyor. Soru işareti yerine hangi sayı gelmelidir?',
    govde(372, 96, zar(4, '6', 5) + zar(98, '1', 6) + zar(192, '3', 1) + zar(286, '?', 3)),
    yaz(1, 2, 5, 6),
    'C',
    'Her adımda öndeki sayı sağ yana geçiyor. Üstteki 4 hiç değişmiyor; yanlarda dönen dört sayı 5, 6, 1 ve 3. Sıra yeniden 5’e gelir.',
  ),
  s(
    'sayi',
    'Soru işareti yerine kaç gelmelidir?',
    govde(226, 236, denklem(32, ananas, ananas, '2') + denklem(90, ananas, elma, '6') + denklem(148, elma, cilek, '8') + denklem(206, ananas, cilek, '?')),
    yaz(3, 6, 5, 4),
    'D',
    'Ananas 1’dir, çünkü 1 + 1 = 2. Elma 5, çünkü 1 + 5 = 6. Çilek 3, çünkü 5 + 3 = 8. Ananas ile çilek: 1 + 3 = 4.',
  ),
  s(
    'sifre',
    'Her meyve bir harfin yerine geçiyor. Şifreli kelime hangisi olamaz?',
    govde(400, 84, R(2, 2, 396, 80, '#fff', K('#94a3b8', 2)) + [elma, karpuz, elma, kiraz, ananas].map((g, i) => G(44 + i * 78, 42, g)).join('')),
    yaz('Ahali', 'Atari', 'Tatlı', 'Ovalı'),
    'D',
    'Birinci ve üçüncü meyve aynı, öyleyse birinci ve üçüncü harf de aynı olmalı. Ovalı kelimesinde bu harfler O ve A; uymaz.',
  ),
  s(
    'matris',
    'Boş kutuya hangi şekil gelmelidir?',
    matris([pasta(92, 205), pasta(92, 125), pasta(92, 155), pasta(270, 125), pasta(268, 155), pasta(268, 205), pasta(180, 155), null, pasta(180, 125)]),
    [sek(pasta(92, 205), 'sağı siyah, büyük dilim'), sek(pasta(180, 205), 'altı siyah, büyük dilim'), sek(pasta(0, 205), 'üstü siyah, büyük dilim'), sek(pasta(268, 205), 'solu siyah, büyük dilim')],
    'B',
    'Her satırda siyah kısım aynı yöne bakar ve küçük, orta, büyük olarak üç boydadır. Son satırda siyah altta; büyük olan eksik.',
  ),
  s(
    'analoji',
    'Boş daireye hangi çizgiler gelmelidir?',
    matris([daire('#ea580c', [21, 79, 79, 21]), daire('#ea580c', [21, 21, 79, 79]), null, daire(MOR, [32, 88, 68, 12], [9, 59, 91, 41])], 2),
    [
      sek(daire(MOR, [32, 12, 68, 88], [32, 88, 68, 12]), 'iki dik çizgi, çarpı biçiminde'),
      sek(daire(MOR, [11, 33, 89, 67], [11, 67, 89, 33]), 'iki yatık çizgi, çarpı biçiminde'),
      sek(daire(MOR, [32, 88, 68, 12], [9, 59, 91, 41]), 'ikisi de sağa doğru yükselen çizgiler'),
      sek(daire(MOR, [32, 12, 68, 88], [9, 41, 91, 59]), 'ikisi de sağa doğru alçalan çizgiler'),
    ],
    'D',
    'Üstteki iki daire birbirinin aynadaki görüntüsü. Alttaki iki daire de öyle olmalı: çizgiler ters yöne yatar.',
  ),
  s(
    'butun',
    'Çitin görünmeyen parçası hangisidir?',
    govde(260, 150, R(4, 62, 252, 9, '#fff', K(SIYAH, 3)) + R(4, 118, 252, 9, '#fff', K(SIYAH, 3)) + [44, 32, 20, 8, 20, 32, 44].map((u, i) => direkCit(28 + i * 34, u, 146)).join('') + R(44, 4, 70, 78, '#4ade80') + T(79, 44, '?', 40)),
    [citParca(18, 30, 'kısa iki direk'), citParca(58, 72, 'çok uzun iki direk'), citParca(34, 46, 'orta boy iki direk, sağdaki daha uzun'), citParca(0, 0, 'ucu olmayan direkler', false)],
    'C',
    'Direkler ortaya doğru basamak basamak uzuyor. Sağ tarafa bak: gizli direkler, sağdaki eşleriyle aynı boyda olmalı.',
  ),
  s(
    'mantik',
    'Teraziler dengede. Soru işareti yerine hangisi gelir?',
    govde(
      262,
      152,
      R(1, 1, 260, 150, '#f8fafc', K('#94a3b8', 1.5)) + terazi(8, 2, kirmizi(13) + elmas(32, 17) + mor(89) + elmas(108, 17)) + terazi(134, 2, mor(22) + elmas(89, 17) + elmas(108, 17)) + terazi(70, 76, kirmizi(22) + T(98, 16, '?', 26, '#dc2626')),
    ),
    [3, 1, 2, 4].map(elmaslar),
    'C',
    'Birinci terazide iki tarafta da birer elmas var; demek ki kırmızı daire mor kareye eşit. Mor kare 2 elmas ediyor, kırmızı daire de 2 elmas eder.',
  ),
  s(
    'gorsel',
    'Bu tavşanın eşi hangi seçenektedir?',
    govde(100, 104, tavsan(BIZIMKI)),
    [
      sek(tavsan({ renk: '#f9a8d4', kenar: '#be185d', esya: havuc }), 'pembe, havuçlu tavşan', 100, 104),
      sek(tavsan({ renk: '#e2e8f0', kenar: '#475569', sapka: '#b91c1c', atki: '#b91c1c' }), 'beyaz, kırmızı bereli ve atkılı tavşan', 100, 104),
      sek(tavsan(BIZIMKI), 'turuncu, yeşil bereli, bardaklı tavşan', 100, 104),
      sek(tavsan({ renk: '#d8b4fe', kenar: '#7e22ce', bukuk: true }), 'mor, kulağı bükük tavşan', 100, 104),
    ],
    'C',
    'Renge, bereye ve elindekine bak: turuncu tavşanın yeşil beresi ve bardağı var.',
  ),
  s(
    'uzamsal',
    'Şekilde görünmeyen kaç küp vardır?',
    govde(180, 176, G(90, 88, kupler(sutunlar([[0, 0, 3], [0, 1, 2], [1, 0, 2], [0, 2, 1], [1, 1, 1], [2, 0, 1]]), 28))),
    yaz(3, 4, 6, 9),
    'B',
    'En üstte 1, ortada 3, altta 6 küp var: toplam 10. Bunların 6’sı görünüyor, 4’ü arkada ve altta saklı.',
  ),
  s(
    'uzamsal',
    'Bu şekle yukarıdan bakınca hangisini görürüz?',
    govde(170, 196, G(105, 80, kupler(sutunlar([[2, 0, 4], [1, 1, 4], [2, 1, 2], [1, 2, 2], [0, 4, 4], [1, 4, 2], [2, 4, 2]]), 22))),
    [
      ustten('..X/.XX/.X./.X./X.X', 'en altta aralıklı iki kare'),
      ustten('..X/.XX/.X./..X/XX.', 'en altta yan yana iki kare'),
      ustten('..X/.XX/X../.../XXX', 'en altta üç kare, üçüncü sırada soldaki kare'),
      ustten('..X/.XX/.X./.../XXX', 'en altta üç kare, üçüncü sırada ortadaki kare'),
    ],
    'D',
    'Önde yan yana üç sütun, arkasında boş bir sıra var. Sonra bir, iki ve bir sütun geliyor; birinci sütun ortadakinin hizasında. Buna yalnız D uyar.',
  ),
  s(
    'analoji',
    'Soru işareti yerine hangi resim gelmelidir?',
    iliski(kaplumbaga, agTop, salyangoz),
    [
      sek(C(50, 50, 38, SIYAH), 'siyah top'),
      sek(C(50, 50, 38, '#fff', K(SIYAH, 3)) + C(50, 50, 32, 'none', K(SIYAH, 1.5)), 'boş halka'),
      sek(G(50, 50, sarmal(38, 3)), 'sarmal çizgi'),
      sek(kirp(C(50, 50, 40), Array.from({ length: 14 }, (_, i) => L(-20 + i * 11, 95, 30 + i * 11, 5, 4, SIYAH)).join('')), 'eğik çizgiler'),
    ],
    'C',
    'Ok, hayvanın kabuğundaki deseni gösteriyor. Salyangozun kabuğu sarmal, yani döne döne gider.',
  ),
  s(
    'uzamsal',
    'Şekil kaç küpten oluşmuştur?',
    govde(150, 226, G(56, 128, kupler([[1, 1, 0], [0, 1, 0], [1, 0, 0], [2, 1, 0], [1, 2, 0], [1, 1, 1], [1, 1, 2], [0, 1, 2], [1, 0, 2], [2, 1, 2], [1, 2, 2], [1, 1, 3]], 36, ['#fdba74', '#f97316', '#c2410c'], [0.92, 0.2, -0.42, 0.42]))),
    yaz(12, 11, 10, 9),
    'A',
    'Kat kat say: en altta 5, üstünde 1, sonra yine 5, en tepede 1. Toplam 12 küp.',
  ),
  s(
    'matris',
    'Soru işareti yerine hangi şekil gelmelidir?',
    matris([...['X../.X./..X', '..X/.../X..', '.X./X.X/.X.', '..X/.X./..X', 'X../X../X..', '.X./..X/.X.', 'XXX/.X./...', '.../.../.X.'].map((g) => izgara(g, 5, 5)), null], 3, '#f1f5f9'),
    [
      sek(izgara('..X/X../X.X', 5, 5), 'sağ üst, sol orta ve iki alt köşe dolu'),
      sek(izgara('X../X../..X', 5, 5), 'sol üst, sol orta ve sağ alt dolu'),
      sek(izgara('.../.XX/X.X', 5, 5), 'orta, sağ orta ve iki alt köşe dolu'),
      sek(izgara('.../X.X/X.X', 5, 5), 'solda iki, sağda iki kare dolu'),
    ],
    'D',
    'İlk iki tabloda da boş kalan kareler, üçüncü tabloda dolu olur. Son satırda ikisinde de boş kalanlar: orta sırada sağ ve sol, alt sırada sağ ve sol.',
  ),
  s(
    'oruntu',
    'Dördüncü adımda hangi şekil olmalıdır?',
    dizi([noktalar(33, 34, 35, 36, 43, 53, 63, 73), noktalar(33, 34, 35, 43, 53, 63), noktalar(33, 34, 43, 53)]),
    [sek(noktalar(33, 43), 'alt alta iki boşluk'), sek(noktalar(33, 34, 43), 'köşe biçiminde üç boşluk'), sek(noktalar(33), 'tek boşluk'), sek(noktalar(33, 44, 45, 55, 66, 67), 'çapraz boşluklar')],
    'A',
    'Boşluğun yana giden kolu da aşağı inen kolu da her adımda bir nokta kısalıyor. Yana giden kol biter, geriye alt alta iki boşluk kalır.',
  ),
  s(
    'sifre',
    '“MASA” kelimesini yazmak için hangi şekilleri kullanmalıyız?',
    govde(300, 116, ['TAS', 'TAM'].map((v, i) => [...v].map((h, j) => G(28 + j * 46, 30 + i * 56, SIFRE[h][0])).join('') + git(152, 30 + i * 56, 34, INK) + T(244, 30 + i * 56, v, 34)).join('')),
    ['MASA', 'MSAA', 'MATS', 'SAMA'].map(sifre),
    'A',
    'Yıldız T, palet A, çiçek S, çark M harfidir. M A S A: çark, palet, çiçek, palet.',
  ),
];
