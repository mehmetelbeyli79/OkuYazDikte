/**
 * LALE SUDOKU — resimli sudoku, 8–10 yaş. Rakam yerine çiçek bahçesi simgeleri.
 * Her satırda, her sütunda ve her kalın çizgili bölmede her simge bir kez bulunur.
 * Bulmacalar tohumlu üretilir; her birinin tek çözümü vardır ve yalnızca "tek aday" mantığıyla,
 * tahmin etmeden çözülebilir (çözücü ile denetlenir).
 */

export const LEVEL_COUNT = 30;
/** 9. bulmacadan sonra 6×6 */
export const BIG_FROM = 9;

export const SYMBOLS = [
  { name: 'lale', color: '#e11d48' },
  { name: 'damla', color: '#0284c7' },
  { name: 'yıldız', color: '#eab308' },
  { name: 'yaprak', color: '#16a34a' },
  { name: 'kalp', color: '#9333ea' },
  { name: 'güneş', color: '#f97316' },
] as const;

export interface SudokuLevel {
  level: number;
  size: number;
  /** bölme ölçüsü: satır × sütun */
  boxH: number;
  boxW: number;
  /** -1 boş, yoksa simge */
  givens: number[];
  solution: number[];
}

export function configFor(level: number) {
  if (level < BIG_FROM) return { size: 4, boxH: 2, boxW: 2, givens: Math.max(5, 10 - Math.floor((level - 1) / 2)) };
  // 6×6: 22 hazır kareden 12'ye doğru azalır
  const k = level - BIG_FROM;
  return { size: 6, boxH: 2, boxW: 3, givens: Math.max(12, 22 - Math.floor(k / 2)) };
}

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
const shuffle = <T>(arr: T[], r: () => number) => {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const k = Math.floor(r() * (i + 1));
    [a[i], a[k]] = [a[k], a[i]];
  }
  return a;
};

/** Karenin bulunduğu satır, sütun ve bölmedeki diğer kareler */
export function peers(i: number, size: number, boxH: number, boxW: number): number[] {
  const r = Math.floor(i / size);
  const c = i % size;
  const br = r - (r % boxH);
  const bc = c - (c % boxW);
  const out = new Set<number>();
  for (let k = 0; k < size; k++) {
    out.add(r * size + k);
    out.add(k * size + c);
  }
  for (let y = br; y < br + boxH; y++) for (let x = bc; x < bc + boxW; x++) out.add(y * size + x);
  out.delete(i);
  return [...out];
}

/** Bütün birimler: satırlar, sütunlar, bölmeler */
function units(size: number, boxH: number, boxW: number): number[][] {
  const u: number[][] = [];
  for (let r = 0; r < size; r++) u.push(Array.from({ length: size }, (_, c) => r * size + c));
  for (let c = 0; c < size; c++) u.push(Array.from({ length: size }, (_, r) => r * size + c));
  for (let br = 0; br < size; br += boxH)
    for (let bc = 0; bc < size; bc += boxW) {
      const b: number[] = [];
      for (let y = br; y < br + boxH; y++) for (let x = bc; x < bc + boxW; x++) b.push(y * size + x);
      u.push(b);
    }
  return u;
}

/** Yalnız "tek aday" ve "tek yer" kurallarıyla çöz; takılırsa null */
export function singlesSolve(grid: number[], size: number, boxH: number, boxW: number): number[] | null {
  const g = grid.slice();
  const U = units(size, boxH, boxW);
  const P = g.map((_, i) => peers(i, size, boxH, boxW));
  const cand = (i: number) => {
    const used = new Set(P[i].map((p) => g[p]));
    return Array.from({ length: size }, (_, v) => v).filter((v) => !used.has(v));
  };
  for (let changed = true; changed; ) {
    changed = false;
    for (let i = 0; i < g.length; i++) {
      if (g[i] >= 0) continue;
      const c = cand(i);
      if (!c.length) return null;
      if (c.length === 1) {
        g[i] = c[0];
        changed = true;
      }
    }
    for (const u of U)
      for (let v = 0; v < size; v++) {
        if (u.some((i) => g[i] === v)) continue;
        const spots = u.filter((i) => g[i] < 0 && cand(i).includes(v));
        if (spots.length === 0) return null;
        if (spots.length === 1) {
          g[spots[0]] = v;
          changed = true;
        }
      }
  }
  return g.includes(-1) ? null : g;
}

/** Çözüm sayısı (2'de durur) */
export function countSolutions(grid: number[], size: number, boxH: number, boxW: number, limit = 2): number {
  const g = grid.slice();
  const P = g.map((_, i) => peers(i, size, boxH, boxW));
  let found = 0;
  const go = (): void => {
    if (found >= limit) return;
    let best = -1;
    let bestC: number[] = [];
    for (let i = 0; i < g.length; i++) {
      if (g[i] >= 0) continue;
      const used = new Set(P[i].map((p) => g[p]));
      const c = Array.from({ length: size }, (_, v) => v).filter((v) => !used.has(v));
      if (best < 0 || c.length < bestC.length) {
        best = i;
        bestC = c;
      }
      if (!c.length) return;
    }
    if (best < 0) {
      found++;
      return;
    }
    for (const v of bestC) {
      g[best] = v;
      go();
      g[best] = -1;
    }
  };
  go();
  return found;
}

/** Rastgele tam çözüm: temel desen + satır/sütun/simge karıştırma */
function fullGrid(size: number, boxH: number, boxW: number, r: () => number): number[] {
  const base = (row: number, col: number) => (boxW * (row % boxH) + Math.floor(row / boxH) + col) % size;
  const bands = shuffle(
    Array.from({ length: size / boxH }, (_, b) => b),
    r,
  );
  const rows = bands.flatMap((b) => shuffle(Array.from({ length: boxH }, (_, k) => b * boxH + k), r));
  const stacks = shuffle(
    Array.from({ length: size / boxW }, (_, s) => s),
    r,
  );
  const cols = stacks.flatMap((s) => shuffle(Array.from({ length: boxW }, (_, k) => s * boxW + k), r));
  const sym = shuffle(
    Array.from({ length: size }, (_, v) => v),
    r,
  );
  const out: number[] = [];
  for (const row of rows) for (const col of cols) out.push(sym[base(row, col)]);
  return out;
}

const cache = new Map<number, SudokuLevel>();
export function makeLevel(level: number): SudokuLevel {
  const hit = cache.get(level);
  if (hit) return hit;
  const { size, boxH, boxW, givens: target } = configFor(level);
  for (let attempt = 0; ; attempt++) {
    const r = rng(level * 6151 + attempt * 92821 + 3);
    const solution = fullGrid(size, boxH, boxW, r);
    const g = solution.slice();
    let count = g.length;
    for (const i of shuffle(
      g.map((_, k) => k),
      r,
    )) {
      if (count <= target) break;
      const v = g[i];
      g[i] = -1;
      // tek çözüm ve tahminsiz çözülebilirlik korunmalı
      if (countSolutions(g, size, boxH, boxW) !== 1 || !singlesSolve(g, size, boxH, boxW)) g[i] = v;
      else count--;
    }
    if (count > target + 1 && attempt < 30) continue;
    const lv = { level, size, boxH, boxW, givens: g, solution };
    cache.set(level, lv);
    return lv;
  }
}

/** Aynı satır/sütun/bölmede tekrar eden kareler */
export function conflicts(cells: number[], size: number, boxH: number, boxW: number): Set<number> {
  const out = new Set<number>();
  cells.forEach((v, i) => {
    if (v < 0) return;
    for (const p of peers(i, size, boxH, boxW)) if (cells[p] === v) out.add(i);
  });
  return out;
}

export const isSolved = (lv: SudokuLevel, cells: number[]) => cells.every((v, i) => v === lv.solution[i]);
