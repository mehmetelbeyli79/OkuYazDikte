import { C, D, G, INK, K, L, P, R, T, git, govde, kalp, kirp, kose, s, sek, soru, type Ham } from '../../lib/ciz.ts';
import type { S3Stem } from '../../lib/sinif3.ts';

const SIYAH = '#111827';
const KIRMIZI = '#ef4444';
const TURUNCU = '#fb923c';
const YESIL = '#22c55e';

/** Örnek: a → b, altında soru: c → ? (kutular w×w) */
const ornek = (a: string, b: string, c: string, w = 170): S3Stem => {
  const x2 = w + 54;
  return govde(
    x2 + w + 2,
    2 * w + 14,
    R(1, 1, w, w, '#fff', K('#cbd5e1', 1.5)) + a + git(w + 10, w / 2, 36) + G(x2, 0, R(0, 1, w, w, '#fff', K('#cbd5e1', 1.5)) + b) + G(0, w + 12, R(1, 0, w, w, '#fff', K('#cbd5e1', 1.5)) + c + git(w + 10, w / 2, 36) + G(x2, 0, soru(1, 1, w - 2))),
  );
};

/* 1–2: birim kareler; '.' boş */
const kareler = (src: string, renk: Record<string, string>, k = 25, x = 0, y = 0) =>
  src.split('/').map((r, i) => [...r].map((c, j) => (renk[c] ? R(x + j * k + 1, y + i * k + 1, k - 2, k - 2, renk[c]) : '')).join('')).join('');
const R1 = { M: '#8b5cf6', K: KIRMIZI, S: SIYAH, T: TURUNCU };
const R2 = { M: '#1d4ed8', S: SIYAH, K: '#dc2626' };

/* 3 */
const ceyrek = (x: number, y: number, r: number, sx: 1 | -1) => G(x, y, D(`M0 0 L0 ${-r} A${r} ${r} 0 0 1 ${r} 0Z`, TURUNCU), { sx });

/* 4 ve 6: katlayıp kesme */
const kagit = (x: number, y: number, w: number, h: number, ic = '') => R(x, y, w, h, '#fff', K(INK, 2.5)) + ic;
const makas = (x: number, y: number) => L(x - 14, y - 8, x + 14, y + 9, 3.5, '#64748b') + L(x - 14, y + 8, x + 14, y - 9, 3.5, '#64748b') + C(x - 18, y - 11, 6, 'none', K('#dc2626', 3.5)) + C(x - 18, y + 11, 6, 'none', K('#dc2626', 3.5));
const kesik4 = D('M0 0 L30 0 C36 0 36 12 28 12 C18 12 14 16 18 24 C20 32 14 34 10 38 C4 42 10 50 8 56 C6 62 0 62 0 62Z', SIYAH);
const kesik6 = D('M0 24 C2 8 26 14 36 0 L36 24Z', SIYAH);
const ac4 = (sol: 1 | -1, sag: 1 | -1, solX: number, sagX: number, ad: string) => sek(kagit(2, 2, 96, 96, G(solX, 20, kesik4, { sx: sol }) + G(sagX, 20, kesik4, { sx: sag })), ad);
/** Dört köşedeki kesik: sol ve sağ sütunun yatay yönü */
const ac6 = (sol: 1 | -1, sag: 1 | -1, ad: string) => {
  const x = (yon: 1 | -1, a: number) => (yon === 1 ? a : a + 36);
  const sutun = (yon: 1 | -1, a: number) => G(x(yon, a), 68, kesik6, { sx: yon }) + G(x(yon, a), 32, kesik6, { sx: yon, sy: -1 });
  return sek(kagit(2, 2, 96, 96, sutun(sol, 10) + sutun(sag, 54)), ad);
};
const kesikli = 'stroke-dasharray="6 5"';

/* 5: kenara bağlı L parçaları */
type Nk = [number, number];
/** p→q kenarının koordinatlarına taşır: u kenar boyunca, v dışarı doğru */
const kenar = (p: Nk, q: Nk, pts: Nk[], ice: boolean) => {
  const b = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const [dx, dy] = [(q[0] - p[0]) / b, (q[1] - p[1]) / b];
  const y = ice ? -1 : 1;
  return P(pts.map(([u, v]) => `${(p[0] + dx * u - dy * v * y).toFixed(1)},${(p[1] + dy * u + dx * v * y).toFixed(1)}`).join(' '), '#67e8f9', K('#0e7490', 1.5));
};
const TEPE: Nk = [0, -52];
const SOL: Nk = [-58, 48];
const SAG: Nk = [58, 48];
const aynala = (pts: Nk[], b: number): Nk[] => pts.map(([u, v]) => [b - u, v]);
/** Saat yönünün tersine gidilince dışarısı v>0: tepe→sol, sol→sağ, sağ→tepe */
const L_SOL: Nk[] = [[45, 0], [67, 0], [67, 22], [56, 22], [56, 11], [45, 11]];
const L_ALT: Nk[] = [[47, 0], [58, 0], [58, 11], [69, 11], [69, 22], [47, 22]];
const L_SAG: Nk[] = [[49, 0], [71, 0], [71, 11], [60, 11], [60, 22], [49, 22]];
const ucgenL = (ice: boolean, sol = L_SOL, alt = L_ALT, sag = L_SAG) => P('0,-52 58,48 -58,48', '#5b6cf0') + kenar(TEPE, SOL, sol, ice) + kenar(SOL, SAG, alt, ice) + kenar(SAG, TEPE, sag, ice);

/* 7 ve 9: delikli sayfa öbür sayfanın üstüne kapanır */
const SUT = [30, 62, 94];
const SAT = [24, 58];
const ZEMIN = '#06b6d4';
const serit = (x: number) => Array.from({ length: 8 }, (_, i) => R(x, 5 + i * 9.4, 5, 5, '#fff')).join('');
/** Sol sayfa: delikler (sütun, satır) soldan sayılır; cilt sağdadır */
const delikli = (delik: Nk[]) => R(0, 0, 116, 82, ZEMIN, 'rx="4"') + serit(107) + delik.map(([c, r]) => C(116 - SUT[2 - c], SAT[r], 14, '#fff')).join('');
const resimli = (v: string[]) => R(0, 0, 116, 82, ZEMIN, 'rx="4"') + serit(4) + v.map((g, i) => G(SUT[i % 3], SAT[Math.floor(i / 3)], g)).join('');
const defter = (delik: Nk[], v: string[]): S3Stem =>
  govde(
    400,
    110,
    D('M96 18 Q120 2 142 14', 'none', K('#f97316', 4)) + P('136,6 150,20 132,21', '#f97316') + G(2, 24, delikli(delik)) + G(120, 24, resimli(v)) + git(244, 65, 30) + G(282, 24, R(0, 0, 116, 82, ZEMIN, 'rx="4"') + serit(4) + delik.map(([c, r]) => C(SUT[2 - c], SAT[r], 14, '#fff') + T(SUT[2 - c], SAT[r] + 1, '?', 18, '#4f46e5')).join('')),
  );

/* 7: yüzler */
const yuz = (ic: string, renk = '#fbbf24') => C(0, 0, 13, renk, K('#92400e', 1.5)) + ic;
const goz = C(-4.5, -3, 2, SIYAH) + C(4.5, -3, 2, SIYAH);
const YUZLER = [
  yuz(goz + D('M-8 -8 L-2 -5 M8 -8 L2 -5 M-5 7 Q0 2 5 7', 'none', K(SIYAH, 2)), '#f87171'),
  yuz(goz + D('M-5 7 Q0 3 5 7', 'none', K(SIYAH, 2)) + D('M8 0 C12 5 11 9 8 9 C5 9 5 5 8 0Z', '#38bdf8')),
  yuz(D('M-7 -5 L-3 -2 L-7 1 M7 -5 L3 -2 L7 1', 'none', K(SIYAH, 1.8)) + D('M-5 9 L-3 4 L3 4 L5 9Z', '#7e22ce')),
  yuz(goz + D('M-5 7 Q0 2 5 7', 'none', K(SIYAH, 2))),
  yuz(goz + R(-3, 2, 6, 9, '#7e22ce', 'rx="3"')),
  yuz(D('M-8 -2 Q-5 -7 -2 -2 M2 -2 Q5 -7 8 -2', 'none', K(SIYAH, 1.8)) + D('M-8 2 L8 2 Q6 10 0 10 Q-6 10 -8 2Z', '#fff', K(SIYAH, 1.2))),
];
const YUZ_AD = ['kızgın', 'ağlayan', 'bağıran', 'üzgün', 'şaşkın', 'gülen'];
const yuzler = (...v: number[]) => sek(v.map((i, k) => G(50, 18 + k * 32, YUZLER[i], { s: 1.1 })).join(''), v.map((i) => YUZ_AD[i]).join(', '));

/* 8 ve 10: kenardaki üçgenler; kare 100×100, köşe (0,0) */
const uclu = (pts: string, c: string) => P(pts, c, K(INK, 2));
const acik = '#fef08a';

/* 9: şekerler */
const seker = (govdeRenk: string, uclar: string, ic = '') => P('-3,-8 -6,-15 6,-15 3,-8', uclar, K(uclar, 1.5)) + P('-3,8 -6,15 6,15 3,8', uclar, K(uclar, 1.5)) + C(0, 0, 9, govdeRenk) + kirp(C(0, 0, 9), ic) + C(0, 0, 9, 'none', K(INK, 1.2));
const SEKERLER = [
  seker('#fff', '#dc2626', Array.from({ length: 4 }, (_, i) => G(0, 0, P('0,0 -3.5,-10 3.5,-10', '#dc2626'), { r: i * 90 })).join('')),
  seker('#f9a8d4', '#f472b6', [-8, 0, 8].map((y) => L(-10, y + 4, 10, y - 4, 3.5, '#fde047', '')).join('')),
  seker('#4d7c0f', '#4d7c0f', [[-4, -3], [4, -4], [0, 4], [6, 4], [-6, 4]].map(([x, y]) => C(x, y, 1.9, '#fde047')).join('')),
  seker('#fb923c', '#6d28d9', [[-4, -4], [4, -3], [0, 3], [6, 4], [-6, 4]].map(([x, y]) => C(x, y, 1.8, '#6d28d9')).join('')),
  seker('#c026d3', '#f59e0b', [[-3, -3], [4, 2], [-3, 5]].map(([x, y]) => P(kose(5, 3.6, 0.45, x, y), '#fde047')).join('')),
  seker('#f8fafc', '#e11d48', [[-4, -3], [4, -3], [0, 4]].map(([x, y]) => G(x, y, kalp(2.8, '#e11d48'))).join('')),
];
const SEKER_AD = ['kırmızı', 'çizgili', 'yeşil', 'turuncu', 'yıldızlı', 'kalpli'];
const sekerler = (...v: number[]) => sek(v.map((i, k) => G(27 + (k % 2) * 46, 26 + Math.floor(k / 2) * 48, SEKERLER[i], { s: 1.45 })).join(''), v.map((i) => SEKER_AD[i]).join(', '));

/* 11: harfler (dik çizgilerle, düz uçlu) */
const harf = (d: string) => `<path d="${d}" fill="none" stroke="${SIYAH}" stroke-width="10"/>`;
const E11 = harf('M5 0 L5 44 M0 5 L32 5 M0 22 L28 22 M0 39 L32 39');
const K11 = harf('M5 0 L5 44 M34 1 L8 27 M14 20 L34 43');
const T11 = harf('M0 5 L40 5 M20 0 L20 44');
const Y11 = harf('M3 2 L20 24 L37 2 M20 22 L20 44');
const kare11 = (c: string) => R(56, 60, 88, 88, c);
/** Kare içinde: sol alttaki harf ve üstteki harf */
const ic11 = (c: string, sol: string, solAyna: boolean, ust: string, ustTers: boolean, x = 56, y = 60) =>
  R(x, y, 88, 88, c) + (solAyna ? G(x + 34, y + 40, sol, { sx: -1 }) : G(x, y + 40, sol)) + (ustTers ? G(x + 44, y + 44, ust, { sy: -1 }) : G(x + 44, y, ust));

/* 12 */
const F12 = harf('M6 0 L6 60 M0 6 L46 6 M0 30 L40 30');
/** D harfi: düz kenarı x=0'da, sağa kavisli; genişlik 66, boy 76 */
const D12 = (delik: string) => D('M0 0 L30 0 C54 0 66 16 66 38 C66 60 54 76 30 76 L0 76Z', SIYAH) + D('M23 24 L33 24 C42 24 46 30 46 38 C46 46 42 52 33 52 L23 52Z', delik);

/** Deneme 5 — katlama, 12 soru */
export const k5 = (): Ham[] => [
  s(
    'katlama',
    'Dıştaki kareler içeri katlanınca hangisi oluşur?',
    ornek(
      kareler('.MMMMK/KMMMM./.MMMM./.MMMMK/.K....', R1, 26, 8, 21),
      kareler('MMMK/KMMM/MMMM/KMMK', R1, 26, 34, 34),
      kareler('...T../.SSSS./TS..S./.S..ST/.SSSS./..T...', R1, 26, 8, 8),
    ),
    [
      sek(kareler('SSTS/T..S/S..S/STST', R1, 22, 6, 6), 'turuncular üstte, solda, altta ve sağ alt köşede'),
      sek(kareler('SSTS/T..S/S..T/STSS', R1, 22, 6, 6), 'turuncular üstte, solda, sağda ve altta'),
      sek(kareler('TSST/S..S/S..S/TSST', R1, 22, 6, 6), 'turuncular dört köşede'),
      sek(kareler('SSTS/S..S/T..T/SSTS', R1, 22, 6, 6), 'turuncular üstte, altta ve ortada karşılıklı'),
    ],
    'B',
    'Her turuncu kare, yanındaki siyah karenin üstüne kapanır: üstte üçüncü, solda ikinci, sağda üçüncü, altta ikinci kare turuncu olur.',
  ),
  s(
    'katlama',
    'Siyah kareler içeri katlanınca hangisi oluşur?',
    ornek(kareler('..S./SMMM/.MM.', R2, 40, 5, 25), kareler('SSM/MM.', R2, 40, 25, 45), kareler('.S../.KKS/SKK./..S.', R2, 40, 5, 5)),
    [sek(kareler('SS/SS', R2, 36, 14, 14), 'dört siyah kare'), sek(kareler('.SKS/SKS.', R2, 24, 2, 26), 'iki sıra, kaymış kareler'), sek(kareler('KS/SK/.S', R2, 30, 20, 5), 'üç sıra, siyah ve kırmızı'), sek(kareler('KK/KK', R2, 36, 14, 14), 'dört kırmızı kare')],
    'A',
    'Dört siyah kare de yanındaki kırmızı karenin üstüne kapanıyor. Kırmızı kare kalmaz, hepsi siyah olur.',
  ),
  s(
    'katlama',
    'Kurala göre soru işareti yerine hangisi gelmelidir?',
    ornek(
      R(66, 66, 90, 90, KIRMIZI) + P('84,66 109,22 134,66', SIYAH) + P('22,106 66,131 22,156', SIYAH),
      R(56, 66, 90, 90, KIRMIZI) + P('74,66 99,22 124,66', SIYAH) + P('100,106 56,131 100,156', SIYAH),
      R(66, 66, 90, 90, SIYAH) + ceyrek(134, 66, 44, -1) + ceyrek(22, 146, 44, 1),
    ),
    [
      sek(R(36, 32, 62, 62, SIYAH) + ceyrek(82, 62, 30, -1) + ceyrek(5, 86, 31, 1), 'üstteki parça içeride, soldaki dışarıda'),
      sek(R(20, 34, 62, 62, SIYAH) + ceyrek(66, 34, 30, -1) + ceyrek(20, 88, 31, 1), 'soldaki parça içeride ama ters dönmemiş'),
      sek(R(20, 34, 62, 62, SIYAH) + ceyrek(36, 34, 30, 1) + ceyrek(51, 88, 31, -1), 'üstteki parça ters dönmüş'),
      sek(R(20, 34, 62, 62, SIYAH) + ceyrek(66, 34, 30, -1) + ceyrek(51, 88, 31, -1), 'soldaki parça ters dönüp içeri girmiş, üstteki aynı'),
    ],
    'D',
    'Örnekte üstteki parça yerinde kalıyor, yalnız soldaki parça içeri katlanıyor. Katlanan parça ters döner, yani kavisli tarafı sola geçer.',
  ),
  s(
    'katlama',
    'Kâğıt katlanıp siyah yer kesiliyor. Kâğıt açılınca hangisi görünür?',
    govde(
      392,
      146,
      kagit(4, 4, 100, 100, L(54, 6, 54, 102, 4, INK, kesikli)) + D('M14 114 Q50 140 88 118', 'none', K('#f97316', 4)) + P('80,112 96,112 88,126', '#f97316') + git(116, 54, 40) + kagit(172, 4, 50, 100, G(178, 24, kesik4)) + makas(202, 124) + git(236, 54, 40) + soru(290, 4, 100),
    ),
    [ac4(1, 1, 10, 58, 'iki kesik de aynı yöne bakıyor'), ac4(1, -1, 10, 90, 'düz kenarlar dışta'), ac4(-1, 1, 44, 56, 'düz kenarlar ortada, birbirine bakıyor'), ac4(-1, -1, 44, 92, 'iki kesik de sola bakıyor')],
    'C',
    'Kat yeri kesiğin düz kenarının yanındaydı. Açılınca iki düz kenar ortada, birbirinin aynası olur; girintili yanlar dışa bakar.',
  ),
  s(
    'katlama',
    'Dıştaki parçalar içeri katlanınca hangisi oluşur?',
    ornek(
      R(30, 62, 90, 90, '#fbbf24') + P('50,62 75,20 100,62', '#5b6cf0') + P('120,98 162,123 120,148', '#5b6cf0'),
      R(40, 40, 90, 90, '#fbbf24') + P('60,40 85,82 110,40', '#5b6cf0') + P('130,76 88,101 130,126', '#5b6cf0'),
      G(86, 78, ucgenL(false)),
    ),
    [
      sek(G(60, 56, ucgenL(true, L_SOL, aynala(L_ALT, 116))), 'alttaki parça ters', 120, 108),
      sek(G(60, 56, ucgenL(true, aynala(L_SOL, 112))), 'soldaki parça ters', 120, 108),
      sek(G(60, 56, ucgenL(true)), 'üç parça da doğru katlanmış', 120, 108),
      sek(G(60, 56, ucgenL(true, L_SOL, L_ALT, aynala(L_SAG, 120))), 'sağdaki parça ters', 120, 108),
    ],
    'C',
    'Her parça, değdiği kenardan içeri kapanır; kenara değen yeri hiç değişmez. Üç parçayı tek tek izle: yalnız C’de üçü de doğru.',
  ),
  s(
    'katlama',
    'Kâğıt iki kez katlanıp siyah yer kesiliyor. Kâğıt açılınca hangisi görünür?',
    govde(
      520,
      146,
      kagit(4, 4, 100, 100, L(54, 6, 54, 102, 4, INK, kesikli)) + D('M14 114 Q50 140 88 118', 'none', K('#f97316', 4)) + P('80,112 96,112 88,126', '#f97316') + git(112, 54, 34) +
        kagit(182, 4, 50, 100, L(184, 54, 230, 54, 4, INK, kesikli)) + D('M176 14 Q150 50 170 92', 'none', K('#f97316', 4)) + P('162,90 178,86 176,102', '#f97316') + git(242, 54, 34) +
        kagit(288, 54, 50, 50, G(295, 72, kesik6)) + makas(318, 124) + git(352, 54, 40) + soru(406, 4, 100),
    ),
    [ac6(-1, -1, 'uzun kenarlar hep solda'), ac6(1, 1, 'uzun kenarlar hep sağda'), ac6(-1, 1, 'uzun kenarlar dışta'), ac6(1, -1, 'uzun kenarlar ortada')],
    'C',
    'İki kat açılınca dört kesik görünür. Kat yeri soldaydı, kesiğin uzun kenarı sağda, yani dıştaydı. Açılınca uzun kenarlar iki dış tarafta olur.',
  ),
  s('katlama', 'Delikli sayfa, ok yönünde öbür sayfanın üstüne kapanıyor. Deliklerden hangi yüzler görünür?', defter([[2, 0], [0, 1], [1, 1]], YUZLER), [yuzler(0, 3, 4), yuzler(2, 5, 4), yuzler(3, 4, 2), yuzler(0, 5, 4)], 'D', 'Sayfa kapanınca sağ ile sol yer değişir. Üstteki delik kızgın yüze, alttaki iki delik gülen ve şaşkın yüze gelir.'),
  s(
    'katlama',
    'Dıştaki üçgenler içeri katlanınca hangisi oluşur?',
    ornek(
      G(36, 36, R(0, 0, 100, 100, KIRMIZI) + uclu('0,0 -34,0 0,60', acik) + uclu('100,40 100,100 134,100', acik)),
      G(36, 36, R(0, 0, 100, 100, KIRMIZI) + uclu('0,0 34,0 0,60', acik) + uclu('100,40 100,100 66,100', acik)),
      G(36, 28, R(0, 0, 100, 100, KIRMIZI) + uclu('0,0 0,56 -32,76', acik) + uclu('100,0 132,-20 100,56', acik) + uclu('40,100 100,100 120,138', acik)),
    ),
    (
      [
        ['0,0 0,56 32,76', '100,0 68,-20 100,56', '40,100 100,100 120,62', 'üçü de doğru katlanmış'],
        ['0,0 32,-20 0,56', '100,0 68,-20 100,56', '40,100 100,100 120,62', 'soldaki üçgenin ucu yukarıda'],
        ['0,0 0,56 32,76', '100,0 68,76 100,56', '40,100 100,100 120,62', 'sağdaki üçgenin ucu aşağıda'],
        ['0,0 0,56 32,76', '100,0 68,-20 100,56', '40,100 100,100 20,62', 'alttaki üçgenin ucu solda'],
      ] as const
    ).map(([a, b, c, ad]) => sek(G(4, 24, R(0, 0, 100, 100, KIRMIZI) + [a, b, c].map((t) => P(t, acik, `${K(INK, 2)} fill-opacity="0.85"`)).join('')), ad, 128)),
    'A',
    'Üçgenin kenara yapışık tarafı yerinde kalır, ucu karşı tarafa geçer. Yukarı bakan uç yine yukarı, aşağı bakan uç yine aşağı bakar.',
  ),
  s(
    'katlama',
    'Delikli sayfa, ok yönünde öbür sayfanın üstüne kapanıyor. Deliklerden hangi şekerler görünür?',
    defter([[0, 0], [1, 0], [0, 1], [2, 1]], SEKERLER),
    [sekerler(0, 3, 1, 5), sekerler(4, 5, 2, 0), sekerler(2, 5, 3, 1), sekerler(0, 1, 4, 5)],
    'C',
    'Sayfa kapanınca sağ ile sol yer değişir. Üstte çizgili ve yeşil, altta turuncu ve kalpli şeker görünür.',
    'Kaynakta A ve D seçeneklerinde aynı dört şeker vardı; D’de bir şeker değiştirildi.',
  ),
  s(
    'katlama',
    'Dıştaki üçgenler içeri katlanınca hangisi oluşur?',
    ornek(
      G(36, 36, R(0, 0, 100, 100, YESIL) + uclu('0,0 -34,0 0,60', '#e2e8f0') + uclu('100,40 100,100 134,100', '#e2e8f0')),
      G(36, 36, R(0, 0, 100, 100, YESIL) + uclu('0,0 34,0 0,60', '#e2e8f0') + uclu('100,40 100,100 66,100', '#e2e8f0')),
      G(36, 36, R(0, 0, 100, 100, YESIL) + ['28,0 72,0 92,-33', '0,24 0,66 -33,84', '100,24 100,66 133,84', '26,100 70,100 90,133'].map((t) => uclu(t, '#94a3b8')).join('')),
    ),
    (
      [
        ['28,0 72,0 8,33', '0,24 0,66 33,84', '100,24 100,66 67,84', '26,100 70,100 90,67', 'üstteki üçgenin ucu solda'],
        ['28,0 72,0 92,33', '0,24 0,66 33,84', '100,24 100,66 67,84', '26,100 70,100 90,67', 'dördü de doğru katlanmış'],
        ['28,0 72,0 92,33', '0,24 0,66 33,6', '100,24 100,66 67,84', '26,100 70,100 90,67', 'soldaki üçgenin ucu yukarıda'],
        ['28,0 72,0 92,33', '0,24 0,66 33,84', '100,24 100,66 67,84', '26,100 70,100 6,67', 'alttaki üçgenin ucu solda'],
      ] as const
    ).map(([a, b, c, d, ad]) => sek(G(4, 4, R(0, 0, 100, 100, YESIL) + [a, b, c, d].map((t) => P(t, '#94a3b8', K('#fff', 2))).join('')), ad, 108)),
    'B',
    'Üçgenlerin ucu karşı tarafa geçer ama yönü değişmez: üstteki ve alttaki sağa, soldaki ve sağdaki aşağı bakmaya devam eder.',
  ),
  s(
    'katlama',
    'Harfler içeri katlanınca hangisi oluşur?',
    ornek(
      kare11(KIRMIZI) + G(22, 100, E11) + G(100, 16, T11),
      ic11(KIRMIZI, E11, true, T11, true, 40, 42),
      kare11(YESIL) + G(22, 100, K11) + G(100, 16, Y11),
    ),
    [
      sek(ic11(YESIL, K11, false, Y11, true, 6, 6), 'K düz, Y baş aşağı'),
      sek(ic11(YESIL, K11, true, Y11, false, 6, 6), 'K ters, Y düz'),
      sek(ic11(YESIL, K11, true, Y11, true, 6, 6), 'K ters, Y baş aşağı'),
      sek(ic11(YESIL, K11, false, Y11, false, 6, 6), 'K düz, Y düz'),
    ],
    'C',
    'Soldaki harf yana katlanınca aynadaki gibi ters döner. Üstteki harf aşağı katlanınca baş aşağı olur.',
  ),
  s(
    'katlama',
    'İki yandaki harfler içeri katlanınca hangisi oluşur?',
    ornek(
      R(50, 45, 70, 80, '#fbbf24') + G(4, 55, F12) + G(166, 55, F12, { sx: -1 }),
      R(50, 45, 70, 80, '#fbbf24') + G(96, 55, F12, { sx: -1 }) + G(74, 55, F12),
      R(54, 50, 62, 70, TURUNCU) + G(54, 55, D12('#fff'), { s: 0.78, sx: -1 }) + G(116, 55, D12('#fff'), { s: 0.78 }),
    ),
    [
      sek(R(6, 2, 88, 96, TURUNCU) + G(6, 12, D12(SIYAH)) + G(94, 12, D12(SIYAH), { sx: -1 }) + D('M50 36 C56 42 56 58 50 64 C44 58 44 42 50 36Z', TURUNCU), 'düz kenarlar dışta, ortada mercek biçimli delik'),
      sek(R(6, 2, 88, 96, TURUNCU) + G(94, 12, D('M0 0 L46 0 C74 0 88 16 88 38 C88 60 74 76 46 76 L0 76Z', SIYAH) + D('M38 24 L40 24 C46 24 50 30 50 38 C50 46 46 52 40 52 L38 52Z', TURUNCU), { sx: -1 }), 'solu kavisli tek harf'),
      sek(R(6, 2, 88, 96, TURUNCU) + G(6, 12, D('M0 0 L46 0 C74 0 88 16 88 38 C88 60 74 76 46 76 L0 76Z', SIYAH) + D('M38 24 L40 24 C46 24 50 30 50 38 C50 46 46 52 40 52 L38 52Z', TURUNCU)), 'sağı kavisli tek harf'),
      sek(R(6, 2, 88, 96, TURUNCU) + R(18, 12, 64, 76, SIYAH) + D('M18 22 C2 38 2 62 18 78Z M82 22 C98 38 98 62 82 78Z', SIYAH) + R(44, 36, 12, 28, TURUNCU), 'iki yanı kavisli, ortada dikdörtgen delik'),
    ],
    'A',
    'Harflerin düz kenarı karenin kenarına yapışık; katlanınca düz kenarlar dışta kalır, kavisli taraflar ortada üst üste biner. İki deliğin ortak yeri mercek gibi ince kalır.',
  ),
];
