/**
 * LOKUMCU DÜKKÂNI — renk ayırma bulmacası (kelimeden bağımsız, 8–10 yaş).
 * Her kavanozda 4 lokum yeri var. Üstteki lokum(lar)ı boş kavanoza ya da
 * üstü aynı çeşit olan kavanoza taşı; her kavanoz tek çeşit olunca kapağı kapanır.
 * Seviyeler tohumlu üretilir ve çözücü ile çözülebilirliği garanti edilir.
 */

export const CAPACITY = 4;
export const LEVEL_COUNT = 45;
/** 31. seviyeden sonrası "Usta Dükkân": yalnızca bir boş kavanoz */
export const MASTER_FROM = 31;
/** 21. seviyeden sonra alttaki lokumlar "?" gizemli kutuda başlar */
export const MYSTERY_FROM = 21;

export interface Flavor {
  name: string;
  emoji: string;
  /** lokum gövdesi, gölge */
  colors: [string, string];
}

export const FLAVORS: Flavor[] = [
  { name: 'gül', emoji: '🌹', colors: ['#f9a8d4', '#db2777'] },
  { name: 'fıstık', emoji: '🥜', colors: ['#86efac', '#15803d'] },
  { name: 'limon', emoji: '🍋', colors: ['#fde047', '#ca8a04'] },
  { name: 'portakal', emoji: '🍊', colors: ['#fdba74', '#ea580c'] },
  { name: 'üzüm', emoji: '🍇', colors: ['#d8b4fe', '#7e22ce'] },
  { name: 'vişne', emoji: '🍒', colors: ['#fca5a5', '#b91c1c'] },
  { name: 'hindistan cevizi', emoji: '🥥', colors: ['#ffffff', '#94a3b8'] },
  { name: 'nane', emoji: '🌿', colors: ['#99f6e4', '#0f766e'] },
  { name: 'çikolata', emoji: '🍫', colors: ['#c08457', '#5b3416'] },
  { name: 'bal', emoji: '🍯', colors: ['#fbbf24', '#92400e'] },
];

/** Kavanozlar: alttan üste lokum çeşidi (0..n-1) */
export type Jars = number[][];

export interface LokumLevel {
  level: number;
  colors: number;
  jars: Jars;
  mystery: boolean;
  /** her kavanozun alttan kaç lokumu gizemli kutuda başlar */
  hiddenDepth: number;
}

export function configFor(level: number) {
  if (level >= MASTER_FROM) {
    // Usta Dükkân: tek boş kavanozla her hamle düşünülerek yapılmalı
    const colors = level <= 35 ? 7 : level <= 40 ? 8 : level <= 43 ? 9 : 10;
    const hiddenDepth = level <= 35 ? 0 : level <= 40 ? 1 : 2;
    return { colors, empty: 1, mystery: hiddenDepth > 0, hiddenDepth };
  }
  const colors = level <= 3 ? 3 : level <= 6 ? 4 : level <= 10 ? 5 : level <= 14 ? 6 : level <= 18 ? 7 : level <= 22 ? 8 : level <= 26 ? 9 : 10;
  const hiddenDepth = level < MYSTERY_FROM ? 0 : level <= 25 ? 1 : 2;
  return { colors, empty: 2, mystery: hiddenDepth > 0, hiddenDepth };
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

const top = (j: number[]) => j[j.length - 1];
export const isComplete = (j: number[]) => j.length === CAPACITY && j.every((c) => c === j[0]);
export const isWon = (jars: Jars) => jars.every((j) => j.length === 0 || isComplete(j));

/** a → b taşınabilir mi? Kaç lokum gider? (0 = olmaz) */
export function moveCount(jars: Jars, a: number, b: number): number {
  if (a === b) return 0;
  const from = jars[a];
  const to = jars[b];
  if (!from.length || to.length >= CAPACITY || isComplete(from)) return 0;
  const c = top(from);
  if (to.length && top(to) !== c) return 0;
  let run = 0;
  for (let i = from.length - 1; i >= 0 && from[i] === c; i--) run++;
  return Math.min(run, CAPACITY - to.length);
}

export function applyMove(jars: Jars, a: number, b: number): Jars {
  const n = moveCount(jars, a, b);
  if (!n) return jars;
  const next = jars.map((j) => j.slice());
  next[b].push(...next[a].splice(next[a].length - n, n));
  return next;
}

const keyOf = (jars: Jars) =>
  jars
    .map((j) => j.join(','))
    .sort()
    .join('|');

/**
 * Derinlik öncelikli çözücü (ziyaret edilen durumlar hafızada).
 * Dönüş: çözüm hamleleri, çözüm yoksa/sınır aşıldıysa null.
 */
export function solve(start: Jars, limit = 120_000): [number, number][] | null {
  const seen = new Set<string>();
  const path: [number, number][] = [];
  let nodes = 0;

  const candidates = (jars: Jars) => {
    const out: { a: number; b: number; score: number }[] = [];
    for (let a = 0; a < jars.length; a++) {
      const from = jars[a];
      if (!from.length || isComplete(from)) continue;
      const mono = from.every((c) => c === from[0]);
      let emptyTried = false;
      for (let b = 0; b < jars.length; b++) {
        const n = moveCount(jars, a, b);
        if (!n) continue;
        const to = jars[b];
        if (!to.length) {
          // tek çeşit kavanozu boşa taşımak anlamsız; boş kavanozların biri yeter
          if (mono || emptyTried) continue;
          emptyTried = true;
        }
        let score = 0;
        if (to.length) score += 10 + to.length;
        if (to.length && to.every((c) => c === to[0])) score += 5;
        if (n === from.length) score += 3; // kavanozu boşaltır
        out.push({ a, b, score });
      }
    }
    return out.sort((x, y) => y.score - x.score);
  };

  const dfs = (jars: Jars): boolean => {
    if (isWon(jars)) return true;
    if (++nodes > limit) return false;
    const k = keyOf(jars);
    if (seen.has(k)) return false;
    seen.add(k);
    for (const { a, b } of candidates(jars)) {
      path.push([a, b]);
      if (dfs(applyMove(jars, a, b))) return true;
      path.pop();
      if (nodes > limit) return false;
    }
    return false;
  };

  return dfs(start) ? path.slice() : null;
}

/** Bir sonraki iyi hamle (ipucu). Çözüm yoksa null — "Geri al" önerilir. */
export function hintFor(jars: Jars): [number, number] | null {
  const s = solve(jars, 60_000);
  return s && s.length ? s[0] : null;
}

const cache = new Map<number, LokumLevel>();

export function makeLevel(level: number): LokumLevel {
  const hit = cache.get(level);
  if (hit) return hit;
  const { colors, empty, mystery, hiddenDepth } = configFor(level);
  for (let attempt = 0; ; attempt++) {
    const r = rng(level * 7919 + attempt * 104729 + 17);
    const pieces: number[] = [];
    for (let c = 0; c < colors; c++) for (let i = 0; i < CAPACITY; i++) pieces.push(c);
    for (let i = pieces.length - 1; i > 0; i--) {
      const k = Math.floor(r() * (i + 1));
      [pieces[i], pieces[k]] = [pieces[k], pieces[i]];
    }
    const jars: Jars = [];
    for (let c = 0; c < colors; c++) jars.push(pieces.slice(c * CAPACITY, (c + 1) * CAPACITY));
    for (let e = 0; e < empty; e++) jars.push([]);
    // başta hazır kavanoz ya da üstte 3 aynı lokum olmasın (fazla kolay)
    const tooEasy = jars.some((j) => j.length && (isComplete(j) || (j[1] === j[2] && j[2] === j[3])));
    if (tooEasy && attempt < 200) continue;
    const sol = solve(jars);
    if (!sol) continue;
    // kolay seviyeler kısa, zor seviyeler uzun çözüme sahip olsun
    if (sol.length < colors * 2 && attempt < 200) continue;
    const lv = { level, colors, jars, mystery, hiddenDepth };
    cache.set(level, lv);
    return lv;
  }
}
