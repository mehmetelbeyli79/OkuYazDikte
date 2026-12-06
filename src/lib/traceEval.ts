/**
 * Harf yazma (iz sürme) değerlendirmesi — saf fonksiyon, DOM'dan bağımsız.
 *
 * Eski yöntem yalnızca "kılavuzun ne kadarı kapandı" diye bakıyordu; ekranı karalamak da kılavuzu
 * kapattığı için her şey kabul ediliyordu. Yeni kurallar (hepsi sağlanmalı):
 *  1. Karalama yok:  çizilen toplam uzunluk ≤ kılavuz uzunluğunun 2,2 katı
 *  2. İsabet:        çizginin en az %80'i kılavuza yakın
 *  3. Bütünlük:      HER vuruş ayrı ayrı en az %80 kapsanmış (ör. "a"nın hem yuvarlağı hem çubuğu)
 *  4. Yön:           her vuruş kılavuz yönünde yazılmış (ilk ziyaret sırası artan)
 */
export type Pt = [number, number];

export interface GuideStroke {
  /** Vuruş boyunca eşit aralıklı örnek noktalar (başlangıçtan bitişe) */
  samples: Pt[];
  length: number;
  closed: boolean;
}

export type TraceReason = 'empty' | 'scribble' | 'offpath' | 'missing' | 'direction' | 'ok';

export interface TraceVerdict {
  reason: TraceReason;
  stars: number;
  /** Eksik ya da ters yazılan vuruşun indeksi */
  stroke?: number;
  coverage: number[];
  precision: number;
  inkRatio: number;
  direction: number[];
}

const NEAR_GUIDE = 0.18;
const NEAR_USER = 0.22;
const DOT_LEN = 0.15;

const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const polyLen = (pts: Pt[]) => pts.reduce((s, p, i) => (i ? s + dist(pts[i - 1], p) : 0), 0);

export function evaluateTrace(guides: GuideStroke[], user: Pt[][]): TraceVerdict {
  const all = user.flat();
  const base = { coverage: [] as number[], precision: 0, inkRatio: 0, direction: [] as number[] };
  if (all.length < 4) return { ...base, reason: 'empty', stars: 0 };

  const guideLen = guides.reduce((s, g) => s + Math.max(g.length, 0.1), 0);
  const ink = user.reduce((s, st) => s + polyLen(st), 0);
  const inkRatio = ink / guideLen;
  const allSamples = guides.flatMap((g) => g.samples);
  const near = (p: Pt) => allSamples.some((g) => dist(g, p) <= NEAR_USER);
  const precision = all.filter(near).length / all.length;

  // her vuruşun kapsanması — bir nokta yalnızca EN YAKIN olduğu vuruşa sayılır
  // (ör. "a"nın yuvarlağı sağ kenarda çubuğa çok yakın geçer; çubuk çizilmeden kapsanmış sayılmasın)
  const strokeDist = (p: Pt, g: GuideStroke) => Math.min(...g.samples.map((s) => dist(s, p)));
  const owned: Pt[][] = guides.map(() => []);
  for (const p of all) {
    const ds = guides.map((g) => strokeDist(p, g));
    const min = Math.min(...ds);
    ds.forEach((d, gi) => {
      if (d <= min + 0.02) owned[gi].push(p);
    });
  }
  const coverage = guides.map((g, gi) => {
    const pts = owned[gi];
    if (g.length < DOT_LEN) return pts.some((u) => dist(u, g.samples[0]) <= NEAR_USER) ? 1 : 0;
    return g.samples.filter((s) => pts.some((u) => dist(u, s) <= NEAR_GUIDE)).length / g.samples.length;
  });

  // yön: her kullanıcı noktasını en yakın vuruşa ve o vuruşun en yakın örneğine eşle,
  // her örneğin ilk ziyaret zamanını bul; ardışık örneklerde zamanın artma oranı yönü verir
  const firstVisit = guides.map((g) => new Array<number>(g.samples.length).fill(Infinity));
  let t = 0;
  for (const st of user) {
    for (const p of st) {
      t++;
      let bestG = -1;
      let bestI = -1;
      let bestD = NEAR_USER;
      guides.forEach((g, gi) =>
        g.samples.forEach((s, si) => {
          const d = dist(s, p);
          if (d < bestD) {
            bestD = d;
            bestG = gi;
            bestI = si;
          }
        }),
      );
      if (bestG >= 0 && firstVisit[bestG][bestI] === Infinity) firstVisit[bestG][bestI] = t;
    }
  }
  const direction = guides.map((g, gi) => {
    if (g.length < DOT_LEN) return 1;
    const seq = firstVisit[gi].filter((v) => v !== Infinity);
    let inc = 0;
    let dec = 0;
    for (let i = 1; i < seq.length; i++) {
      if (seq[i] > seq[i - 1]) inc++;
      else if (seq[i] < seq[i - 1]) dec++;
    }
    return inc + dec < 4 ? 1 : inc / (inc + dec);
  });

  const v = { coverage, precision, inkRatio, direction };
  if (inkRatio > 2.2) return { ...v, reason: 'scribble', stars: 0 };
  if (precision < 0.8) return { ...v, reason: 'offpath', stars: 0 };
  const missing = coverage.findIndex((c) => c < 0.8);
  if (missing >= 0) return { ...v, reason: 'missing', stars: 0, stroke: missing };
  const wrongDir = direction.findIndex((d) => d < 0.6);
  if (wrongDir >= 0) return { ...v, reason: 'direction', stars: 0, stroke: wrongDir };
  const stars = precision >= 0.92 && Math.min(...coverage) >= 0.9 && inkRatio <= 1.6 ? 3 : 2;
  return { ...v, reason: 'ok', stars };
}

export function traceMessage(v: TraceVerdict, letter: string): string {
  const n = (v.stroke ?? 0) + 1;
  switch (v.reason) {
    case 'empty':
      return 'Parmağınla yeşil noktadan başlayıp harfin üzerinden geçerek yaz!';
    case 'scribble':
      return 'Karalamışız gibi oldu. Yavaşça, sadece harfin üzerinden geçerek yazalım.';
    case 'offpath':
      return 'Çizgilerin biraz dışına çıktın. Gri yolun üzerinde kalmaya çalışalım!';
    case 'missing':
      return `${n} numaralı parçayı unuttuk. ${n} numaralı yeşil noktadan başlayıp yazalım mı?`;
    case 'direction':
      return `${letter} harfini ters yönde yazdın. ${n} numaralı yeşil noktadan başla, oku takip et.`;
    default:
      return v.stars === 3 ? 'Harfi çok güzel yazdın!' : 'Güzel yazdın!';
  }
}
