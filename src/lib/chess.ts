/**
 * Satranç Okulu için küçük satranç motoru: taş hareketleri, şah çekme, mat.
 * (Rok ve geçerken alma derslerde anlatılır ama alıştırmalarda kullanılmaz.)
 * Kareler: 0..63, 0 = a8 (sol üst), 63 = h1 (sağ alt). Beyaz aşağıdan yukarı oynar.
 */

export type PieceType = 'sah' | 'vezir' | 'kale' | 'fil' | 'at' | 'piyon';
export type Side = 'w' | 'b';
export interface Piece {
  id: string;
  t: PieceType;
  c: Side;
  sq: number;
}

export const PIECE_NAMES: Record<PieceType, string> = { sah: 'Şah', vezir: 'Vezir', kale: 'Kale', fil: 'Fil', at: 'At', piyon: 'Piyon' };

export const file = (sq: number) => sq % 8;
export const row = (sq: number) => Math.floor(sq / 8);
/** "e4" → kare numarası */
export function sq(name: string): number {
  const f = name.charCodeAt(0) - 97;
  const r = Number(name[1]);
  return (8 - r) * 8 + f;
}
export const sqName = (s: number) => `${String.fromCharCode(97 + file(s))}${8 - row(s)}`;
export const isLight = (s: number) => (file(s) + row(s)) % 2 === 0;

const at = (pieces: Piece[], s: number) => pieces.find((p) => p.sq === s);

const DIRS: Record<'kale' | 'fil', [number, number][]> = {
  kale: [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ],
  fil: [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ],
};
const KNIGHT: [number, number][] = [
  [1, 2],
  [2, 1],
  [2, -1],
  [1, -2],
  [-1, -2],
  [-2, -1],
  [-2, 1],
  [-1, 2],
];

const inside = (f: number, r: number) => f >= 0 && f < 8 && r >= 0 && r < 8;

/** Taşın gidebileceği kareler (kendi şahını açıkta bırakma kuralı hariç) */
export function pseudoMoves(pieces: Piece[], p: Piece): number[] {
  const out: number[] = [];
  const f0 = file(p.sq);
  const r0 = row(p.sq);
  const add = (f: number, r: number) => {
    if (!inside(f, r)) return false;
    const s = r * 8 + f;
    const o = at(pieces, s);
    if (o && o.c === p.c) return false;
    out.push(s);
    return !o;
  };
  const slide = (dirs: [number, number][]) => {
    for (const [df, dr] of dirs) for (let k = 1; k < 8 && add(f0 + df * k, r0 + dr * k); k++);
  };
  if (p.t === 'kale') slide(DIRS.kale);
  else if (p.t === 'fil') slide(DIRS.fil);
  else if (p.t === 'vezir') slide([...DIRS.kale, ...DIRS.fil]);
  else if (p.t === 'at') for (const [df, dr] of KNIGHT) add(f0 + df, r0 + dr);
  else if (p.t === 'sah') for (const [df, dr] of [...DIRS.kale, ...DIRS.fil]) add(f0 + df, r0 + dr);
  else {
    const dir = p.c === 'w' ? -1 : 1;
    const start = p.c === 'w' ? 6 : 1;
    const one = (r0 + dir) * 8 + f0;
    if (inside(f0, r0 + dir) && !at(pieces, one)) {
      out.push(one);
      const two = (r0 + 2 * dir) * 8 + f0;
      if (r0 === start && !at(pieces, two)) out.push(two);
    }
    for (const df of [-1, 1]) {
      if (!inside(f0 + df, r0 + dir)) continue;
      const s = (r0 + dir) * 8 + f0 + df;
      const o = at(pieces, s);
      if (o && o.c !== p.c) out.push(s);
    }
  }
  return out;
}

/** Bir kare, verilen taraf tarafından tehdit ediliyor mu? */
export function attacked(pieces: Piece[], s: number, by: Side): boolean {
  return pieces.some((p) => {
    if (p.c !== by) return false;
    if (p.t === 'piyon') {
      const dir = p.c === 'w' ? -1 : 1;
      return row(s) === row(p.sq) + dir && Math.abs(file(s) - file(p.sq)) === 1;
    }
    // hedef karede kendi taşı olsa da "korunuyor" sayılsın diye geçici rakip taş koy
    const probe = pieces.map((q) => (q.sq === s ? { ...q, c: (by === 'w' ? 'b' : 'w') as Side } : q));
    return pseudoMoves(probe, p).includes(s);
  });
}

export function move(pieces: Piece[], from: number, to: number): Piece[] {
  return pieces
    .filter((p) => p.sq !== to)
    .map((p) => {
      if (p.sq !== from) return p;
      const promote = p.t === 'piyon' && (row(to) === 0 || row(to) === 7);
      return { ...p, sq: to, t: promote ? 'vezir' : p.t };
    });
}

export const inCheck = (pieces: Piece[], side: Side) => {
  const k = pieces.find((p) => p.t === 'sah' && p.c === side);
  return !!k && attacked(pieces, k.sq, side === 'w' ? 'b' : 'w');
};

/** Kurallara uygun hamleler: hamleden sonra kendi şahı tehdit altında kalamaz */
export function legalMoves(pieces: Piece[], p: Piece): number[] {
  const hasKing = pieces.some((q) => q.t === 'sah' && q.c === p.c);
  const ms = pseudoMoves(pieces, p);
  return hasKing ? ms.filter((to) => !inCheck(move(pieces, p.sq, to), p.c)) : ms;
}

export const hasAnyMove = (pieces: Piece[], side: Side) => pieces.some((p) => p.c === side && legalMoves(pieces, p).length > 0);
export const isMate = (pieces: Piece[], side: Side) => inCheck(pieces, side) && !hasAnyMove(pieces, side);

/** "Kw:e1 Qw:d1 kb:e8" gibi kısa yazımdan taşlar (K şah, Q vezir, R kale, B fil, N at, P piyon) */
const LETTER: Record<string, PieceType> = { K: 'sah', Q: 'vezir', R: 'kale', B: 'fil', N: 'at', P: 'piyon' };
export function parse(spec: string): Piece[] {
  return spec
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((tok, i) => {
      const [tc, square] = tok.split(':');
      return { id: `${tc}${i}`, t: LETTER[tc[0]], c: tc[1] as Side, sq: sq(square) };
    });
}

/** Yıldız toplama: tek taşla bütün yıldızları toplamak için en az hamle (BFS) */
export function minStarMoves(pieces: Piece[], heroId: string, stars: number[]): number {
  const hero = pieces.find((p) => p.id === heroId)!;
  const others = pieces.filter((p) => p.id !== heroId);
  const full = (1 << stars.length) - 1;
  const start = { s: hero.sq, m: 0 };
  const seen = new Set([`${start.s}:0`]);
  let frontier = [start];
  for (let d = 0; d < 40 && frontier.length; d++) {
    const next: typeof frontier = [];
    for (const { s, m } of frontier) {
      if (m === full) return d;
      for (const to of pseudoMoves([...others, { ...hero, sq: s }], { ...hero, sq: s })) {
        if (others.some((o) => o.sq === to)) continue; // yıldız alıştırmalarında taş alınmaz
        const k = stars.indexOf(to);
        const nm = k >= 0 ? m | (1 << k) : m;
        const key = `${to}:${nm}`;
        if (seen.has(key)) continue;
        seen.add(key);
        next.push({ s: to, m: nm });
      }
    }
    frontier = next;
  }
  return -1;
}
