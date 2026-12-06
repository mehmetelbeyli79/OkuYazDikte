/**
 * Dik temel harflerin (MEB) yazılış yönü verisi.
 *
 * Koordinat sistemi = 4 çizgili, 3 aralıklı defter:
 *   y = 0 → 1. çizgi (üst)     — uzun harflerin başı (l, t, k, d, b, h, f)
 *   y = 1 → 2. çizgi (kesikli) — küçük harflerin başı
 *   y = 2 → 3. çizgi (kesikli) — temel çizgi (harfler buraya oturur)
 *   y = 3 → 4. çizgi (alt)     — kuyruklu harflerin sonu (g, j, p, y)
 * x ekseninde 1 birim = 1 aralık yüksekliği.
 *
 * Her vuruş (stroke) bir SVG path'idir; dizideki sıra = yazılış sırası,
 * path'in başlangıcı = kalemin konacağı nokta.
 */

export interface LetterShape {
  width: number;
  strokes: string[];
}

const f = (n: number) => +n.toFixed(3);

/** Saat yönünün tersine çizilen elips: sağ üstten başlar (a, o, d, g, c için standart) */
function ccwOval(cx: number, rx = 0.4, ry = 0.5, cy = 1.5): string {
  const k = Math.SQRT1_2;
  const x1 = f(cx + rx * k), y1 = f(cy - ry * k);
  const x2 = f(cx - rx * k), y2 = f(cy + ry * k);
  return `M${x1} ${y1} A${rx} ${ry} 0 0 0 ${x2} ${y2} A${rx} ${ry} 0 0 0 ${x1} ${y1}`;
}

/** Saat yönünde çizilen yarım-tam elips: soldan başlar (b, p'nin karnı) */
function cwBelly(left: number, rx = 0.35, ry = 0.5, cy = 1.5): string {
  const right = f(left + 2 * rx);
  return `M${left} ${cy} A${rx} ${ry} 0 0 1 ${right} ${cy} A${rx} ${ry} 0 0 1 ${left} ${cy}`;
}

const dot = (x: number, y = 0.6) => `M${x} ${y - 0.04} L${x} ${y + 0.04}`;
const twoDots = (x1: number, x2: number, y = 0.6) => [dot(x1, y), dot(x2, y)];
const cedilla = (x: number) => `M${x} 2.02 Q${f(x + 0.18)} 2.2 ${f(x - 0.06)} 2.4`;

const hump = (x: number, w = 0.6) => {
  const m = f(x + w / 2), r = f(x + w);
  return `M${x} 1.3 Q${x} 1 ${m} 1 Q${r} 1 ${r} 1.3 L${r} 2`;
};

const oShape = (): string[] => [ccwOval(0.45)];
const uShape = (): string[] => ['M0.1 1 L0.1 1.65 Q0.1 2 0.4 2 Q0.7 2 0.7 1.65', 'M0.7 1 L0.7 2'];
const sShape = (): string[] => ['M0.65 1.15 Q0.52 1 0.36 1 Q0.08 1 0.1 1.25 Q0.12 1.47 0.4 1.5 Q0.7 1.53 0.7 1.76 Q0.7 2 0.38 2 Q0.15 2 0.05 1.86'];
const cShape = (): string[] => ['M0.72 1.2 A0.38 0.5 0 1 0 0.72 1.8'];
const gShape = (): string[] => [ccwOval(0.4), 'M0.8 1 L0.8 2.6 Q0.8 3 0.42 3 Q0.15 3 0.05 2.85'];

export const LETTER_SHAPES: Record<string, LetterShape> = {
  a: { width: 0.9, strokes: [ccwOval(0.4), 'M0.8 1 L0.8 2'] },
  b: { width: 0.9, strokes: ['M0.1 0 L0.1 2', cwBelly(0.1)] },
  c: { width: 0.8, strokes: cShape() },
  ç: { width: 0.8, strokes: [...cShape(), cedilla(0.42)] },
  d: { width: 0.9, strokes: [ccwOval(0.4), 'M0.8 0 L0.8 2'] },
  e: { width: 0.85, strokes: ['M0.06 1.5 L0.76 1.5 A0.36 0.5 0 1 0 0.66 1.86'] },
  f: { width: 0.7, strokes: ['M0.66 0.15 Q0.55 0 0.42 0.02 Q0.25 0.06 0.25 0.4 L0.25 2', 'M0.05 1 L0.6 1'] },
  g: { width: 0.9, strokes: gShape() },
  ğ: { width: 0.9, strokes: [...gShape(), 'M0.22 0.5 Q0.4 0.78 0.58 0.5'] },
  h: { width: 0.85, strokes: ['M0.1 0 L0.1 2', hump(0.1)] },
  ı: { width: 0.4, strokes: ['M0.2 1 L0.2 2'] },
  i: { width: 0.4, strokes: ['M0.2 1 L0.2 2', dot(0.2)] },
  j: { width: 0.65, strokes: ['M0.5 1 L0.5 2.7 Q0.5 3 0.25 3 Q0.1 3 0.03 2.88', dot(0.5)] },
  k: { width: 0.8, strokes: ['M0.1 0 L0.1 2', 'M0.66 1 L0.12 1.55 L0.7 2'] },
  l: { width: 0.4, strokes: ['M0.2 0 L0.2 2'] },
  m: { width: 1.25, strokes: ['M0.1 1 L0.1 2', hump(0.1, 0.5), hump(0.6, 0.5)] },
  n: { width: 0.85, strokes: ['M0.1 1 L0.1 2', hump(0.1)] },
  o: { width: 0.9, strokes: oShape() },
  ö: { width: 0.9, strokes: [...oShape(), ...twoDots(0.3, 0.6)] },
  p: { width: 0.9, strokes: ['M0.1 1 L0.1 3', cwBelly(0.1)] },
  r: { width: 0.65, strokes: ['M0.1 1 L0.1 2', 'M0.1 1.35 Q0.16 1 0.58 1.05'] },
  s: { width: 0.8, strokes: sShape() },
  ş: { width: 0.8, strokes: [...sShape(), cedilla(0.4)] },
  t: { width: 0.75, strokes: ['M0.35 0.4 L0.35 1.82 Q0.35 2 0.6 2', 'M0.08 1 L0.66 1'] },
  u: { width: 0.85, strokes: uShape() },
  ü: { width: 0.85, strokes: [...uShape(), ...twoDots(0.25, 0.55)] },
  v: { width: 0.85, strokes: ['M0.05 1 L0.42 2 L0.8 1'] },
  y: { width: 0.85, strokes: ['M0.05 1 L0.42 2', 'M0.8 1 L0.28 3'] },
  z: { width: 0.8, strokes: ['M0.05 1 L0.72 1 L0.05 2 L0.76 2'] },
};
