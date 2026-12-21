import { C, D, G, P, R, K, kalp, kose, matris, ok, s, sek, ucgen, type Ham } from '../../lib/ciz.ts';

const SIYAH = '#111827';
const YESIL = '#16a34a';
const MAVI = '#1d4ed8';
const KIRMIZI = '#ef4444';
const PEMBE = '#f472b6';
const TURUNCU = '#fb923c';
const GOK = '#38bdf8';
const orta = (ic: string, r = 0) => G(50, 50, ic, { r });

/* 1: şekil + sağ üstte küçük daire */
const cift = (ic: string, top = '#22c55e') => G(44, 58, ic) + C(70, 28, 17, top);
const coks = (n: number, c: string, don = 0) => P(kose(n, 32, 0, 0, 0, don), c);

const kare = (c: string) => R(24, 24, 52, 52, c);
const uc = (c: string) => G(50, 55, ucgen(36, c));
const daire = (c: string) => C(50, 50, 29, c);

/* 3 */
const ok2 = P('-16,34 -16,-14 0,-34 16,-14 16,34 0,20', SIYAH);
const uc3 = P('0,-34 22,30 -22,30', SIYAH);

/* 5 */
const kucuk = (x: number, y: number, c: string) => R(x - 13, y - 13, 26, 26, c);

/* 6: iki üçgen; yon derece, ilk çizilen altta kalır */
const uc6 = (c: string, r: number) => orta(ucgen(34, c), r);

/* 7 */
const dis7 = { kare: (c: string) => R(20, 20, 60, 60, c), ucgen: (c: string) => G(50, 56, ucgen(42, c)), daire: (c: string) => C(50, 50, 34, c) };
const ic7 = { kare: (c: string) => R(39, 39, 22, 22, c), ucgen: (c: string) => G(50, 53, ucgen(15, c)), daire: (c: string) => C(50, 61, 12, c) };

/* 11: altı yapraklı çiçek; boyalı yapraklar */
const yaprak = (c: string) => D('M0 0 C-14 -12 -13 -32 0 -44 C13 -32 14 -12 0 0Z', c, K('#fff', 1.5));
const cicek = (boya: number[], c: string) => orta([0, 1, 2, 3, 4, 5].map((i) => G(0, 0, yaprak(boya.includes(i) ? c : '#22a052'), { r: i * 60 - 30 })).join(''));
const MOR = '#7c3aed';

/* 12: sol dar, sağ geniş */
const ikili = (sol: string, sag: string, k: number) => R(12, 28, 76 * k, 44, sol) + R(12 + 76 * k, 28, 76 * (1 - k), 44, sag);

/** Deneme 4 — matris, 12 soru */
export const k4 = (): Ham[] => [
  s('matris', 'Soru işareti yerine hangi şekil gelmelidir?', matris([cift(R(-26, -26, 52, 52, TURUNCU)), cift(ucgen(34, KIRMIZI)), cift(P(kose(5, 36, 0.45), MAVI)), cift(coks(4, TURUNCU)), cift(coks(5, KIRMIZI)), cift(coks(8, MAVI, 22.5)), cift(coks(6, TURUNCU)), cift(P('-28,-28 26,-28 30,28 -22,28', KIRMIZI)), null]), [sek(cift(kalp(30, MAVI)), 'mavi kalp, yeşil daire'), sek(cift(kalp(30, KIRMIZI)), 'kırmızı kalp, yeşil daire'), sek(cift(kalp(30, TURUNCU)), 'turuncu kalp, yeşil daire'), sek(cift(kalp(30, MAVI), SIYAH), 'mavi kalp, siyah daire')], 'A', 'Üçüncü sütundaki şekiller hep mavi, köşedeki daire hep yeşil. Mavi kalp ve yeşil daire olmalı.'),
  s('matris', 'Soru işareti yerine hangi şekil gelmelidir?', matris([kare(SIYAH), uc(MAVI), daire('#22c55e'), kare(SIYAH), uc(MAVI), daire('#22c55e'), kare(SIYAH), uc(MAVI), null]), [sek(daire('#22c55e'), 'yeşil daire'), sek(daire(MAVI), 'mavi daire'), sek(daire(SIYAH), 'siyah daire'), sek(daire(KIRMIZI), 'kırmızı daire')], 'A', 'Üç satır da birbirinin aynısı: siyah kare, mavi üçgen, yeşil daire.'),
  s('matris', 'Soru işareti yerine hangi şekil gelmelidir?', matris([orta(ok(36, SIYAH)), orta(ok(36, SIYAH), 90), orta(ok(36, SIYAH), 180), orta(ok2, 90), orta(ok2, 180), orta(ok2, 270), orta(uc3, 180), orta(uc3, 270), null]), [sek(orta(uc3, 90), 'sağa bakan üçgen'), sek(orta(uc3, 180), 'aşağı bakan üçgen'), sek(orta(uc3, 270), 'sola bakan üçgen'), sek(orta(uc3), 'yukarı bakan üçgen')], 'D', 'Her satırda şekil saat yönünde çeyrek tur dönüyor. Aşağı, sola, sonra yukarı bakar.'),
  s('matris', 'Soru işareti yerine hangi kare gelmelidir?', matris([kare(PEMBE), kare('#84cc16'), kare(GOK), kare('#84cc16'), kare(GOK), kare(PEMBE), kare(GOK), kare(PEMBE), null]), [sek(kare(GOK), 'mavi kare'), sek(kare(PEMBE), 'pembe kare'), sek(kare('#84cc16'), 'yeşil kare'), sek(kare(SIYAH), 'siyah kare')], 'C', 'Her satırda pembe, yeşil ve mavi birer kez var. Son satırda yeşil eksik.'),
  s(
    'matris',
    'Soru işareti yerine hangi kutu gelmelidir?',
    matris([kucuk(50, 50, '#22c55e'), kucuk(24, 24, TURUNCU), kucuk(24, 76, '#c084fc'), kucuk(50, 50, TURUNCU), kucuk(24, 24, '#c084fc'), kucuk(24, 76, '#22c55e'), kucuk(50, 50, '#c084fc'), kucuk(24, 24, '#22c55e'), null]),
    [sek(kucuk(24, 24, TURUNCU), 'sol üstte turuncu kare'), sek(kucuk(76, 24, TURUNCU), 'sağ üstte turuncu kare'), sek(kucuk(76, 76, TURUNCU), 'sağ altta turuncu kare'), sek(kucuk(24, 76, TURUNCU), 'sol altta turuncu kare')],
    'D',
    'Üçüncü sütunda kare hep sol altta. Son satırda mor ve yeşil var, turuncu eksik. Sol altta turuncu kare olmalı.',
    'Kaynakta A ve B seçenekleri aynıydı; A sol üst köşeye alındı.',
  ),
  s('matris', 'Soru işareti yerine hangi şekil gelmelidir?', matris([uc6('#16a34a', 0), uc6('#a21caf', 180), uc6('#a21caf', 0) + uc6('#16a34a', 180), uc6(SIYAH, 270), uc6('#dc2626', 90), uc6('#dc2626', 270) + uc6(SIYAH, 90), uc6('#2563eb', 90), uc6('#ec4899', 270), null]), [sek(uc6('#ec4899', 270) + uc6('#2563eb', 90), 'önde sağa bakan mavi, arkada sola bakan pembe üçgen'), sek(uc6('#2563eb', 270) + uc6('#ec4899', 90), 'önde sağa bakan pembe, arkada sola bakan mavi üçgen'), sek(uc6('#ec4899', 90) + uc6('#2563eb', 270), 'önde sola bakan mavi, arkada sağa bakan pembe üçgen'), sek(uc6('#2563eb', 90) + uc6('#ec4899', 270), 'önde sola bakan pembe, arkada sağa bakan mavi üçgen')], 'C', 'İki üçgen de ters dönüyor, sonra üst üste geliyor; birinci kutudaki hep önde. Mavi sola bakar ve öndedir, pembe sağa bakar ve arkadadır.'),
  s('matris', 'Soru işareti yerine hangi şekil gelmelidir?', matris([dis7.kare(GOK) + ic7.ucgen(SIYAH), dis7.ucgen(SIYAH) + ic7.daire(KIRMIZI), dis7.daire(KIRMIZI) + ic7.kare(GOK), dis7.ucgen(SIYAH) + ic7.daire(KIRMIZI), dis7.daire(KIRMIZI) + ic7.kare(GOK), dis7.kare(GOK) + ic7.ucgen(SIYAH), dis7.daire(KIRMIZI) + ic7.kare(GOK), dis7.kare(GOK) + ic7.ucgen(SIYAH), null]), [sek(dis7.ucgen(KIRMIZI) + ic7.daire(SIYAH), 'kırmızı üçgenin içinde siyah daire'), sek(dis7.ucgen(SIYAH) + ic7.daire(KIRMIZI), 'siyah üçgenin içinde kırmızı daire'), sek(dis7.daire(SIYAH) + G(0, -2, ic7.ucgen(KIRMIZI)), 'siyah dairenin içinde kırmızı üçgen'), sek(R(18, 18, 64, 64, GOK) + R(23, 23, 54, 54, SIYAH) + C(50, 50, 12, KIRMIZI), 'siyah karenin içinde kırmızı daire')], 'B', 'Her satırda aynı üç resim var, yalnız yerleri değişiyor. Son satırda siyah üçgen içinde kırmızı daire eksik.'),
  s('matris', 'Soru işareti yerine hangi şekil gelmelidir?', matris([kare(PEMBE), uc('#0891b2'), daire(MOR), uc('#0891b2'), daire(MOR), kare(PEMBE), uc('#0891b2'), daire(MOR), null]), [sek(daire(MOR), 'mor daire'), sek(kare(MOR), 'mor kare'), sek(uc('#0891b2'), 'mavi üçgen'), sek(kare(PEMBE), 'pembe kare')], 'D', 'Her satırda bir kare, bir üçgen ve bir daire var. Son satırda pembe kare eksik.'),
  s('matris', 'Soru işareti yerine hangi ok gelmelidir?', matris([orta(ok(36, TURUNCU), 90), orta(ok(36, KIRMIZI)), orta(ok(36, MAVI), 180), orta(ok(36, YESIL)), orta(ok(36, '#facc15'), 270), orta(ok(36, '#c084fc'), 90), orta(ok(36, PEMBE), 225), orta(ok(36, SIYAH), 135), null]), [sek(orta(ok(36, GOK)), 'yukarı bakan açık mavi ok'), sek(orta(ok(36, TURUNCU), 315), 'sol üste bakan turuncu ok'), sek(orta(ok(36, TURUNCU)), 'yukarı bakan turuncu ok'), sek(orta(ok(36, GOK), 315), 'sol üste bakan açık mavi ok')], 'D', 'Üçüncü ok, ikincinin tam tersine bakar: sağ altın tersi sol üsttür. Her okun rengi başka; turuncu kullanılmış, açık mavi kullanılmamış.'),
  s('matris', 'Şekiller ve renkler ikişer kez kullanılıyor. Soru işareti yerine hangisi gelmelidir?', matris([uc(MAVI), kare('#facc15'), R(12, 28, 76, 44, KIRMIZI), kare(KIRMIZI), '', uc('#22c55e'), daire(MAVI), R(12, 28, 76, 44, '#22c55e'), null]), [sek(daire('#facc15'), 'sarı daire'), sek(daire('#22c55e'), 'yeşil daire'), sek(uc('#facc15'), 'sarı üçgen'), sek(uc(KIRMIZI), 'kırmızı üçgen')], 'A', 'Üçgen, kare ve dikdörtgenden ikişer tane var; daire bir tane. Mavi, kırmızı ve yeşilden ikişer tane var; sarı bir tane. Sarı daire eksik.'),
  s('matris', 'Soru işareti yerine hangi çiçek gelmelidir?', matris([cicek([0, 3], SIYAH), cicek([1, 4], SIYAH), cicek([2, 5], SIYAH), cicek([1, 4], KIRMIZI), cicek([2, 5], KIRMIZI), cicek([0, 3], KIRMIZI), cicek([2, 5], MOR), cicek([0, 3], MOR), null]), [sek(cicek([1, 4], MOR), 'sağ üst ve sol alt yaprağı mor'), sek(cicek([1, 5], MOR), 'sağ üst ve sol yaprağı mor'), sek(cicek([3, 4], MOR), 'alttaki iki yaprağı mor'), sek(cicek([2, 5], MOR), 'sağ ve sol yaprağı mor')], 'A', 'Boyalı iki yaprak karşılıklı durur ve her satırda üç yönden birer kez geçer. Son satırda sağ üst ile sol alt yönü eksik.'),
  s('matris', 'Soru işareti yerine hangi şekil gelmelidir?', matris([kare(PEMBE), kare(MAVI), kare('#a21caf'), ikili(GOK, PEMBE, 0.33), ikili('#84cc16', MAVI, 0.33), null, kare(GOK), kare('#84cc16'), kare('#dc2626')]), [sek(ikili('#a21caf', '#dc2626', 0.36), 'solda dar mor, sağda geniş kırmızı'), sek(ikili('#dc2626', '#a21caf', 0.67), 'solda geniş kırmızı, sağda dar mor'), sek(ikili('#a21caf', '#dc2626', 0.67), 'solda geniş mor, sağda dar kırmızı'), sek(ikili('#dc2626', '#a21caf', 0.33), 'solda dar kırmızı, sağda geniş mor')], 'D', 'Ortadaki kutuda alttaki renk solda ve dar, üstteki renk sağda ve geniş. Son sütunda solda dar kırmızı, sağda geniş mor olur.'),
];
