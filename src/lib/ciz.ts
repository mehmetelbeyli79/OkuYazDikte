/**
 * Küçük çizim yardımcıları: 1.–2. sınıf denemelerinin şekilleri burada SVG metni olarak üretilir.
 * Bütün şekiller uygulama için çizilmiştir; kopyalanmış resim yoktur.
 */
import type { S3Cell, S3Question, S3Stem, S3Topic } from './sinif3.ts';

export const INK = '#1e293b';
export const RENK = { kirmizi: '#ef4444', mavi: '#3b82f6', acikMavi: '#38bdf8', yesil: '#22c55e', sari: '#facc15', mor: '#9333ea', turuncu: '#fb923c', pembe: '#f472b6', lacivert: '#1e3a8a', ten: '#fcd0a1', gri: '#94a3b8' };

const n = (v: number) => +v.toFixed(2);

/** Dikdörtgen */
export const R = (x: number, y: number, w: number, h: number, fill = INK, ek = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}" ${ek}/>`;
/** Daire */
export const C = (x: number, y: number, r: number, fill = INK, ek = '') => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}" ${ek}/>`;
/** Elips */
export const E = (x: number, y: number, rx: number, ry: number, fill = INK, ek = '') => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}" ${ek}/>`;
/** Çokgen */
export const P = (pts: string, fill = INK, ek = '') => `<polygon points="${pts}" fill="${fill}" stroke-linejoin="round" ${ek}/>`;
/** Yol */
export const D = (d: string, fill = 'none', ek = '') => `<path d="${d}" fill="${fill}" stroke-linejoin="round" stroke-linecap="round" ${ek}/>`;
/** Çizgi */
export const L = (x1: number, y1: number, x2: number, y2: number, sw = 3, color = INK, ek = 'stroke-linecap="round"') => `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${color}" stroke-width="${sw}" ${ek}/>`;
/** Yazı (ortalanmış) */
export const T = (x: number, y: number, v: string | number, size = 30, fill = INK, ek = '') =>
  `<text x="${n(x)}" y="${n(y)}" font-size="${size}" font-weight="700" text-anchor="middle" dominant-baseline="central" fill="${fill}" ${ek}>${v}</text>`;
/** Döndür (r), büyüt (s), aynala (sx/sy = -1), taşı */
export const G = (x: number, y: number, ic: string, { r = 0, s = 1, sx = 1, sy = 1 }: { r?: number; s?: number; sx?: number; sy?: number } = {}) =>
  `<g transform="translate(${n(x)} ${n(y)}) scale(${n(sx * s)} ${n(sy * s)}) rotate(${n(r)})">${ic}</g>`;
/** Kenar çizgisi */
export const K = (color = INK, w = 3) => `stroke="${color}" stroke-width="${w}"`;

let sayac = 0;
/** Yalnız verilen alanın içi görünsün */
export const kirp = (alan: string, ic: string) => {
  const id = `c12-${++sayac}`;
  return `<clipPath id="${id}">${alan}</clipPath><g clip-path="url(#${id})">${ic}</g>`;
};

/** Düzgün çokgenin köşeleri; k verilirse yıldız olur (iç yarıçap oranı) */
export const kose = (adet: number, r: number, k = 0, cx = 0, cy = 0, don = 0) => {
  const m = k ? adet * 2 : adet;
  return Array.from({ length: m }, (_, i) => {
    const a = (Math.PI * 2 * i) / m - Math.PI / 2 + (don * Math.PI) / 180;
    const q = k && i % 2 ? r * k : r;
    return `${n(cx + Math.cos(a) * q)},${n(cy + Math.sin(a) * q)}`;
  }).join(' ');
};
/** (0,0) merkezli üçgen, ucu yukarıda */
export const ucgen = (r: number, fill = INK, ek = '') => P(`0,${-r} ${n(r * 0.95)},${n(r * 0.72)} ${n(-r * 0.95)},${n(r * 0.72)}`, fill, ek);
/** (0,0) merkezli kalın ok, ucu yukarıda */
export const ok = (r: number, fill = INK, ek = '') => P([[0, -1], [0.72, -0.15], [0.32, -0.15], [0.32, 0.92], [-0.32, 0.92], [-0.32, -0.15], [-0.72, -0.15]].map(([x, y]) => `${n(x * r)},${n(y * r)}`).join(' '), fill, ek);
/** Kalp, (0,0) merkezli */
export const kalp = (r: number, fill = RENK.kirmizi, ek = '') => `<g transform="scale(${n(r / 40)})">${D('M0 36 C-52 0 -42 -36 -20 -36 C-8 -36 0 -28 0 -18 C0 -28 8 -36 20 -36 C42 -36 52 0 0 36Z', fill, ek)}</g>`;
/** Daire dilimi: yon = dilimin baktığı yön (derece, 0 yukarı), aci = genişlik */
export const dilim = (cx: number, cy: number, r: number, yon: number, aci: number, fill = INK) => {
  const p = (d: number) => {
    const a = ((d - 90) * Math.PI) / 180;
    return `${n(cx + Math.cos(a) * r)} ${n(cy + Math.sin(a) * r)}`;
  };
  return D(`M${cx} ${cy} L${p(yon - aci / 2)} A${r} ${r} 0 ${aci > 180 ? 1 : 0} 1 ${p(yon + aci / 2)}Z`, fill);
};
/** Çerçeveli kutu */
export const kutu = (x: number, y: number, w: number, ic = '', fill = '#fff', h = w) => `${R(x, y, w, h, fill, K('#94a3b8', 1.5))}${G(x, y, ic)}`;
/** Soru işaretli boş kutu */
export const soru = (x: number, y: number, w: number, h = w) => `${R(x, y, w, h, '#eef2ff', `${K('#6366f1', 2)} stroke-dasharray="7 5" rx="6"`)}${T(x + w / 2, y + h / 2 + 2, '?', n(Math.min(w, h) * 0.55), '#4f46e5')}`;
/** İnce yönlendirme oku (sağa) */
export const git = (x: number, y: number, w = 26, color = '#f97316') => `${L(x, y, x + w - 6, y, 5, color)}${P(`${x + w - 10},${y - 9} ${x + w},${y} ${x + w - 10},${y + 9}`, color)}`;

/** Küpler: a sağ aşağı, b sol aşağı, z yukarı; arka köşe (0,0). eksen: a ve b yönünün ekrandaki adımı (küpler üst üste düşerse değiştirilir) */
export const kupler = (list: [number, number, number][], s = 22, renk: [string, string, string] = ['#7dd3fc', '#0ea5e9', '#0369a1'], [ax, ay, bx, by] = [0.866, 0.5, -0.866, 0.5]) => {
  const pt = (a: number, b: number, z: number) => `${n((a * ax + b * bx) * s)},${n((a * ay + b * by - z) * s)}`;
  const ek = K('#fff', 1.6);
  return [...list]
    .sort((p, q) => p[0] + p[1] + p[2] - (q[0] + q[1] + q[2]))
    .map(
      ([a, b, z]) =>
        P([pt(a, b, z + 1), pt(a + 1, b, z + 1), pt(a + 1, b + 1, z + 1), pt(a, b + 1, z + 1)].join(' '), renk[0], ek) +
        P([pt(a, b + 1, z + 1), pt(a + 1, b + 1, z + 1), pt(a + 1, b + 1, z), pt(a, b + 1, z)].join(' '), renk[1], ek) +
        P([pt(a + 1, b, z + 1), pt(a + 1, b + 1, z + 1), pt(a + 1, b + 1, z), pt(a + 1, b, z)].join(' '), renk[2], ek),
    )
    .join('');
};
/** Yükseklik haritasından küp listesi: [a, b, yükseklik] */
export const sutunlar = (list: [number, number, number][]) => list.flatMap(([a, b, h]) => Array.from({ length: h }, (_, z) => [a, b, z] as [number, number, number]));

/** Kareli tablo: satırlar / ile; harf → renk */
export const izgara = (src: string, x = 0, y = 0, w = 90, renk: Record<string, string> = { X: INK, '.': '#fff' }, cizgi = '#94a3b8') => {
  const rows = src.split('/');
  const k = w / rows[0].length;
  return rows.map((r, i) => [...r].map((c, j) => (renk[c] ? R(x + j * k, y + i * k, k, k, renk[c], K(cizgi, 1)) : '')).join('')).join('');
};

/* ---- Soru yazımı ---- */

/** Çizimli seçenek: çizim, sözle tarifi, tuval ölçüsü */
export const sek = (svg: string, ad: string, w = 100, h = w): S3Cell => ({ t: 'svg', svg, ad, w, h });
export const yaz = (...v: (string | number)[]): S3Cell[] => v.map((x) => ({ t: 'yazi', v: String(x) }));
export const govde = (w: number, h: number, svg: string): S3Stem => ({ k: 'svg', w, h, svg });

/** fix: kaynaktaki hangi hata düzeltildi */
export type Ham = Omit<S3Question, 'no'> & { fix?: string };
/** s(konu, soru, gövde, seçenekler, doğru harf, açıklama, düzeltilen hata) */
export const s = (topic: S3Topic, prompt: string, stem: S3Stem, options: S3Cell[], cevap: 'A' | 'B' | 'C' | 'D', explain: string, fix?: string): Ham => ({ topic, prompt, stem, options, answer: 'ABCD'.indexOf(cevap), explain, ...(fix ? { fix } : {}) });

/** Kutulu matris; null = soru işareti. Kutular 100×100 birimdir. */
export const matris = (cells: (string | null)[], sutun = 3, fill = '#fff', ara = 8): S3Stem => {
  const satir = Math.ceil(cells.length / sutun);
  return govde(
    sutun * 100 + (sutun - 1) * ara + 4,
    satir * 100 + (satir - 1) * ara + 4,
    cells
      .map((c, i) => {
        const x = 2 + (i % sutun) * (100 + ara);
        const y = 2 + Math.floor(i / sutun) * (100 + ara);
        return c === null ? soru(x, y, 100) : kutu(x, y, 100, c, fill);
      })
      .join(''),
  );
};
/** Yan yana dizi: son kutu soru işareti */
export const dizi = (cells: string[], fill = '#fff') => matris([...cells, null], cells.length + 1, fill, 12);
/** İki satırlık ilişki: a → b, c → ? */
export const iliski = (a: string, b: string, c: string): S3Stem =>
  govde(
    264,
    214,
    [a, b, c, null]
      .map((x, i) => {
        const X = i % 2 ? 162 : 2;
        const Y = i < 2 ? 2 : 112;
        return (x === null ? soru(X, Y, 100) : kutu(X, Y, 100, x)) + (i % 2 ? git(116, Y + 50, 32) : '');
      })
      .join(''),
  );
