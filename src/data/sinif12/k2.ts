import { C, D, E, G, INK, K, L, P, R, RENK, dilim, iliski, kalp, kose, matris, govde, s, sek, soru, ucgen, type Ham } from '../../lib/ciz.ts';

const SIYAH = '#111827';
const KIRMIZI = '#ef4444';
const MAVI = '#1d4ed8';
const YESIL = '#16a34a';
const orta = (ic: string, r = 0) => G(50, 50, ic, { r });

/* 1–3 */
const kalp1 = (c: string) => orta(kalp(28, c));
const sekizgen = (c: string) => orta(P(kose(8, 32, 0, 0, 0, 22.5), c));
const yildiz = (c: string) => orta(P(kose(5, 36, 0.45), c));
const daire = (c: string) => C(50, 50, 28, c);
const dik = (c: string, yatay: boolean) => (yatay ? R(15, 30, 70, 40, c) : R(30, 15, 40, 70, c));
const MOR = '#c084fc';

/* 4: dönen üç ok; adim = kaç çeyrek tur (sola doğru) */
const halka = (adim: number) => {
  const yay = (renk: string, a: number) => {
    const p = (d: number, r: number) => `${(Math.cos((d * Math.PI) / 180) * r).toFixed(1)} ${(Math.sin((d * Math.PI) / 180) * r).toFixed(1)}`;
    return `<path d="M${p(a + 45, 32)} A32 32 0 0 0 ${p(a - 38, 32)}" fill="none" stroke="${renk}" stroke-width="10"/>` + P([p(a - 34, 43), p(a - 34, 21), p(a - 60, 33)].join(' '), renk);
  };
  return orta(yay('#db2777', -90) + yay(MAVI, 30) + yay(YESIL, 150), -90 * adim);
};

/* 5 */
const dik5 = (c: string) => L(50, 14, 50, 86, 10, c, '');
const yat5 = (c: string) => L(14, 50, 86, 50, 10, c, '');
const sagIn = (c: string) => L(24, 24, 76, 76, 10, c, '');
const sagCik = (c: string) => L(24, 76, 76, 24, 10, c, '');

/* 6 */
const nokta = (x: number, y: number, c: string) => C(x, y, 17, c);

/* 7 */
const ok7 = P('-36,-14 -2,-14 -2,-32 36,0 -2,32 -2,14 -36,14', KIRMIZI);
const uc7 = P('-32,-28 34,0 -32,28', SIYAH);
const bos7 = P('-28,-32 34,0 -28,32', KIRMIZI) + P('-14,-13 12,0 -14,13', '#fff');

/* 8 */
const zar8 = (...v: [number, number][]) => v.map(([x, y]) => C(x, y, 12, SIYAH)).join('');
const DORT: [number, number][] = [[25, 25], [75, 25], [25, 75], [75, 75]];

/* 9 */
const DIS = { kare: R(20, 20, 60, 60, SIYAH), ucgen: G(50, 55, ucgen(40, SIYAH)), daire: C(50, 50, 33, SIYAH) };
const IC = { ucgen: G(50, 53, ucgen(17, '#fff')), daire: C(50, 58, 13, KIRMIZI), kare: R(38, 38, 24, 24, RENK.acikMavi) };
const ic9 = (d: keyof typeof DIS, i: keyof typeof IC) => DIS[d] + (d === 'daire' && i === 'daire' ? C(50, 50, 13, KIRMIZI) : IC[i]);

/* 10 */
const kare10 = R(22, 22, 56, 56, '#22c55e');
const uc10 = G(50, 53, ucgen(18, '#fb923c'));
const cizgi10 = L(50, 6, 50, 94, 12, SIYAH, '');

/* 11: çapraz şeritler. Pencere (62,50)–(142,130) */
const serit = (kalin: number, kay: number, w: number, fon = '#facc15') =>
  R(0, 0, w, w, fon) + Array.from({ length: Math.ceil((2 * w) / kalin / 2) + 2 }, (_, i) => { const t = kay + i * 2 * kalin; return P(`${t},0 ${t + kalin},0 ${t + kalin - w},${w} ${t - w},${w}`, SIYAH); }).join('');
const SERIT = serit(17, -28, 200);

/* 12: dik çubuklar. Pencere (118,14)–(208,104) */
const cubuk = (v: [number, number][], h: number) => v.map(([x, w]) => R(x, 0, w, h, '#ef4444')).join('');

/* 13: dalgalar. Pencere (62,50)–(142,130) */
const DALGA = ['#fde68a', '#67c67f', '#fbcfe8', '#fb923c', '#7dd3e0'];
const dalga = (renk: string[]) => {
  const x = (k: number, y: number) => k * 25 - 104 + y * 0.62 + 13 * Math.sin((y / 200) * Math.PI * 2.4);
  const bant = (k: number) => {
    const ys = Array.from({ length: 41 }, (_, i) => i * 5);
    const sol = ys.map((y) => `${x(k, y).toFixed(1)},${y}`);
    const sag = ys.map((y) => `${(x(k + 1, y) + 0.6).toFixed(1)},${y}`).reverse();
    return P([...sol, ...sag].join(' '), renk[(k + 7) % 5]);
  };
  return Array.from({ length: 17 }, (_, i) => bant(i - 2)).join('');
};
const dalgaSec = (renk: string[], ad: string) => sek(G(-62, -50, dalga(renk)), ad, 80);

/* 14: labirent. Pencere (132,8)–(284,160) */
const TUGLA = '#dc6b63';
const yol = (v: [number, number, number, number][]) => v.map((r) => R(...r, '#fff')).join('');
const LABIRENT =
  R(0, 0, 372, 364, TUGLA) +
  yol([[0, 46, 264, 25], [239, 46, 25, 215], [110, 236, 154, 25], [110, 175, 25, 86], [300, 0, 25, 322], [47, 297, 278, 25], [47, 111, 25, 211], [47, 111, 149, 25], [171, 111, 25, 89]]);
const labKes = (x: number, y: number, ad: string) => sek(G(-x, -y, LABIRENT), ad, 152);

/* 15 */
const cicek = (yaprak: string, goz: string) => orta(Array.from({ length: 5 }, (_, i) => G(0, 0, E(0, -23, 14, 17, yaprak, K(INK, 3)), { r: i * 72 })).join('') + C(0, 0, 14, yaprak) + C(0, 0, 10, goz, K(INK, 3)));

/* 16: zürafa başı */
const bas = (ten: string, benek: string) =>
  R(-15, -4, 16, 50, ten, K('#92400e', 2)) + [[-10, 14], [-3, 24], [-10, 34], [-4, 42]].map(([x, y]) => C(x, y, 3.2, benek)).join('') +
  D('M-24 -24 C-36 -24 -36 -10 -20 -10Z', ten, K('#92400e', 2)) + L(-12, -20, -16, -38, 4, '#92400e') + L(0, -22, 0, -40, 4, '#92400e') + C(-16, -40, 5, benek) + C(0, -42, 5, benek) +
  D('M-22 -14 C-20 -28 4 -28 14 -20 L34 -10 C46 -2 42 14 30 12 L0 4 C-16 2 -24 -4 -22 -14Z', ten, K('#92400e', 2)) + E(34, 1, 9, 11, benek) + C(36, -3, 2) + C(37, 4, 2) + C(-2, -14, 6, '#fff') + C(0, -14, 3);
const Z1 = bas('#fbbf24', '#b45309');
const Z2 = bas('#fdba74', '#9a3412');

/* 17 */
const topRenk = (rows: string, renk: Record<string, string>) => rows.split('/').map((r, i) => [...r].map((c, j) => C(12.5 + j * 15, 12.5 + i * 15, 6.6, renk[c])).join('')).join('');
const KS = { X: SIYAH, O: KIRMIZI };
const MT = { X: MAVI, O: '#fb923c' };

/* 19: renkli ve gri hayvanlar */
const kus = (a: string, b: string, c: string) =>
  D('M88 40 L66 46 C60 28 52 14 40 8 C42 22 40 34 34 42 C26 34 14 36 12 46 L6 50 L13 53 C18 66 38 70 58 60 L92 54 L82 48Z', a, K(c, 2)) + D('M40 58 C32 70 22 76 12 78 C26 84 46 78 54 61Z', b, K(c, 2)) + D('M16 54 C24 62 40 62 54 56', 'none', K(b, 3)) + C(21, 46, 2.6, SIYAH);
const balik = (a: string, b: string, c: string) =>
  P('8,30 30,48 8,70 14,50', b, K(c, 2)) + D('M30 24 Q50 8 68 26Z', b, K(c, 2)) + E(56, 50, 34, 27, a, K(c, 2)) + D('M44 26 Q36 50 44 74 L52 76 Q44 50 52 24Z M60 23 Q52 50 60 77 L68 75 Q60 50 68 25Z', b) + C(78, 44, 4, SIYAH) + D('M82 58 Q86 56 88 54', 'none', K(c, 2.5));
type Yengec = { a: string; b: string; c: string; tur?: 'asil' | 'alcak' | 'yuksek' | 'yuvarlak' };
const yengec = ({ a, b, c, tur = 'asil' }: Yengec) => {
  const k = K(c, 2.5);
  const kiskac = (x: number, y: number, r: number, yon: number) => G(x, y, dilim(0, 0, r, 180, 300, a), { r: yon });
  const [kx, ky, kr] = tur === 'alcak' ? [10, 48, 11] : tur === 'yuksek' ? [26, 16, 12] : tur === 'yuvarlak' ? [9, 36, 8] : [14, 28, 13];
  const gy = tur === 'yuvarlak' ? 58 : 62;
  const bacak = [0, 1, 2].map((i) => D(`M${30 + i * 5} ${gy + 10 + i * 3} L${10 + i * 7} ${gy + 14 + i * 7} L${8 + i * 7} ${gy + 24 + i * 5}`, 'none', K(a, 4))).join('');
  const kol = D(`M${32} ${gy - 4} L${kx + 3} ${gy - 10} L${kx} ${ky}`, 'none', K(a, 5)) + kiskac(kx, ky, kr, tur === 'alcak' ? -50 : 0);
  const yan = bacak + kol;
  const ey = tur === 'yuvarlak' ? 32 : 38;
  return (
    yan + G(100, 0, yan, { sx: -1 }) + (tur === 'yuvarlak' ? C(50, gy, 29, a, k) : E(50, gy, 27, 18, a, k)) + (tur === 'asil' || tur === 'yuksek' ? E(50, gy + 8, 16, 8, b) : '') +
    L(41, gy - 14, 40, ey, 4, a) + L(59, gy - 14, 60, ey, 4, a) + [40, 60].map((x) => C(x, ey, 8, '#fff', k) + C(x, ey, 3.5, SIYAH)).join('') +
    (tur === 'alcak' ? D('M42 64 Q50 71 58 64', 'none', K('#fff', 2.5)) : tur === 'yuvarlak' ? D('M34 60 Q50 80 66 60', 'none', K('#fff', 3)) : '')
  );
};
const GRI = { a: '#64748b', b: '#cbd5e1', c: '#334155' };

/* 20 */
const DT = '#fb923c';

/** Deneme 2 — 20 soru */
export const k2 = (): Ham[] => [
  s('matris', 'Soru işareti yerine hangi kalp gelmelidir?', matris([kalp1('#fb923c'), kalp1('#ec4899'), kalp1('#38bdf8'), kalp1('#ec4899'), kalp1('#38bdf8'), kalp1('#fb923c'), kalp1('#38bdf8'), kalp1('#fb923c'), null]), [sek(kalp1('#dc2626'), 'kırmızı kalp'), sek(kalp1('#fb923c'), 'turuncu kalp'), sek(kalp1('#38bdf8'), 'mavi kalp'), sek(kalp1('#ec4899'), 'pembe kalp')], 'D', 'Her satırda turuncu, pembe ve mavi kalp birer kez var. Son satırda pembe eksik.'),
  s('matris', 'Soru işareti yerine hangi şekil gelmelidir?', matris([yildiz(MAVI), yildiz(MAVI), yildiz(MAVI), daire(KIRMIZI), daire(KIRMIZI), daire(KIRMIZI), sekizgen(YESIL), sekizgen(YESIL), null]), [sek(sekizgen(KIRMIZI), 'kırmızı sekizgen'), sek(sekizgen(MAVI), 'mavi sekizgen'), sek(daire(YESIL), 'yeşil daire'), sek(sekizgen(YESIL), 'yeşil sekizgen')], 'D', 'Her satırda üç şekil birbirinin aynısı. Son satır yeşil sekizgenlerin satırı.'),
  s('matris', 'Soru işareti yerine hangi şekil gelmelidir?', matris([dik(MOR, true), dik(MOR, false), dik(MOR, true), dik('#fb923c', false), dik('#fb923c', true), dik('#fb923c', false), dik(MAVI, true), dik(MAVI, false), null]), [sek(dik(MAVI, true), 'yatık mavi dikdörtgen'), sek(dik('#fb923c', true), 'yatık turuncu dikdörtgen'), sek(dik('#fb923c', false), 'dik turuncu dikdörtgen'), sek(dik(MAVI, false), 'dik mavi dikdörtgen')], 'A', 'Satırdaki renk aynı kalır. Şekil bir yatık, bir dik, yine yatık olur: yatık mavi dikdörtgen.'),
  s('matris', 'Soru işareti yerine hangi şekil gelmelidir?', matris([halka(0), halka(1), halka(2), halka(3), halka(0), halka(1), halka(2), halka(3), null]), [sek(halka(2), 'pembe ok altta'), sek(halka(3), 'pembe ok sağda'), sek(halka(0), 'pembe ok üstte'), sek(halka(1), 'pembe ok solda')], 'C', 'Pembe oku izle: üstte, solda, altta, sağda; sonra yine üstte. Halka her adımda çeyrek tur dönüyor. Sağdan sonra yeniden üste gelir.'),
  s('matris', 'Soru işareti yerine hangi şekil gelmelidir?', matris([dik5(KIRMIZI), yat5(SIYAH), dik5(KIRMIZI) + yat5(SIYAH), sagIn(KIRMIZI), yat5(SIYAH), sagIn(KIRMIZI) + yat5(SIYAH), sagCik(KIRMIZI), sagIn(SIYAH), null]), [sek(sagCik(KIRMIZI) + sagIn(SIYAH), 'siyah çizgi, sağa yükselen kırmızı çizginin üstünde'), sek(sagIn(SIYAH) + sagCik(KIRMIZI), 'kırmızı çizgi, siyah çizginin üstünde'), sek(sagCik(KIRMIZI) + yat5(SIYAH), 'yatay siyah çizgi, kırmızı çizginin üstünde'), sek(sagIn(KIRMIZI) + sagCik(SIYAH), 'siyah çizgi, sağa alçalan kırmızı çizginin üstünde')], 'A', 'İlk iki çizgi üst üste konuyor ve siyah çizgi hep üstte kalıyor. Çizgilerin yönü değişmez.'),
  s('matris', 'Soru işareti yerine hangi kutu gelmelidir?', matris([nokta(25, 25, KIRMIZI), nokta(75, 25, YESIL), nokta(75, 25, MAVI), nokta(75, 75, YESIL), nokta(25, 25, MAVI), nokta(75, 25, KIRMIZI), nokta(75, 75, MAVI), nokta(75, 75, KIRMIZI), null]), [sek(nokta(25, 25, YESIL), 'sol üstte yeşil nokta'), sek(nokta(25, 75, YESIL), 'sol altta yeşil nokta'), sek(nokta(75, 75, YESIL), 'sağ altta yeşil nokta'), sek(nokta(75, 25, YESIL), 'sağ üstte yeşil nokta')], 'A', 'Her satırda kırmızı, mavi ve yeşil birer kez var: yeşil eksik. Sol üstten çapraz inen kutularda nokta hep sol üst köşede; sonuncusu da öyle olmalı.'),
  s('matris', 'Soru işareti yerine hangi şekil gelmelidir?', matris([orta(ok7), orta(ok7, 180), orta(uc7, 180), orta(uc7), orta(bos7, 180), null], 2), [sek(orta(bos7, 180), 'sola bakan içi boş üçgen'), sek(orta(bos7, 90), 'aşağı bakan içi boş üçgen'), sek(orta(bos7), 'sağa bakan içi boş üçgen'), sek(orta(bos7, -90), 'yukarı bakan içi boş üçgen')], 'C', 'Yan yana duran iki şekil birbirine ters bakıyor. Soldaki üçgen sola bakıyorsa sağdaki sağa bakar.'),
  s('sayi', 'Soru işareti yerine hangisi gelmelidir?', matris([zar8([50, 50]), zar8([50, 24], [26, 74], [74, 74]), zar8([50, 26], [50, 74]), zar8(...DORT), zar8(...DORT), null], 2), [sek(zar8(...DORT), '4 nokta'), sek(zar8(...DORT, [50, 50]), '5 nokta'), sek(zar8([50, 24], [26, 74], [74, 74]), '3 nokta'), sek(zar8([25, 20], [75, 20], [25, 50], [75, 50], [25, 80], [75, 80]), '6 nokta')], 'D', 'Her satırda sağdaki kutuda 2 nokta fazla var: 1’den 3, 2’den 4 oluyor. 4’e 2 daha eklenince 6 olur.'),
  s('matris', 'Soru işareti yerine hangi şekil gelmelidir?', matris([ic9('kare', 'ucgen'), ic9('ucgen', 'daire'), ic9('daire', 'kare'), ic9('ucgen', 'daire'), ic9('daire', 'kare'), ic9('kare', 'ucgen'), ic9('daire', 'daire'), ic9('kare', 'kare'), null]), [sek(ic9('ucgen', 'daire'), 'siyah üçgenin içinde kırmızı daire'), sek(ic9('kare', 'ucgen'), 'siyah karenin içinde beyaz üçgen'), sek(ic9('ucgen', 'ucgen'), 'siyah üçgenin içinde beyaz üçgen'), sek(ic9('kare', 'kare'), 'siyah karenin içinde mavi kare')], 'C', 'Son satırda dışta daire ile kare var, üçgen eksik. İçte kırmızı daire ile mavi kare var, beyaz üçgen eksik. İkisi birleşir.'),
  s('matris', 'Soru işareti yerine hangi şekil gelmelidir?', matris([C(50, 50, 32, MAVI) + C(50, 50, 16, '#fde047'), L(22, 78, 78, 22, 10, KIRMIZI, ''), C(50, 50, 32, MAVI) + L(16, 84, 84, 16, 10, KIRMIZI, '') + C(50, 50, 16, '#fde047'), kare10 + uc10, cizgi10, null]), [sek(kare10 + uc10 + cizgi10, 'çizgi en üstte'), sek(kare10 + cizgi10 + uc10, 'çizgi karenin üstünde, üçgenin altında'), sek(cizgi10 + kare10 + uc10, 'çizgi en altta'), sek(cizgi10 + kare10, 'üçgeni olmayan kare, çizgi altta')], 'B', 'Üst satırda çizgi, büyük şeklin üstünden ama ortadaki küçük şeklin altından geçiyor. Alt satırda da öyle olur.'),
  s('butun', 'Resmin eksik parçası hangisidir?', govde(200, 200, SERIT + soru(62, 50, 80)), [sek(G(-62, -50, SERIT), 'şeritleri resme uyan parça', 80), sek(serit(9, -12, 80), 'ince şeritli parça', 80), sek(serit(24, -20, 80), 'kalın şeritli parça', 80), sek(G(-79, -50, SERIT), 'şeritleri kaymış parça', 80)], 'A', 'Şeritlerin kalınlığı aynı olmalı ve boşluğun kenarındaki her siyah şerit, parçada siyah olarak devam etmeli. Bunu yalnız A sağlar.'),
  s('butun', 'Resmin eksik parçası hangisidir?', govde(230, 200, R(0, 0, 230, 200, '#fff') + cubuk([[0, 30], [50, 30], [100, 30], [150, 30], [200, 30]], 200) + soru(118, 14, 90)), [sek(R(0, 0, 90, 90, '#fff') + cubuk([[5, 30], [55, 30]], 90), 'iki kalın çubuk', 90), sek(R(0, 0, 90, 90, '#fff') + cubuk([[0, 12], [32, 30], [82, 8]], 90), 'solda dar, ortada kalın, sağda dar çubuk', 90), sek(R(0, 0, 90, 90, '#fff') + cubuk([[0, 22], [42, 30]], 90), 'solda orta, ortada kalın çubuk', 90), sek(R(0, 0, 90, 90, '#fff') + cubuk([[0, 8], [22, 18], [52, 18], [80, 10]], 90), 'dört ince çubuk', 90)], 'B', 'Boşluğun altındaki çubukları yukarı doğru uzat: solda dar bir parça, ortada bir bütün çubuk, sağda dar bir parça görünür.'),
  s('butun', 'Resmin eksik parçası hangisidir?', govde(200, 200, dalga(DALGA) + soru(62, 50, 80)), [
    dalgaSec(DALGA.map((c, i) => (i === 1 ? '#dc2626' : c)), 'yeşil yerine kırmızı dalga'),
    dalgaSec(DALGA.map((c, i) => (i === 4 ? '#c084fc' : c)), 'mavi yerine mor dalga'),
    dalgaSec(DALGA.map((c, i) => (i === 2 ? '#fde047' : c)), 'pembe yerine sarı dalga'),
    dalgaSec(DALGA, 'yeşil, pembe, turuncu ve mavi dalgalar'),
  ], 'D', 'Kenardaki renkleri boşluğun içine doğru izle: yeşil, pembe, turuncu ve mavi dalgalar aynı sırayla devam etmeli.'),
  s('butun', 'Resmin eksik parçası hangisidir?', govde(372, 364, LABIRENT + soru(132, 8, 152)), [
    labKes(132, 8, 'sağda boydan boya duvar, içinde iki köşe'),
    sek(R(0, 0, 152, 152, TUGLA) + yol([[0, 38, 152, 25], [142, 38, 10, 114], [0, 103, 104, 25], [79, 103, 25, 49]]), 'sağda duvarı olmayan parça', 152),
    labKes(112, 40, 'üst duvarı ince parça'),
    labKes(205, 4, 'dik duvarları çok olan parça'),
  ], 'A', 'Boşluğun kenarlarına bak: üstte kalın duvar sürüyor, sağda duvar aşağı iniyor, soldan gelen iki beyaz yol içeride aşağı dönüyor. Hepsi yalnız A’da var.'),
  s('analoji', 'Soru işareti yerine hangi çiçek gelmelidir?', iliski(cicek('#60a5fa', '#facc15'), cicek('#facc15', '#60a5fa'), cicek('#ef4444', '#22c55e')), [sek(cicek('#60a5fa', '#ef4444'), 'mavi yapraklı, ortası kırmızı çiçek'), sek(cicek('#22c55e', '#ef4444'), 'yeşil yapraklı, ortası kırmızı çiçek'), sek(cicek('#22c55e', '#60a5fa'), 'yeşil yapraklı, ortası mavi çiçek'), sek(cicek('#facc15', '#ef4444'), 'sarı yapraklı, ortası kırmızı çiçek')], 'B', 'Yaprakların rengi ile ortadaki renk yer değiştiriyor: kırmızı çiçeğin yaprakları yeşil, ortası kırmızı olur.'),
  s('analoji', 'Soru işareti yerine hangisi gelmelidir?', iliski(orta(Z1), orta(Z1, 90), orta(Z2, -90)), [sek(orta(Z2, -90), 'boynuzları solda, boynu sağda'), sek(orta(Z2, 180), 'boynuzları altta, boynu yukarıda'), sek(orta(Z2, 90), 'boynuzları sağda, boynu solda'), sek(orta(Z2), 'boynuzları yukarıda, boynu aşağıda')], 'D', 'Resim saat yönünde çeyrek tur dönüyor. Sola bakan boynuzlar yukarı gelir, sağdaki boyun aşağı iner.'),
  s('analoji', 'Soru işareti yerine hangisi gelmelidir?', iliski(topRenk('OOOOOO/OXXXXO/OXXXXO/OXOOXO/OXOOXO/OXXXXO', KS), topRenk('XXXXXX/XOOOOX/XOOOOX/XOXXOX/XOXXOX/XOOOOX', KS), topRenk('XXXXXO/OOOOXO/OXXXXO/OXOOXO/OXXXXO/OOOOOO', MT)), [
    sek(topRenk('OOOOOX/XXXXOX/XOOOOX/XOXXOX/XOXXOX/XOOOOX', MT), 'alt satırında turuncular var'),
    sek(topRenk('OOOOOX/XXXXOX/XOOOOX/XOOOOX/XOXXOX/XOOOOX', MT), 'dördüncü satırı turuncu ağırlıklı'),
    sek(topRenk('OOOOOX/XXXXOX/XOOOOX/XOXXOX/XOOOOX/XXXXXX', MT), 'alt satırı tamamen mavi'),
    sek(topRenk('OOOOOX/XXXXOX/XOXXOX/XOXXOX/XOXXOX/OOOOOO', MT), 'alt satırı tamamen turuncu'),
  ], 'C', 'Renkler yer değiştiriyor: mavi olan turuncu, turuncu olan mavi olur. En alttaki turuncu satır tamamen mavi olmalı; yalnız C’de böyle.'),
  s('matris', 'Soru işareti yerine hangi daire gelmelidir?', matris([daire(KIRMIZI), daire(MAVI), daire(SIYAH), daire(SIYAH), daire(KIRMIZI), daire(MAVI), daire(MAVI), daire(SIYAH), null]), [sek(daire(MAVI), 'mavi daire'), sek(daire(KIRMIZI), 'kırmızı daire'), sek(daire(YESIL), 'yeşil daire'), sek(daire(SIYAH), 'siyah daire')], 'B', 'Her satırda kırmızı, mavi ve siyah birer kez var. Son satırda kırmızı eksik.'),
  s('analoji', 'Soru işareti yerine hangi yengeç gelmelidir?', matris([kus('#f9a8d4', '#ec4899', '#9d174d'), kus('#94a3b8', '#475569', '#1e293b'), balik('#fde047', '#0ea5e9', '#0369a1'), balik('#94a3b8', '#475569', '#1e293b'), yengec({ a: '#ef4444', b: '#fdba74', c: '#991b1b' }), null], 2), [sek(G(4, 4, yengec({ ...GRI, tur: 'alcak' }), { s: 0.92 }), 'kıskaçları aşağıda gri yengeç'), sek(G(4, 4, yengec(GRI), { s: 0.92 }), 'aynı duruşta gri yengeç'), sek(G(4, 4, yengec({ ...GRI, tur: 'yuksek' }), { s: 0.92 }), 'kıskaçları başının üstünde gri yengeç'), sek(G(4, 4, yengec({ ...GRI, tur: 'yuvarlak' }), { s: 0.92 }), 'yuvarlak gövdeli gri yengeç')], 'B', 'Sağdaki resim, soldakinin gri renkli eşi. Kıskaçların yeri ve gövdenin biçimi hiç değişmez.'),
  s('katlama', 'Üçgen içeri katlanınca hangisi oluşur?', iliski(R(8, 18, 56, 64, SIYAH) + P('64,20 94,50 64,80', DT), R(22, 18, 56, 64, SIYAH) + P('78,20 48,50 78,80', DT), R(12, 40, 76, 52, SIYAH) + P('24,40 50,10 76,40', DT)), [sek(R(12, 24, 76, 52, SIYAH) + P('24,64 50,34 76,64', DT), 'ucu yukarı bakan üçgen'), sek(R(12, 24, 76, 52, SIYAH) + P('12,26 42,50 12,74', DT), 'solda, ucu sağa bakan üçgen'), sek(R(12, 24, 76, 52, SIYAH) + P('24,24 50,54 76,24', DT), 'üst kenarda, ucu aşağı bakan üçgen'), sek(R(12, 24, 76, 52, SIYAH) + P('88,26 58,50 88,74', DT), 'sağda, ucu sola bakan üçgen')], 'C', 'Üçgen, değdiği kenardan içeri katlanıyor. Üst kenardaki üçgen içeri girince ucu aşağı bakar.'),
];
