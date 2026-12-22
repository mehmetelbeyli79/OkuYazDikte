/**
 * KİLİM ATÖLYESİ — iplik birleştirme bulmacası. Aynı renkteki iki yumağı iple birleştir;
 * ipler kesişmez ve kilimin bütün kareleri dolunca dokuma biter.
 * Üretim: ızgarada rastgele bir "her kareden bir kez geçen yol" (backbite yöntemi) kurulur ve
 * parçalara bölünür; parçaların uçları yumak olur. Böylece her seviyenin en az bir çözümü vardır.
 */

export const LEVEL_COUNT = 45;
/** 31. kilimden sonrası "Usta Kilimleri": büyük tezgâh, uzun ve kıvrımlı ipler */
export const MASTER_FROM = 31;
export const YARN = ['#dc2626', '#2563eb', '#16a34a', '#eab308', '#9333ea', '#ea580c', '#db2777', '#0891b2', '#92400e'];
export const YARN_NAMES = ['kırmızı', 'mavi', 'yeşil', 'sarı', 'mor', 'turuncu', 'pembe', 'turkuaz', 'kahverengi'];

export interface KilimLevel {
  level: number;
  size: number;
  /** her renk için [başlangıç, bitiş] kareleri */
  ends: [number, number][];
  /** her renk için bir çözüm yolu */
  solution: number[][];
}

export function configFor(level: number) {
  if (level <= 5) return { size: 4, colors: 3 };
  if (level <= 10) return { size: 5, colors: 4 };
  if (level <= 15) return { size: 6, colors: 5 };
  if (level <= 20) return { size: 7, colors: 6 };
  if (level <= 25) return { size: 7, colors: 7 };
  if (level <= 30) return { size: 8, colors: 8 };
  // Usta Kilimleri: renk az, tezgâh büyük → her ip uzun ve dolambaçlı
  if (level <= 35) return { size: 8, colors: 6 };
  if (level <= 40) return { size: 9, colors: 7 };
  return { size: 9, colors: 6 };
}

/** Bir ipin en az kaç kare olacağı: ustalık kilimlerinde kısa ip yok */
const minLength = (level: number) => (level < MASTER_FROM ? 3 : level <= 35 ? 6 : 7);

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const neighbors = (i: number, n: number) => {
  const r = Math.floor(i / n);
  const c = i % n;
  const out: number[] = [];
  if (r > 0) out.push(i - n);
  if (r < n - 1) out.push(i + n);
  if (c > 0) out.push(i - 1);
  if (c < n - 1) out.push(i + 1);
  return out;
};
export const adjacent = (a: number, b: number, n: number) => neighbors(a, n).includes(b);

/** Rastgele Hamilton yolu: yılan yoldan başla, backbite hamleleriyle karıştır */
function randomHamiltonPath(n: number, r: () => number): number[] {
  let path: number[] = [];
  for (let row = 0; row < n; row++) for (let k = 0; k < n; k++) path.push(row * n + (row % 2 ? n - 1 - k : k));
  const iters = n * n * 40;
  for (let t = 0; t < iters; t++) {
    if (r() < 0.5) path.reverse();
    const end = path[path.length - 1];
    const prev = path[path.length - 2];
    const ns = neighbors(end, n).filter((x) => x !== prev);
    const nb = ns[Math.floor(r() * ns.length)];
    const i = path.indexOf(nb);
    // yolun sonunu komşuya bağla, aradaki parçayı ters çevir
    path = [...path.slice(0, i + 1), ...path.slice(i + 1).reverse()];
  }
  return path;
}

const cache = new Map<number, KilimLevel>();
export function makeLevel(level: number): KilimLevel {
  const hit = cache.get(level);
  if (hit) return hit;
  const { size, colors } = configFor(level);
  const r = rng(level * 9973 + 7);
  const total = size * size;
  for (;;) {
    const path = randomHamiltonPath(size, r);
    // uzunluklar: her parça en az 3 kare; kalan kareler rastgele dağıtılır
    const min = minLength(level);
    const lens = Array(colors).fill(min);
    for (let left = total - min * colors; left > 0; left--) lens[Math.floor(r() * colors)]++;
    const solution: number[][] = [];
    let at = 0;
    for (const l of lens) {
      solution.push(path.slice(at, at + l));
      at += l;
    }
    // iki ucu yan yana olan (çok kolay) parça olmasın
    if (solution.some((s) => adjacent(s[0], s[s.length - 1], size))) continue;
    // ustalık kilimlerinde uçlar birbirinden uzak olsun (kestirme yol kolay görünmesin)
    const far = (s: number[]) => Math.abs(Math.floor(s[0] / size) - Math.floor(s[s.length - 1] / size)) + Math.abs((s[0] % size) - (s[s.length - 1] % size));
    if (level >= MASTER_FROM && solution.filter((s) => far(s) <= 2).length > 1) continue;
    const lv = { level, size, ends: solution.map((s) => [s[0], s[s.length - 1]] as [number, number]), solution };
    cache.set(level, lv);
    return lv;
  }
}

/** Oyun durumu: renk → yol (ilk kare bir uç) */
export type Paths = number[][];

export const isComplete = (lv: KilimLevel, p: number[], color: number) =>
  p.length >= 2 && lv.ends[color].includes(p[0]) && lv.ends[color].includes(p[p.length - 1]) && p[0] !== p[p.length - 1];

export function isWon(lv: KilimLevel, paths: Paths) {
  if (!paths.every((p, c) => isComplete(lv, p, c))) return false;
  const filled = new Set(paths.flat());
  return filled.size === lv.size * lv.size;
}
