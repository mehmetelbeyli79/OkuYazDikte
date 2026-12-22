/**
 * BİLGİSAYARLA SATRANÇ — tam kurallı küçük motor: rok, geçerken alma, terfi (vezir, kale, fil ya da at),
 * şah, mat, pat ve beraberlikler (yetersiz taş, 50 hamle, üç kez aynı konum).
 * Kareler: 0 = a8 (sol üst), 63 = h1. Beyaz taşlar artı, siyah taşlar eksi sayıdır:
 * 1 piyon, 2 at, 3 fil, 4 kale, 5 vezir, 6 şah.
 * Bilgisayar seviyeleri: 0 Çırak (çoğunlukla rastgele), 1 Kalfa (2 hamle derinlik), 2 Usta (3 hamle derinlik).
 */

import type { Piece, PieceType, Side } from './chess';

export const P = 1;
export const N = 2;
export const B = 3;
export const R = 4;
export const Q = 5;
export const K = 6;
/** Terfi seçenekleri (vezir önce) */
export const PROMO_TYPES = [Q, R, B, N];

export interface Pos {
  b: number[];
  /** sıra: 1 beyaz, -1 siyah */
  turn: 1 | -1;
  /** rok hakları: 1 beyaz kısa, 2 beyaz uzun, 4 siyah kısa, 8 siyah uzun */
  castle: number;
  /** geçerken alınabilecek kare (-1 yok) */
  ep: number;
  /** son piyon hamlesi ya da taş alımından beri yarım hamle sayısı */
  half: number;
}

export interface Move {
  from: number;
  to: number;
  /** alınan taşın karesi (geçerken almada hedef kareden farklı), yoksa -1 */
  cap: number;
  /** terfide piyonun dönüştüğü taş türü (Q, R, B, N) */
  promo?: number;
  /** rokta kalenin yolu */
  rook?: [number, number];
}

const fileOf = (s: number) => s & 7;
const rankOf = (s: number) => s >> 3;
const onBoard = (f: number, r: number) => f >= 0 && f < 8 && r >= 0 && r < 8;

const KN: [number, number][] = [
  [1, 2],
  [2, 1],
  [2, -1],
  [1, -2],
  [-1, -2],
  [-2, -1],
  [-2, 1],
  [-1, 2],
];
const ORTH: [number, number][] = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];
const DIAG: [number, number][] = [
  [1, 1],
  [1, -1],
  [-1, 1],
  [-1, -1],
];

export function startPos(): Pos {
  const back = [R, N, B, Q, K, B, N, R];
  const b = Array(64).fill(0);
  for (let f = 0; f < 8; f++) {
    b[f] = -back[f];
    b[8 + f] = -P;
    b[48 + f] = P;
    b[56 + f] = back[f];
  }
  return { b, turn: 1, castle: 15, ep: -1, half: 0 };
}

/** s karesi, side tarafından tehdit ediliyor mu? */
export function attacked(b: number[], s: number, side: 1 | -1): boolean {
  const f0 = fileOf(s);
  const r0 = rankOf(s);
  // piyon: beyaz piyon aşağıdan saldırır
  const pr = r0 + side;
  for (const df of [-1, 1]) if (onBoard(f0 + df, pr) && b[pr * 8 + f0 + df] === side * P) return true;
  for (const [df, dr] of KN) if (onBoard(f0 + df, r0 + dr) && b[(r0 + dr) * 8 + f0 + df] === side * N) return true;
  for (const [df, dr] of [...ORTH, ...DIAG]) if (onBoard(f0 + df, r0 + dr) && b[(r0 + dr) * 8 + f0 + df] === side * K) return true;
  for (const [dirs, kinds] of [
    [ORTH, [R, Q]],
    [DIAG, [B, Q]],
  ] as const)
    for (const [df, dr] of dirs)
      for (let k = 1; k < 8; k++) {
        const f = f0 + df * k;
        const r = r0 + dr * k;
        if (!onBoard(f, r)) break;
        const v = b[r * 8 + f];
        if (!v) continue;
        if (v * side > 0 && (kinds as readonly number[]).includes(Math.abs(v))) return true;
        break;
      }
  return false;
}

export const kingSq = (b: number[], side: 1 | -1) => b.indexOf(side * K);
export const inCheck = (p: Pos, side: 1 | -1 = p.turn) => attacked(p.b, kingSq(p.b, side), (-side) as 1 | -1);

/** Sözde hamleler (kendi şahını açıkta bırakma denetimi yok) */
function pseudo(p: Pos, capturesOnly = false): Move[] {
  const out: Move[] = [];
  const { b, turn } = p;
  for (let s = 0; s < 64; s++) {
    const v = b[s];
    if (!v || v * turn < 0) continue;
    const t = Math.abs(v);
    const f0 = fileOf(s);
    const r0 = rankOf(s);
    const add = (to: number) => {
      const c = b[to];
      if (c * turn > 0) return false;
      if (!capturesOnly || c) out.push({ from: s, to, cap: c ? to : -1 });
      return !c;
    };
    if (t === P) {
      const dir = -turn; // beyaz yukarı (satır azalır)
      const r1 = r0 + dir;
      if (r1 < 0 || r1 > 7) continue;
      const promo = r1 === 0 || r1 === 7;
      // terfide dört seçenek; yalnız alma aramasında (sessizlik araması) sadece vezir
      const pawnTo = (to: number, cap: number) => {
        if (!promo) out.push({ from: s, to, cap });
        else for (const pt of capturesOnly ? [Q] : PROMO_TYPES) out.push({ from: s, to, cap, promo: pt });
      };
      if (!b[r1 * 8 + f0] && (!capturesOnly || promo)) {
        pawnTo(r1 * 8 + f0, -1);
        const startRank = turn === 1 ? 6 : 1;
        if (r0 === startRank && !b[(r0 + 2 * dir) * 8 + f0] && !capturesOnly) out.push({ from: s, to: (r0 + 2 * dir) * 8 + f0, cap: -1 });
      }
      for (const df of [-1, 1]) {
        if (!onBoard(f0 + df, r1)) continue;
        const to = r1 * 8 + f0 + df;
        if (b[to] * turn < 0) pawnTo(to, to);
        else if (to === p.ep) out.push({ from: s, to, cap: r0 * 8 + f0 + df });
      }
    } else if (t === N) {
      for (const [df, dr] of KN) if (onBoard(f0 + df, r0 + dr)) add((r0 + dr) * 8 + f0 + df);
    } else if (t === K) {
      for (const [df, dr] of [...ORTH, ...DIAG]) if (onBoard(f0 + df, r0 + dr)) add((r0 + dr) * 8 + f0 + df);
      if (!capturesOnly) {
        const home = turn === 1 ? 60 : 4;
        const [kBit, qBit] = turn === 1 ? [1, 2] : [4, 8];
        const enemy = (-turn) as 1 | -1;
        if (s === home && !attacked(b, home, enemy)) {
          if (p.castle & kBit && !b[home + 1] && !b[home + 2] && b[home + 3] === turn * R && !attacked(b, home + 1, enemy) && !attacked(b, home + 2, enemy))
            out.push({ from: s, to: home + 2, cap: -1, rook: [home + 3, home + 1] });
          if (p.castle & qBit && !b[home - 1] && !b[home - 2] && !b[home - 3] && b[home - 4] === turn * R && !attacked(b, home - 1, enemy) && !attacked(b, home - 2, enemy))
            out.push({ from: s, to: home - 2, cap: -1, rook: [home - 4, home - 1] });
        }
      }
    } else {
      const dirs = t === R ? ORTH : t === B ? DIAG : [...ORTH, ...DIAG];
      for (const [df, dr] of dirs)
        for (let k = 1; k < 8; k++) {
          const f = f0 + df * k;
          const r = r0 + dr * k;
          if (!onBoard(f, r) || !add(r * 8 + f)) break;
        }
    }
  }
  return out;
}

/** Rok hakkını bozan kareler */
const CASTLE_MASK: Record<number, number> = { 60: 3, 63: 1, 56: 2, 4: 12, 7: 4, 0: 8 };

export function makeMove(p: Pos, m: Move): Pos {
  const b = p.b.slice();
  const v = b[m.from];
  if (m.cap >= 0) b[m.cap] = 0;
  b[m.to] = m.promo ? p.turn * m.promo : v;
  b[m.from] = 0;
  if (m.rook) {
    b[m.rook[1]] = b[m.rook[0]];
    b[m.rook[0]] = 0;
  }
  const castle = p.castle & ~(CASTLE_MASK[m.from] ?? 0) & ~(CASTLE_MASK[m.to] ?? 0);
  const ep = Math.abs(v) === P && Math.abs(m.to - m.from) === 16 ? (m.from + m.to) / 2 : -1;
  const half = Math.abs(v) === P || m.cap >= 0 ? 0 : p.half + 1;
  return { b, turn: (-p.turn) as 1 | -1, castle, ep, half };
}

export function legalMoves(p: Pos): Move[] {
  return pseudo(p).filter((m) => !inCheck(makeMove(p, m), p.turn));
}

/** Konum anahtarı (üç kez tekrar için) */
export const posKey = (p: Pos) => `${p.b.join(',')}|${p.turn}|${p.castle}|${p.ep}`;

export type Outcome = { kind: 'mat'; winner: 1 | -1 } | { kind: 'pat' | 'yetersiz' | 'elli' | 'tekrar' } | null;

/** Oyun bitti mi? history: önceki konum anahtarları (şimdiki dahil) */
export function outcome(p: Pos, history: string[] = []): Outcome {
  if (!legalMoves(p).length) return inCheck(p) ? { kind: 'mat', winner: (-p.turn) as 1 | -1 } : { kind: 'pat' };
  const rest = p.b.filter((v) => v && Math.abs(v) !== K).map(Math.abs);
  if (!rest.length || (rest.length === 1 && (rest[0] === N || rest[0] === B))) return { kind: 'yetersiz' };
  if (p.half >= 100) return { kind: 'elli' };
  const k = posKey(p);
  if (history.filter((h) => h === k).length >= 3) return { kind: 'tekrar' };
  return null;
}

// ---------------------------------------------------------------- değerlendirme ve arama

const VALUE = [0, 100, 320, 330, 500, 900, 0];
// Beyaz için konum tabloları (a8'den h1'e); siyah için aynalanır
const PST: Record<number, number[]> = {
  [P]: [0, 0, 0, 0, 0, 0, 0, 0, 50, 50, 50, 50, 50, 50, 50, 50, 10, 10, 20, 30, 30, 20, 10, 10, 5, 5, 10, 25, 25, 10, 5, 5, 0, 0, 0, 20, 20, 0, 0, 0, 5, -5, -10, 0, 0, -10, -5, 5, 5, 10, 10, -20, -20, 10, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0],
  [N]: [-50, -40, -30, -30, -30, -30, -40, -50, -40, -20, 0, 0, 0, 0, -20, -40, -30, 0, 10, 15, 15, 10, 0, -30, -30, 5, 15, 20, 20, 15, 5, -30, -30, 0, 15, 20, 20, 15, 0, -30, -30, 5, 10, 15, 15, 10, 5, -30, -40, -20, 0, 5, 5, 0, -20, -40, -50, -40, -30, -30, -30, -30, -40, -50],
  [B]: [-20, -10, -10, -10, -10, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 10, 10, 5, 0, -10, -10, 5, 5, 10, 10, 5, 5, -10, -10, 0, 10, 10, 10, 10, 0, -10, -10, 10, 10, 10, 10, 10, 10, -10, -10, 5, 0, 0, 0, 0, 5, -10, -20, -10, -10, -10, -10, -10, -10, -20],
  [R]: [0, 0, 0, 0, 0, 0, 0, 0, 5, 10, 10, 10, 10, 10, 10, 5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, 0, 0, 0, 5, 5, 0, 0, 0],
  [Q]: [-20, -10, -10, -5, -5, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 5, 5, 5, 0, -10, -5, 0, 5, 5, 5, 5, 0, -5, 0, 0, 5, 5, 5, 5, 0, -5, -10, 5, 5, 5, 5, 5, 0, -10, -10, 0, 5, 0, 0, 0, 0, -10, -20, -10, -10, -5, -5, -10, -10, -20],
  [K]: [-30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -20, -30, -30, -40, -40, -30, -30, -20, -10, -20, -20, -20, -20, -20, -20, -10, 20, 20, 0, 0, 0, 0, 20, 20, 20, 30, 10, 0, 0, 10, 30, 20],
};

/** Sırası gelen tarafın gözünden puan */
export function evaluate(p: Pos): number {
  let score = 0;
  for (let s = 0; s < 64; s++) {
    const v = p.b[s];
    if (!v) continue;
    const t = Math.abs(v);
    const idx = v > 0 ? s : (7 - rankOf(s)) * 8 + fileOf(s);
    score += (v > 0 ? 1 : -1) * (VALUE[t] + PST[t][idx]);
  }
  return score * p.turn;
}

const MATE = 100000;
const order = (p: Pos, ms: Move[]) =>
  ms
    .map((m) => ({ m, k: (m.cap >= 0 ? 10 * VALUE[Math.abs(p.b[m.cap])] - VALUE[Math.abs(p.b[m.from])] : 0) + (m.promo === Q ? 800 : 0) }))
    .sort((a, b) => b.k - a.k)
    .map((x) => x.m);

function quiesce(p: Pos, alpha: number, beta: number, depth: number, budget: { n: number }): number {
  budget.n--;
  const stand = evaluate(p);
  if (stand >= beta) return beta;
  if (stand > alpha) alpha = stand;
  if (depth <= 0 || budget.n <= 0) return alpha;
  for (const m of order(p, pseudo(p, true))) {
    const np = makeMove(p, m);
    if (inCheck(np, p.turn)) continue;
    const sc = -quiesce(np, -beta, -alpha, depth - 1, budget);
    if (sc >= beta) return beta;
    if (sc > alpha) alpha = sc;
  }
  return alpha;
}

function search(p: Pos, depth: number, alpha: number, beta: number, ply: number, budget: { n: number }): number {
  if (depth <= 0) return quiesce(p, alpha, beta, 4, budget);
  budget.n--;
  const ms = legalMoves(p);
  if (!ms.length) return inCheck(p) ? -MATE + ply : 0;
  if (p.half >= 100) return 0;
  for (const m of order(p, ms)) {
    const sc = -search(makeMove(p, m), depth - 1, -beta, -alpha, ply + 1, budget);
    if (sc >= beta) return beta;
    if (sc > alpha) alpha = sc;
    if (budget.n <= 0) break;
  }
  return alpha;
}

export const LEVELS = [
  { name: 'Çırak', emoji: '🐣', desc: 'Yeni öğrenenler için: bilgisayar çoğu zaman rastgele oynar.' },
  { name: 'Kalfa', emoji: '🦊', desc: 'Taşlarını korur, açıkta kalan taşı alır.' },
  { name: 'Usta', emoji: '🦉', desc: 'Birkaç hamle ileriyi düşünür. Dikkatli ol!' },
];

/** Bilgisayarın hamlesi. rnd: 0–1 arası rastgele sayı üreteci (testte sabitlenebilir) */
export function bestMove(p: Pos, level: number, rnd: () => number = Math.random): Move | null {
  const ms = legalMoves(p);
  if (!ms.length) return null;
  if (level <= 0) {
    // Çırak: mat varsa çoğu zaman görmez; alabileceği taşı bazen alır, yoksa rastgele
    // Çırak terfide hep vezir seçer
    const pool = ms.filter((m) => !m.promo || m.promo === Q);
    const caps = pool.filter((m) => m.cap >= 0);
    if (caps.length && rnd() < 0.5) return order(p, caps)[0];
    return pool[Math.floor(rnd() * pool.length)];
  }
  const depth = level === 1 ? 2 : 3;
  const noise = level === 1 ? 40 : 8;
  const budget = { n: level === 1 ? 40000 : 160000 };
  let best: Move = ms[0];
  let bestScore = -Infinity;
  for (const m of order(p, ms)) {
    const sc = -search(makeMove(p, m), depth - 1, -MATE - 1, MATE + 1, 1, budget) + (rnd() - 0.5) * noise;
    if (sc > bestScore) {
      bestScore = sc;
      best = m;
    }
  }
  return best;
}

// ---------------------------------------------------------------- tahta bileşeni için taşlar

const TYPE: Record<number, PieceType> = { [P]: 'piyon', [N]: 'at', [B]: 'fil', [R]: 'kale', [Q]: 'vezir', [K]: 'sah' };

/** Başlangıçta her taşa kalıcı bir kimlik ver (kayan animasyon için) */
export const startIds = (p: Pos) => p.b.map((v, s) => (v ? `p${s}` : null));

/** Hamleyi kimlik dizisine uygula */
export function moveIds(ids: (string | null)[], m: Move): (string | null)[] {
  const out = ids.slice();
  if (m.cap >= 0) out[m.cap] = null;
  out[m.to] = out[m.from];
  out[m.from] = null;
  if (m.rook) {
    out[m.rook[1]] = out[m.rook[0]];
    out[m.rook[0]] = null;
  }
  return out;
}

export const toPieces = (p: Pos, ids: (string | null)[]): Piece[] =>
  p.b.flatMap((v, s) => (v ? [{ id: ids[s] ?? `x${s}`, t: TYPE[Math.abs(v)], c: (v > 0 ? 'w' : 'b') as Side, sq: s }] : []));

export const pieceName = (v: number) => TYPE[Math.abs(v)];
