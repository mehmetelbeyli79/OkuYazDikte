/**
 * SİMİT ARABASI — kayan blok bulmacası (6×6). Kırmızı simit arabası (x) 3. sıradadır ve
 * sağdaki çıkışa ulaşmalıdır. Araçlar yalnızca kendi yönlerinde (yatay/dikey) kayar.
 * Tahta yazımı: 36 karakter, '.' boş, 'x' simit arabası, diğer harfler araçlar.
 */

export const N = 6;
export const EXIT_ROW = 2;

export interface Vehicle {
  id: string;
  r: number;
  c: number;
  len: number;
  /** yatay mı? */
  h: boolean;
}

export function parseBoard(b: string): Vehicle[] {
  const seen = new Map<string, number[]>();
  for (let i = 0; i < N * N; i++) {
    const ch = b[i];
    if (ch === '.') continue;
    seen.set(ch, [...(seen.get(ch) ?? []), i]);
  }
  return [...seen.entries()].map(([id, cells]) => {
    const r = Math.floor(cells[0] / N);
    const c = cells[0] % N;
    const h = cells.length > 1 && cells[1] - cells[0] === 1;
    return { id, r, c, len: cells.length, h };
  });
}

export function toBoard(vs: Vehicle[]): string {
  const a = Array(N * N).fill('.');
  for (const v of vs) for (let k = 0; k < v.len; k++) a[(v.r + (v.h ? 0 : k)) * N + v.c + (v.h ? k : 0)] = v.id;
  return a.join('');
}

export const isSolved = (vs: Vehicle[]) => {
  const x = vs.find((v) => v.id === 'x')!;
  return x.c + x.len === N;
};

/** Aracın kayabileceği aralık: [en geri, en ileri] (sol/üst koordinat) */
export function range(vs: Vehicle[], id: string): [number, number] {
  const occ = new Set<number>();
  const v = vs.find((q) => q.id === id)!;
  for (const q of vs) if (q.id !== id) for (let k = 0; k < q.len; k++) occ.add((q.r + (q.h ? 0 : k)) * N + q.c + (q.h ? k : 0));
  const pos = v.h ? v.c : v.r;
  const cell = (p: number) => (v.h ? v.r * N + p : p * N + v.c);
  let lo = pos;
  while (lo - 1 >= 0 && !occ.has(cell(lo - 1))) lo--;
  let hi = pos;
  while (hi + v.len < N && !occ.has(cell(hi + v.len))) hi++;
  return [lo, hi];
}

export const moveTo = (vs: Vehicle[], id: string, pos: number): Vehicle[] => vs.map((v) => (v.id !== id ? v : v.h ? { ...v, c: pos } : { ...v, r: pos }));

/** En kısa çözüm (BFS; bir aracı istediği kadar kaydırmak = 1 hamle). Çözüm yoksa null. */
export function solve(start: Vehicle[], limit = 200_000): { id: string; to: number }[] | null {
  const key = (vs: Vehicle[]) => vs.map((v) => (v.h ? v.c : v.r)).join('');
  const startKey = key(start);
  const prev = new Map<string, { from: string; id: string; to: number } | null>([[startKey, null]]);
  const states = new Map<string, Vehicle[]>([[startKey, start]]);
  let frontier = [startKey];
  while (frontier.length && prev.size < limit) {
    const next: string[] = [];
    for (const k of frontier) {
      const vs = states.get(k)!;
      if (isSolved(vs)) {
        const path: { id: string; to: number }[] = [];
        let cur: string | undefined = k;
        while (cur && prev.get(cur)) {
          const p: { from: string; id: string; to: number } = prev.get(cur)!;
          path.unshift({ id: p.id, to: p.to });
          cur = p.from;
        }
        return path;
      }
      for (const v of vs) {
        const [lo, hi] = range(vs, v.id);
        const pos = v.h ? v.c : v.r;
        for (let p = lo; p <= hi; p++) {
          if (p === pos) continue;
          const nv = moveTo(vs, v.id, p);
          const nk = key(nv);
          if (prev.has(nk)) continue;
          prev.set(nk, { from: k, id: v.id, to: p });
          states.set(nk, nv);
          next.push(nk);
        }
      }
    }
    frontier = next;
  }
  return null;
}
