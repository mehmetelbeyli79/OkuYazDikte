/**
 * HALKA KULESİ — üç direkli halka taşıma bulmacası (Hanoi kulesi ailesinden).
 * Kural: bir seferde bir halka taşınır, büyük halka küçük halkanın üstüne konmaz.
 * Bazı bölümler karışık bir dizilişle başlar. BFS en az hamleyi ve ipucunu verir (en çok 3^7 durum).
 */

export interface HanoiLevel {
  disks: number;
  /** her halkanın direği; 0 en küçük halka */
  start: number[];
  target: number;
}

/** Durum: halka → direk */
export type HanoiState = number[];

const L = (disks: number, start: number[] | number, target: number): HanoiLevel => ({ disks, start: typeof start === 'number' ? Array(disks).fill(start) : start, target });

export const LEVELS: HanoiLevel[] = [
  L(2, 0, 2),
  L(3, [1, 1, 0], 2),
  L(3, [2, 0, 1], 2),
  L(3, 0, 2),
  L(4, [0, 2, 1, 0], 2),
  L(4, [1, 0, 2, 1], 0),
  L(4, 0, 2),
  L(5, [2, 1, 0, 2, 1], 1),
  L(5, [0, 1, 2, 0, 1], 2),
  L(5, 0, 2),
  L(6, [1, 0, 0, 2, 1, 0], 2),
  L(6, 0, 2),
];
export const LEVEL_COUNT = LEVELS.length;

/** Direğin en üstteki (en küçük) halkası, yoksa -1 */
export const top = (st: HanoiState, peg: number) => st.findIndex((p) => p === peg);

export function canMove(st: HanoiState, from: number, to: number) {
  if (from === to) return false;
  const d = top(st, from);
  if (d < 0) return false;
  const t = top(st, to);
  return t < 0 || t > d;
}

export function move(st: HanoiState, from: number, to: number): HanoiState {
  const d = top(st, from);
  const next = st.slice();
  next[d] = to;
  return next;
}

export const isDone = (lv: HanoiLevel, st: HanoiState) => st.every((p) => p === lv.target);

/** En kısa çözüm: [from, to] listesi */
export function solve(lv: HanoiLevel, from: HanoiState = lv.start): [number, number][] {
  const key = (s: HanoiState) => s.join('');
  const prev = new Map<string, { k: string; m: [number, number] } | null>([[key(from), null]]);
  const queue = [from];
  while (queue.length) {
    const st = queue.shift()!;
    if (isDone(lv, st)) {
      const path: [number, number][] = [];
      let k = key(st);
      while (prev.get(k)) {
        const e = prev.get(k)!;
        path.unshift(e.m);
        k = e.k;
      }
      return path;
    }
    for (let a = 0; a < 3; a++)
      for (let b = 0; b < 3; b++)
        if (canMove(st, a, b)) {
          const n = move(st, a, b);
          const nk = key(n);
          if (!prev.has(nk)) {
            prev.set(nk, { k: key(st), m: [a, b] });
            queue.push(n);
          }
        }
  }
  return [];
}

export const minMoves = (lv: HanoiLevel) => solve(lv).length;
