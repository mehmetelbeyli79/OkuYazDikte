/**
 * ÇEŞME YOLU bulmaca motoru (kelimeden bağımsız, rahatlatıcı).
 * Izgaradaki her kare bir su kanalı parçasıdır; parçalar döndürülerek çeşmeden çıkan su
 * bütün karelere ulaştırılır. Bulmaca rastgele bir yayılan ağaçtan üretilir, bu yüzden her
 * seviyenin mutlaka bir çözümü vardır. Seviyeler tohumludur: aynı seviye hep aynı bahçedir.
 */

/** Yön bitleri: Kuzey, Doğu, Güney, Batı */
export const N = 1;
export const E = 2;
export const S = 4;
export const W = 8;
const DIRS = [
  { bit: N, dr: -1, dc: 0, opp: S },
  { bit: E, dr: 0, dc: 1, opp: W },
  { bit: S, dr: 1, dc: 0, opp: N },
  { bit: W, dr: 0, dc: -1, opp: E },
];

export const LEVEL_COUNT = 30;

/** Seviyeye göre ızgara boyu: 3×3 → 7×7 */
export function sizeFor(level: number): number {
  if (level <= 3) return 3;
  if (level <= 8) return 4;
  if (level <= 15) return 5;
  if (level <= 23) return 6;
  return 7;
}

/** Saat yönünde 90° döndürülmüş bağlantı maskesi */
export const rotateMask = (m: number, times = 1): number => {
  let r = m;
  for (let i = 0; i < ((times % 4) + 4) % 4; i++) r = ((r << 1) | (r >> 3)) & 15;
  return r;
};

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

export interface Puzzle {
  level: number;
  size: number;
  /** Çözümdeki bağlantılar (her kare için maske) */
  solution: number[];
  /** Başlangıç döndürmeleri (0–3, saat yönünde çeyrek tur) */
  start: number[];
  source: number;
}

/** Seviyenin bulmacasını üretir (tohumlu, her zaman aynı) */
export function makePuzzle(level: number, variant = 0): Puzzle {
  const size = sizeFor(level);
  const rand = rng(level * 7919 + 101 + variant * 104729);
  const n = size * size;
  const solution = new Array<number>(n).fill(0);
  const source = Math.floor(size / 2) * size + Math.floor(size / 2);
  // Rastgele Prim: daha çok dal = daha çok çiçek (uç kare)
  const inTree = new Array<boolean>(n).fill(false);
  inTree[source] = true;
  const frontier: [number, number][] = [];
  const addEdges = (cell: number) => {
    const r = Math.floor(cell / size);
    const c = cell % size;
    DIRS.forEach((d, i) => {
      const rr = r + d.dr;
      const cc = c + d.dc;
      if (rr >= 0 && cc >= 0 && rr < size && cc < size && !inTree[rr * size + cc]) frontier.push([cell, i]);
    });
  };
  addEdges(source);
  while (frontier.length) {
    const k = Math.floor(rand() * frontier.length);
    const [cell, di] = frontier.splice(k, 1)[0];
    const d = DIRS[di];
    const next = cell + d.dr * size + d.dc;
    if (inTree[next]) continue;
    // 4 kollu kavşak olmasın (görsel sadelik)
    if (bitCount(solution[cell]) >= 3) continue;
    inTree[next] = true;
    solution[cell] |= d.bit;
    solution[next] |= d.opp;
    addEdges(next);
  }
  // Kavşak kısıtı yüzünden dışarıda kalan kare olursa en yakın ağaç komşusuna bağla
  for (let cell = 0; cell < n; cell++) {
    if (inTree[cell]) continue;
    const r = Math.floor(cell / size);
    const c = cell % size;
    for (const d of DIRS) {
      const rr = r + d.dr;
      const cc = c + d.dc;
      if (rr < 0 || cc < 0 || rr >= size || cc >= size) continue;
      const nb = rr * size + cc;
      if (inTree[nb]) {
        solution[cell] |= d.bit;
        solution[nb] |= d.opp;
        inTree[cell] = true;
        break;
      }
    }
  }
  // Karıştır: düz parçaların yalnızca 2 farklı görünümü var, en az yarısı yanlış dursun
  const start = solution.map(() => Math.floor(rand() * 4));
  const wrong = () => start.filter((rot, i) => rotateMask(solution[i], rot) !== solution[i]).length;
  let guard = 0;
  while ((wrong() < Math.ceil(n * 0.5) || isSolved(solution, start, size, source)) && guard++ < 50) {
    const i = Math.floor(rand() * n);
    start[i] = (start[i] + 1) % 4;
  }
  return { level, size, solution, start, source };
}

const bitCount = (m: number) => (m & 1) + ((m >> 1) & 1) + ((m >> 2) & 1) + ((m >> 3) & 1);
export const isLeaf = (m: number) => bitCount(m) === 1;

/** Çeşmeden suyun ulaştığı kareler */
export function watered(solution: number[], rots: number[], size: number, source: number): Set<number> {
  const seen = new Set<number>([source]);
  const stack = [source];
  while (stack.length) {
    const cell = stack.pop()!;
    const m = rotateMask(solution[cell], rots[cell]);
    const r = Math.floor(cell / size);
    const c = cell % size;
    for (const d of DIRS) {
      if (!(m & d.bit)) continue;
      const rr = r + d.dr;
      const cc = c + d.dc;
      if (rr < 0 || cc < 0 || rr >= size || cc >= size) continue;
      const nb = rr * size + cc;
      if (seen.has(nb)) continue;
      if (rotateMask(solution[nb], rots[nb]) & d.opp) {
        seen.add(nb);
        stack.push(nb);
      }
    }
  }
  return seen;
}

/** Bütün kareler sulandı ve hiçbir kanal boşa akmıyor */
export function isSolved(solution: number[], rots: number[], size: number, source: number): boolean {
  const w = watered(solution, rots, size, source);
  if (w.size !== solution.length) return false;
  for (let cell = 0; cell < solution.length; cell++) {
    const m = rotateMask(solution[cell], rots[cell]);
    const r = Math.floor(cell / size);
    const c = cell % size;
    for (const d of DIRS) {
      if (!(m & d.bit)) continue;
      const rr = r + d.dr;
      const cc = c + d.dc;
      if (rr < 0 || cc < 0 || rr >= size || cc >= size) return false;
      if (!(rotateMask(solution[rr * size + cc], rots[rr * size + cc]) & d.opp)) return false;
    }
  }
  return true;
}

/** İpucu: yanlış duran bir kareyi doğru yöne çevirmek için gereken döndürme (yoksa null) */
export function hintFor(p: Puzzle, rots: number[]): { cell: number; rot: number } | null {
  const w = watered(p.solution, rots, p.size, p.source);
  const wrong = rots
    .map((rot, i) => ({ i, rot }))
    .filter(({ i, rot }) => rotateMask(p.solution[i], rot) !== p.solution[i]);
  if (!wrong.length) return null;
  // önce suyun ucundaki (sulanmış komşusu olan) yanlış kareyi düzelt: çocuk suyun ilerlediğini görsün
  const touching = wrong.find(({ i }) => {
    const r = Math.floor(i / p.size);
    const c = i % p.size;
    return DIRS.some((d) => {
      const rr = r + d.dr;
      const cc = c + d.dc;
      return rr >= 0 && cc >= 0 && rr < p.size && cc < p.size && w.has(rr * p.size + cc) && p.solution[i] & d.bit;
    });
  });
  const pickCell = (touching ?? wrong[0]).i;
  // en kısa döndürme sayısıyla doğru görünüme gel (eşdeğer döndürmeler dahil)
  for (let k = 1; k <= 3; k++) {
    const rot = (rots[pickCell] + k) % 4;
    if (rotateMask(p.solution[pickCell], rot) === p.solution[pickCell]) return { cell: pickCell, rot: rots[pickCell] + k };
  }
  return null;
}
