/**
 * BİLSEM HAZIRLIK — 1. sınıf grup tarama uygulamasına benzer, sözel olmayan (şekilli) soru üreticisi.
 * Gerçek sınav tablette, sesli yönergeyle yapılır; sorular şekil/örüntü/uzamsal akıl yürütme ağırlıklıdır.
 * Buradaki sorular özgündür ve tohumlu üretilir: 10 soru türü × 5 zorluk seviyesi, her seferinde yeni soru.
 * Tüm sorularda 4 seçenek vardır ve tam olarak biri doğrudur (scripts testleriyle doğrulanır).
 */

export type Shape = 'daire' | 'kare' | 'ucgen' | 'yildiz' | 'kalp' | 'altigen' | 'arti' | 'baklava' | 'ok';
export type Fill = 'dolu' | 'bos' | 'cizgili';

export interface Fig {
  s: Shape;
  /** renk sırası (COLORS) */
  c: number;
  /** boy: 1 küçük, 2 orta, 3 büyük */
  z?: number;
  /** dönüş (derece) */
  r?: number;
  f?: Fill;
  /** kaç tane (aynı şekilden) */
  n?: number;
}

export type Cell =
  | { t: 'fig'; fig: Fig }
  | { t: 'num'; n: number }
  | { t: 'grid'; w: number; h: number; cells: number[] }
  | { t: 'emoji'; e: string };

export type Stem =
  | { k: 'seq'; cells: (Cell | null)[] }
  | { k: 'matrix'; n: number; cells: (Cell | null)[] }
  | { k: 'analogy'; a: Cell; b: Cell; c: Cell }
  | { k: 'none' }
  | { k: 'scatter'; items: { fig: Fig; x: number; y: number }[] }
  | { k: 'cubes'; h: number[][] }
  | { k: 'mirror'; grid: Cell; axis: 'dikey' | 'yatay' }
  | { k: 'rotate'; grid: Cell }
  | { k: 'hole'; grid: Cell; hx: number; hy: number; hs: number }
  | { k: 'memory'; cells: Cell[]; seconds: number }
  | { k: 'fold'; before: Cell; after: Cell; mode: 'dikey' | 'yatay' | 'iki' }
  | { k: 'big'; grid: Cell }
  | { k: 'lines'; n: number; paths: number[][]; colored: boolean; ask: number; ends: string[] };

export type Category = 'oruntu' | 'matris' | 'farkli' | 'analoji' | 'sayma' | 'kup' | 'ayna' | 'dondurme' | 'parca' | 'hafiza' | 'katlama' | 'gizli' | 'yol';

export interface Question {
  cat: Category;
  level: number;
  prompt: string;
  stem: Stem;
  options: Cell[];
  answer: number;
  /** Uygulama modunda yanlıştan sonra gösterilen kısa açıklama */
  explain: string;
}

export const COLORS = ['#ef4444', '#3b82f6', '#22c55e', '#facc15', '#a855f7', '#f97316'];
export const COLOR_NAMES = ['kırmızı', 'mavi', 'yeşil', 'sarı', 'mor', 'turuncu'];
export const SHAPE_NAMES: Record<Shape, string> = {
  daire: 'daire',
  kare: 'kare',
  ucgen: 'üçgen',
  yildiz: 'yıldız',
  kalp: 'kalp',
  altigen: 'altıgen',
  arti: 'artı',
  baklava: 'baklava dilimi',
  ok: 'ok',
};
/** Döndürülünce farklı görünen ve görünmeyen şekiller ayrı tutulur */
const SHAPES: Shape[] = ['daire', 'kare', 'ucgen', 'yildiz', 'kalp', 'altigen', 'arti', 'baklava'];

export const CATEGORIES: { id: Category; title: string; emoji: string; desc: string; colors: [string, string] }[] = [
  { id: 'oruntu', title: 'Örüntü', emoji: '🔁', desc: 'Sırada hangisi gelmeli?', colors: ['#6366f1', '#e0e7ff'] },
  { id: 'matris', title: 'Matris', emoji: '🔳', desc: 'Tablodaki boşluğu doldur.', colors: ['#7c3aed', '#ede9fe'] },
  { id: 'farkli', title: 'Farklı Olan', emoji: '🔍', desc: 'Diğerlerine benzemeyeni bul.', colors: ['#db2777', '#fce7f3'] },
  { id: 'analoji', title: 'Şekil İlişkisi', emoji: '🔗', desc: 'Birinciye ne olduysa üçüncüye de.', colors: ['#0891b2', '#cffafe'] },
  { id: 'sayma', title: 'Sayı ve Sayma', emoji: '🔢', desc: 'Dikkatle say, sayı örüntüsünü bul.', colors: ['#ea580c', '#ffedd5'] },
  { id: 'kup', title: 'Küp Sayma', emoji: '🧊', desc: 'Kaç küp var? Gizlileri unutma!', colors: ['#2563eb', '#dbeafe'] },
  { id: 'ayna', title: 'Ayna ve Simetri', emoji: '🪞', desc: 'Aynadaki görüntüyü bul.', colors: ['#0d9488', '#ccfbf1'] },
  { id: 'dondurme', title: 'Döndürme', emoji: '🔄', desc: 'Döndürülen şekli tanı.', colors: ['#16a34a', '#dcfce7'] },
  { id: 'parca', title: 'Eksik Parça', emoji: '🧩', desc: 'Desendeki boşluğa hangi parça gelir?', colors: ['#ca8a04', '#fef9c3'] },
  { id: 'hafiza', title: 'Görsel Hafıza', emoji: '🧠', desc: 'İyi bak, aklında tut!', colors: ['#c026d3', '#fae8ff'] },
  { id: 'katlama', title: 'Kâğıt Katlama', emoji: '📄', desc: 'Katla, del, aç: nasıl görünür?', colors: ['#e11d48', '#ffe4e6'] },
  { id: 'gizli', title: 'Gizli Şekil', emoji: '🔎', desc: 'Büyük şeklin içinde saklananı bul.', colors: ['#4d7c0f', '#ecfccb'] },
  { id: 'yol', title: 'Yol Takibi', emoji: '🧭', desc: 'Çizgiyi takip et, nereye varır?', colors: ['#0369a1', '#e0f2fe'] },
];

export const LEVEL_NAMES = ['Kolay', 'Orta', 'Zor', 'Çok Zor', 'Uzman'];
export const LEVELS = 5;

// ---------------------------------------------------------------- rastgelelik
export type Rng = () => number;
export function makeRng(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const int = (r: Rng, lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));
const pick = <T>(r: Rng, a: readonly T[]): T => a[Math.floor(r() * a.length)];
function shuffle<T>(r: Rng, a: T[]): T[] {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const k = Math.floor(r() * (i + 1));
    [b[i], b[k]] = [b[k], b[i]];
  }
  return b;
}
/** a'dan farklı k tane öğe */
const distinct = <T>(r: Rng, a: readonly T[], k: number): T[] => shuffle(r, [...a]).slice(0, k);

// ---------------------------------------------------------------- yardımcılar
const fig = (f: Fig): Cell => ({ t: 'fig', fig: { z: 2, r: 0, f: 'dolu', n: 1, ...f } });
const num = (n: number): Cell => ({ t: 'num', n });
export const cellKey = (c: Cell): string => {
  if (c.t === 'fig') {
    const f = c.fig;
    // simetrik şekillerde dönüş görünmez → anahtara katma
    const rot = f.s === 'ok' ? ((f.r ?? 0) % 360 + 360) % 360 : 0;
    return `f:${f.s}:${f.c}:${f.z ?? 2}:${rot}:${f.f ?? 'dolu'}:${f.n ?? 1}`;
  }
  if (c.t === 'num') return `n:${c.n}`;
  if (c.t === 'emoji') return `e:${c.e}`;
  return `g:${c.w}x${c.h}:${c.cells.join(',')}`;
};

/** Doğru cevap + çeldiriciler → 4 benzersiz seçenek; doğru cevabın yeri rastgele */
function finish(r: Rng, q: Omit<Question, 'options' | 'answer'>, correct: Cell, cands: Cell[], mutate: () => Cell): Question {
  const keys = new Set([cellKey(correct)]);
  const wrong: Cell[] = [];
  const tryAdd = (c: Cell) => {
    const k = cellKey(c);
    if (keys.has(k)) return;
    keys.add(k);
    wrong.push(c);
  };
  for (const c of cands) if (wrong.length < 3) tryAdd(c);
  for (let i = 0; wrong.length < 3 && i < 200; i++) tryAdd(mutate());
  if (wrong.length < 3) throw new Error(`seçenek üretilemedi: ${q.cat} ${q.level}`);
  const options = shuffle(r, [correct, ...wrong]);
  return { ...q, options, answer: options.findIndex((o) => cellKey(o) === cellKey(correct)) };
}

/** Bir figürün tek bir özelliğini değiştir (çeldirici üretmek için) */
function tweak(r: Rng, f: Fig, what?: 's' | 'c' | 'n' | 'r' | 'z' | 'f'): Fig {
  const w = what ?? pick(r, ['s', 'c'] as const);
  const g = { ...f };
  if (w === 's') g.s = pick(r, SHAPES.filter((s) => s !== f.s));
  if (w === 'c') g.c = pick(r, [0, 1, 2, 3, 4, 5].filter((c) => c !== f.c));
  if (w === 'n') g.n = Math.max(1, (f.n ?? 1) + pick(r, [-1, 1, 2]));
  if (w === 'r') g.r = ((f.r ?? 0) + pick(r, [90, 180, 270])) % 360;
  if (w === 'z') g.z = pick(r, [1, 2, 3].filter((z) => z !== (f.z ?? 2)));
  if (w === 'f') g.f = pick(r, (['dolu', 'bos', 'cizgili'] as Fill[]).filter((x) => x !== (f.f ?? 'dolu')));
  return g;
}

const colorWord = (c: number) => COLOR_NAMES[c];

// ================================================================ 1. ÖRÜNTÜ
function oruntu(r: Rng, level: number): Question {
  const base = { cat: 'oruntu' as const, level, prompt: 'Örüntüyü incele. Soru işaretinin yerine hangisi gelmeli?' };
  let seq: Fig[] = [];
  let explain = '';
  let what: 's' | 'c' | 'n' | 'r' = 'c';
  if (level === 1) {
    const [a, b] = distinct(r, [0, 1, 2, 3, 4, 5], 2);
    const s = pick(r, SHAPES);
    seq = Array.from({ length: 6 }, (_, i) => ({ s, c: i % 2 ? b : a }));
    explain = 'Renkler ikişer ikişer sırayla tekrar ediyor.';
  } else if (level === 2) {
    const sh = distinct(r, SHAPES, 3);
    const c = int(r, 0, 5);
    seq = Array.from({ length: 6 }, (_, i) => ({ s: sh[i % 3], c }));
    what = 's';
    explain = 'Üç şekil hep aynı sırayla tekrar ediyor.';
  } else if (level === 3) {
    const s = pick(r, SHAPES);
    const c = int(r, 0, 5);
    const start = int(r, 1, 2);
    seq = Array.from({ length: 5 }, (_, i) => ({ s, c, n: start + i }));
    what = 'n';
    explain = 'Her adımda bir tane artıyor.';
  } else if (level === 4) {
    const c = int(r, 0, 5);
    const step = pick(r, [90, -90, 45]);
    const start = pick(r, [0, 90, 180, 270]);
    seq = Array.from({ length: 5 }, (_, i) => ({ s: 'ok', c, r: (((start + step * i) % 360) + 360) % 360 }));
    what = 'r';
    explain = step === 45 ? 'Ok her adımda biraz (yarım çeyrek) dönüyor.' : `Ok her adımda saat yönü${step < 0 ? 'nün tersine' : 'nde'} çeyrek tur dönüyor.`;
  } else {
    const sh = distinct(r, SHAPES, 2);
    const cs = distinct(r, [0, 1, 2, 3, 4, 5], 3);
    const len = int(r, 6, 7);
    seq = Array.from({ length: len }, (_, i) => ({ s: sh[i % 2], c: cs[i % 3] }));
    explain = 'Şekiller ikişerli, renkler üçerli tekrar ediyor; ikisine birden bak.';
  }
  const ans = seq[seq.length - 1];
  const shown: (Cell | null)[] = [...seq.slice(0, -1).map((f) => fig(f)), null];
  const cands =
    level === 5
      ? [fig(tweak(r, ans, 's')), fig(tweak(r, ans, 'c')), fig({ ...seq[seq.length - 2] }), fig(tweak(r, tweak(r, ans, 's'), 'c'))]
      : level === 3
        ? [fig({ ...ans, n: (ans.n ?? 1) - 1 }), fig({ ...ans, n: (ans.n ?? 1) + 1 }), fig(tweak(r, ans, 's'))]
        : [fig(seq[seq.length - 2]), fig(tweak(r, ans, what)), fig(tweak(r, ans, what === 's' ? 'c' : 's'))];
  return finish(r, { ...base, stem: { k: 'seq', cells: shown }, explain }, fig(ans), cands, () => fig(tweak(r, ans, what)));
}

// ================================================================ 2. MATRİS
function matris(r: Rng, level: number): Question {
  const n = level <= 2 ? 2 : 3;
  const sh = distinct(r, SHAPES, n);
  const cs = distinct(r, [0, 1, 2, 3, 4, 5], n);
  const cell = (row: number, col: number): Fig => {
    if (level === 1) return { s: sh[row], c: cs[row] };
    if (level === 2 || level === 3) return { s: sh[row], c: cs[col] };
    if (level === 4) return { s: sh[(row + col) % 3], c: cs[(row + 2 * col) % 3] };
    return { s: sh[row], c: cs[(row + col) % 3], n: col + 1 };
  };
  const grid: Fig[] = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) grid.push(cell(i, j));
  const miss = level <= 3 ? n * n - 1 : int(r, 0, n * n - 1);
  const ans = grid[miss];
  const explain = [
    'Her satırda aynı şekil var.',
    'Satırlarda şekil, sütunlarda renk aynı.',
    'Satırlarda şekil, sütunlarda renk aynı.',
    'Her satırda ve her sütunda her şekil ve her renk bir kez var.',
    'Satırlarda şekil aynı; sağa doğru sayı bir artıyor; renkler kayarak dönüyor.',
  ][level - 1];
  const cands = [
    fig(tweak(r, ans, 'c')),
    fig(tweak(r, ans, 's')),
    ...grid.filter((_, i) => i !== miss).map((f) => fig(f)),
    ...(level === 5 ? [fig({ ...ans, n: (ans.n ?? 1) % 3 + 1 })] : []),
  ];
  const ordered = level >= 4 ? cands : [cands[0], cands[1], ...shuffle(r, cands.slice(2))];
  return finish(
    r,
    { cat: 'matris', level, prompt: 'Tabloya dikkatle bak. Boş kutuya hangisi gelmeli?', stem: { k: 'matrix', n, cells: grid.map((f, i) => (i === miss ? null : fig(f))) }, explain },
    fig(ans),
    ordered,
    () => fig(tweak(r, ans)),
  );
}

// ================================================================ 3. FARKLI OLAN
/** Polyomino (kare parçalardan şekil) */
type Poly = [number, number][];
function randomPoly(r: Rng, k: number): Poly {
  const set: Poly = [[0, 0]];
  const has = (x: number, y: number) => set.some(([a, b]) => a === x && b === y);
  while (set.length < k) {
    const [x, y] = pick(r, set);
    const [dx, dy] = pick(r, [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ] as const);
    if (!has(x + dx, y + dy)) set.push([x + dx, y + dy]);
  }
  return set;
}
const rot90 = (p: Poly): Poly => p.map(([x, y]) => [-y, x]);
const mirrorX = (p: Poly): Poly => p.map(([x, y]) => [-x, y]);
function norm(p: Poly): Poly {
  const mx = Math.min(...p.map((q) => q[0]));
  const my = Math.min(...p.map((q) => q[1]));
  return p.map(([x, y]) => [x - mx, y - my] as [number, number]).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
}
const polyKey = (p: Poly) => JSON.stringify(norm(p));
const rotations = (p: Poly) => {
  const out = [p];
  for (let i = 0; i < 3; i++) out.push(rot90(out[out.length - 1]));
  return out;
};
const isChiral = (p: Poly) => {
  const rk = new Set(rotations(p).map(polyKey));
  return !rotations(mirrorX(p)).some((q) => rk.has(polyKey(q)));
};
const hasFullSymmetry = (p: Poly) => new Set(rotations(p).map(polyKey)).size < 4;
/** Polyomino → ızgara hücresi (renk: 1, ilk kare: 2 = işaretli köşe) */
function polyCell(p: Poly, color: number, mark?: [number, number]): Cell {
  const n = norm(p);
  const w = Math.max(...n.map((q) => q[0])) + 1;
  const h = Math.max(...n.map((q) => q[1])) + 1;
  const cells = Array(w * h).fill(-1);
  for (const [x, y] of n) cells[y * w + x] = color;
  if (mark) {
    const mx = Math.min(...p.map((q) => q[0]));
    const my = Math.min(...p.map((q) => q[1]));
    cells[(mark[1] - my) * w + (mark[0] - mx)] = 6; // koyu işaret karesi
  }
  return { t: 'grid', w, h, cells };
}
/** Polyomino ve işaret karesini birlikte dönüştür */
function transformMarked(p: Poly, mark: [number, number], fn: (q: Poly) => Poly): { p: Poly; mark: [number, number] } {
  const all = fn([...p, mark]);
  return { p: all.slice(0, -1), mark: all[all.length - 1] };
}

function farkli(r: Rng, level: number): Question {
  const base = { cat: 'farkli' as const, level, prompt: 'Hangisi diğerlerinden farklı?' };
  const odd = int(r, 0, 3);
  let opts: Cell[] = [];
  let explain = '';
  if (level === 1) {
    const s = pick(r, SHAPES);
    const [a, b] = distinct(r, [0, 1, 2, 3, 4, 5], 2);
    opts = [0, 1, 2, 3].map((i) => fig({ s, c: i === odd ? b : a }));
    explain = 'Üçü aynı renkte, biri farklı renkte.';
  } else if (level === 2) {
    const [s, t] = distinct(r, SHAPES, 2);
    const cs = distinct(r, [0, 1, 2, 3, 4, 5], 4);
    opts = [0, 1, 2, 3].map((i) => fig({ s: i === odd ? t : s, c: cs[i] }));
    explain = 'Renkler hepsinde farklı; ama şekle bak: biri başka şekil.';
  } else if (level === 3) {
    const s = pick(r, SHAPES);
    const cs = distinct(r, [0, 1, 2, 3, 4, 5], 4);
    const bigOdd = r() < 0.5;
    opts = [0, 1, 2, 3].map((i) => fig({ s, c: cs[i], z: (i === odd) === bigOdd ? 3 : 1 }));
    explain = 'Renklere takılma: boyutlarına bak, biri diğerlerinden farklı büyüklükte.';
  } else if (level === 4) {
    let p: Poly;
    do p = randomPoly(r, int(r, 4, 5));
    while (!isChiral(p));
    const color = int(r, 0, 5);
    const rots = rotations(p);
    const ks = shuffle(r, [0, 1, 2, 3]);
    opts = [0, 1, 2, 3].map((i) => polyCell(i === odd ? rotations(mirrorX(p))[ks[i]] : rots[ks[i]], color));
    explain = 'Üçü aynı şeklin döndürülmüş hâli; biri ise aynadaki ters hâli.';
  } else {
    const n = int(r, 2, 4);
    const sh = distinct(r, SHAPES, 4);
    const cs = distinct(r, [0, 1, 2, 3, 4, 5], 4);
    opts = [0, 1, 2, 3].map((i) => fig({ s: sh[i], c: cs[i], n: i === odd ? n + pick(r, [-1, 1]) : n }));
    explain = 'Şekiller ve renkler karışık; ama say: birinde farklı sayıda şekil var.';
  }
  return { ...base, stem: { k: 'none' }, options: opts, answer: odd, explain };
}

// ================================================================ 4. ŞEKİL İLİŞKİSİ (analoji)
type Tr = 'c' | 's' | 'z' | 'f' | 'r' | 'n';
function applyTr(f: Fig, tr: Tr, map: { c: [number, number]; s: [Shape, Shape] }): Fig {
  const g = { ...f };
  if (tr === 'c') g.c = f.c === map.c[0] ? map.c[1] : map.c[0];
  if (tr === 's') g.s = map.s[1];
  if (tr === 'z') g.z = f.z === 3 ? 1 : 3;
  if (tr === 'f') g.f = f.f === 'bos' ? 'dolu' : 'bos';
  if (tr === 'r') g.r = ((f.r ?? 0) + 90) % 360;
  if (tr === 'n') g.n = (f.n ?? 1) * 2;
  return g;
}
function analoji(r: Rng, level: number): Question {
  const trs: Tr[] = level === 1 ? ['c'] : level === 2 ? [pick(r, ['z', 'f'] as Tr[])] : level === 3 ? [pick(r, ['r', 'n'] as Tr[])] : level === 4 ? ['s'] : pick(r, [['c', 'z'], ['c', 'f'], ['c', 'n'], ['z', 'f'], ['f', 'n']] as Tr[][]); // sayı+boy birlikte seçilmez: küçülme sayıdan dolayı belirsizleşir
  const [c1, c2] = distinct(r, [0, 1, 2, 3, 4, 5], 2);
  const [s1, s2, s3, s4] = distinct(r, SHAPES, 4);
  const usesR = trs.includes('r');
  const A: Fig = { s: usesR ? 'ok' : s1, c: c1, z: trs.includes('z') ? 3 : 2, f: 'dolu', r: usesR ? pick(r, [0, 90, 180, 270]) : 0, n: trs.includes('n') ? int(r, 1, 2) : 1 };
  // dördüncü seviye: şekil değişimi (A→B'de daire→kare ise C→D'de üçgen→yıldız değil; aynı kural: "içi boşalır ve şekil sabit"?)
  let B: Fig;
  let C: Fig;
  let D: Fig;
  if (level === 4) {
    // Şekil sayısı: A'da 1 şekil, B'de aynı şekilden 3 tane; C'de başka şekil → D'de onun 3 tanesi + renk değişimi yok
    const k = int(r, 2, 3);
    B = { ...A, n: k, f: 'bos' };
    C = { s: s3, c: c2, z: 2, f: 'dolu', r: 0, n: 1 };
    D = { ...C, n: k, f: 'bos' };
  } else {
    const map = { c: [c1, c2] as [number, number], s: [s1, s2] as [Shape, Shape] };
    B = trs.reduce((f, t) => applyTr(f, t, map), A);
    // renk kuralı: "kırmızı → mavi" ise üçüncüde de kırmızı → mavi
    C = { ...A, s: usesR ? 'ok' : s4, c: trs.includes('c') ? c1 : c2, r: usesR ? pick(r, [0, 90, 180, 270]) : 0 };
    D = trs.reduce((f, t) => applyTr(f, t, map), C);
  }
  const explains: Record<string, string> = {
    c: 'Birinci şeklin yalnızca rengi değişti.',
    z: 'Birinci şekil büyükten küçüğe döndü.',
    f: 'Birinci şeklin içi boşaldı.',
    r: 'Birinci şekil saat yönünde çeyrek tur döndü.',
    n: 'Birinci şeklin sayısı iki katına çıktı.',
    s: 'Birinci şeklin sayısı arttı ve içi boşaldı.',
  };
  const explain = level === 4 ? explains.s : level === 5 ? `İki şey birden değişti: ${trs.map((t) => explains[t].replace('Birinci şeklin ', '').replace('Birinci şekil ', '')).join(' ve ')}` : explains[trs[0]];
  const cands = [fig(C), fig(B), ...trs.map((t) => fig(applyTr(D, t, { c: [D.c, C.c], s: [D.s, C.s] }))), fig(tweak(r, D, 's'))];
  return finish(
    r,
    { cat: 'analoji', level, prompt: 'Birinci şekle ne olduysa, üçüncü şekle de aynısı olmalı. Soru işaretinin yerine hangisi gelir?', stem: { k: 'analogy', a: fig(A), b: fig(B), c: fig(C) }, explain },
    fig(D),
    cands,
    () => fig(tweak(r, D, pick(r, ['s', 'c', 'z', 'f'] as const))),
  );
}

// ================================================================ 5. SAYI VE SAYMA
function scatter(r: Rng, figs: Fig[]) {
  // 4×4 / 5×4 kafeste rastgele yerleşim (üst üste binmesin)
  const cols = figs.length > 12 ? 5 : 4;
  const rows = Math.ceil(Math.max(figs.length, 12) / cols);
  const slots = shuffle(
    r,
    Array.from({ length: cols * rows }, (_, i) => i),
  ).slice(0, figs.length);
  return figs.map((fg, i) => ({
    fig: fg,
    x: ((slots[i] % cols) + 0.5 + (r() - 0.5) * 0.35) / cols,
    y: (Math.floor(slots[i] / cols) + 0.5 + (r() - 0.5) * 0.35) / rows,
  }));
}
function sayma(r: Rng, level: number): Question {
  if (level <= 3) {
    const target: Fig = { s: pick(r, SHAPES), c: int(r, 0, 5) };
    const count = level === 1 ? int(r, 2, 5) : level === 2 ? int(r, 3, 7) : int(r, 4, 8);
    const others: Fig[] = [];
    const nOthers = level === 1 ? int(r, 2, 4) : level === 2 ? int(r, 4, 6) : int(r, 6, 8);
    for (let i = 0; i < nOthers; i++) {
      if (level === 1) others.push({ s: target.s, c: pick(r, [0, 1, 2, 3, 4, 5].filter((c) => c !== target.c)) });
      else if (level === 2) others.push({ s: pick(r, SHAPES.filter((s) => s !== target.s)), c: int(r, 0, 5) });
      else others.push(i % 2 ? { s: target.s, c: pick(r, [0, 1, 2, 3, 4, 5].filter((c) => c !== target.c)) } : { s: pick(r, SHAPES.filter((s) => s !== target.s)), c: target.c });
    }
    const items = scatter(r, shuffle(r, [...Array(count).fill(target), ...others]));
    const name = level === 2 ? `${SHAPE_NAMES[target.s]}` : `${colorWord(target.c)} ${SHAPE_NAMES[target.s]}`;
    return finish(
      r,
      {
        cat: 'sayma',
        level,
        prompt: `Resimde kaç tane ${name} var?`,
        stem: { k: 'scatter', items },
        explain: level === 3 ? 'Hem rengi hem şekli aynı olanları say; benzerlerine dikkat!' : 'Parmağınla tek tek göstererek say.',
      },
      num(count),
      [num(count - 1), num(count + 1), num(count + 2), num(count - 2)].filter((c) => c.t === 'num' && c.n > 0),
      () => num(Math.max(1, count + int(r, -3, 3))),
    );
  }
  // 4–5: nokta örüntüsü
  const s = pick(r, ['daire', 'yildiz', 'kalp'] as Shape[]);
  const c = int(r, 0, 5);
  let seq: number[];
  let explain: string;
  if (level === 4) {
    const step = pick(r, [2, -1, -2]);
    const start = step > 0 ? int(r, 1, 2) : int(r, 8, 10);
    seq = [0, 1, 2, 3].map((i) => start + step * i);
    explain = step > 0 ? `Her adımda ${step} tane artıyor.` : `Her adımda ${-step} tane azalıyor.`;
  } else {
    const start = int(r, 1, 2);
    seq = [start, start + 1, start + 3, start + 6];
    explain = 'Önce 1, sonra 2, sonra 3 artıyor.';
  }
  const ans = seq[3];
  return finish(
    r,
    {
      cat: 'sayma',
      level,
      prompt: 'Noktaların sayısı bir kurala göre değişiyor. Soru işaretinin yerine hangisi gelmeli?',
      stem: { k: 'seq', cells: [...seq.slice(0, 3).map((n) => fig({ s, c, n, z: 1 })), null] },
      explain,
    },
    fig({ s, c, n: ans, z: 1 }),
    [fig({ s, c, n: ans + 1, z: 1 }), fig({ s, c, n: ans - 1, z: 1 }), fig({ s, c, n: seq[2], z: 1 })].filter((x) => x.t === 'fig' && (x.fig.n ?? 1) > 0),
    () => fig({ s, c, n: Math.max(1, ans + int(r, -3, 3)), z: 1 }),
  );
}

// ================================================================ 6. KÜP SAYMA
function kup(r: Rng, level: number): Question {
  const [rows, cols, maxH] = [
    [1, int(r, 2, 3), 1],
    [1, 3, 2],
    [2, 2, 2],
    [2, 3, 3],
    [3, 3, 3],
  ][level - 1];
  let h: number[][];
  let total: number;
  do {
    h = Array.from({ length: rows }, () => Array.from({ length: cols }, () => int(r, level >= 3 ? 0 : 1, maxH)));
    // öndeki sütunlar arkadakilerden yüksek olmasın: her sütunun tepesi görünür kalsın
    for (let i = 0; i < rows; i++)
      for (let j = 0; j < cols; j++) h[i][j] = Math.min(h[i][j], h[i - 1]?.[j] ?? 9, h[i][j - 1] ?? 9);
    total = h.flat().reduce((a, b) => a + b, 0);
  } while (total < (level === 1 ? 2 : level + 2) || total > [4, 6, 8, 12, 16][level - 1] || h.flat().every((v) => v === h[0][0]) !== (level === 1));
  return finish(
    r,
    {
      cat: 'kup',
      level,
      prompt: 'Bu yapıda toplam kaç küp var? Arkada ve altta görünmeyen küpleri de say.',
      stem: { k: 'cubes', h },
      explain: 'Her sütunu ayrı ayrı say: üstteki küplerin altında mutlaka destek küpü vardır.',
    },
    num(total),
    [num(total - 1), num(total + 1), num(total + 2), num(total - 2)].filter((c) => c.t === 'num' && c.n > 0),
    () => num(Math.max(1, total + int(r, -3, 3))),
  );
}

// ================================================================ 7. AYNA VE SİMETRİ
type G = { w: number; h: number; cells: number[] };
const gridCell = (g: G): Cell => ({ t: 'grid', ...g });
const flipH = (g: G): G => ({ ...g, cells: g.cells.map((_, i) => g.cells[Math.floor(i / g.w) * g.w + (g.w - 1 - (i % g.w))]) });
const flipV = (g: G): G => ({ ...g, cells: g.cells.map((_, i) => g.cells[(g.h - 1 - Math.floor(i / g.w)) * g.w + (i % g.w)]) });
const rot180 = (g: G): G => ({ ...g, cells: g.cells.slice().reverse() });
const gkey = (g: G) => g.cells.join(',');

function ayna(r: Rng, level: number): Question {
  const [size, filled, ncol] = [
    [3, 3, 1],
    [3, 4, 2],
    [4, 6, 2],
    [4, 7, 3],
    [5, 9, 3],
  ][level - 1];
  const cs = distinct(r, [0, 1, 2, 4, 5], ncol);
  let g: G;
  do {
    const cells = Array(size * size).fill(-1);
    for (const i of distinct(
      r,
      Array.from({ length: size * size }, (_, k) => k),
      filled,
    ))
      cells[i] = pick(r, cs);
    g = { w: size, h: size, cells };
  } while (gkey(flipH(g)) === gkey(g) || gkey(flipV(g)) === gkey(g) || gkey(flipH(g)) === gkey(flipV(g)) || gkey(rot180(g)) === gkey(g));
  const axis: 'dikey' | 'yatay' = level === 5 && r() < 0.5 ? 'yatay' : 'dikey';
  const correct = axis === 'dikey' ? flipH(g) : flipV(g);
  const other = axis === 'dikey' ? flipV(g) : flipH(g);
  const oneOff = (): G => {
    const cells = correct.cells.slice();
    const i = int(r, 0, cells.length - 1);
    cells[i] = cells[i] === -1 ? cs[0] : -1;
    return { ...correct, cells };
  };
  return finish(
    r,
    {
      cat: 'ayna',
      level,
      prompt: axis === 'dikey' ? 'Şeklin sağına bir ayna koyduk. Aynada nasıl görünür?' : 'Şeklin altına bir ayna koyduk. Aynada nasıl görünür?',
      stem: { k: 'mirror', grid: gridCell(g), axis },
      explain: axis === 'dikey' ? 'Aynada sağ ile sol yer değiştirir; aynaya yakın olan kareler aynada da aynaya yakındır.' : 'Aşağıdaki aynada üst ile alt yer değiştirir.',
    },
    gridCell(correct),
    level <= 2 ? [gridCell(g), gridCell(other), gridCell(oneOff())] : shuffle(r, [gridCell(g), gridCell(other), gridCell(rot180(g)), gridCell(oneOff())]),
    () => gridCell(oneOff()),
  );
}

// ================================================================ 8. DÖNDÜRME
function dondurme(r: Rng, level: number): Question {
  const k = [4, 4, 5, 5, 6][level - 1];
  let p: Poly;
  do p = randomPoly(r, k);
  while (!isChiral(p) || hasFullSymmetry(p));
  const color = int(r, 0, 5);
  const mark: [number, number] = level >= 5 ? pick(r, p) : p[0];
  const useMark = level >= 4;
  const turns = level === 1 ? 1 : level === 2 ? 2 : int(r, 1, 3);
  const asCell = (q: { p: Poly; mark: [number, number] }) => polyCell(q.p, color, useMark ? q.mark : undefined);
  const turn = (n: number) => (q: Poly) => {
    let out = q;
    for (let i = 0; i < n; i++) out = rot90(out);
    return out;
  };
  const correct = transformMarked(p, mark, turn(turns));
  const mirrors = [0, 1, 2, 3].map((t) => transformMarked(p, mark, (q) => turn(t)(mirrorX(q))));
  const congruent = new Set(rotations(p).concat(rotations(mirrorX(p))).map(polyKey));
  const otherShape = (): Cell => {
    let q: Poly;
    do q = randomPoly(r, k + (r() < 0.3 ? 1 : 0));
    while (congruent.has(polyKey(q)));
    return polyCell(q, color, useMark ? q[0] : undefined);
  };
  const others = [otherShape(), otherShape(), otherShape(), otherShape(), otherShape()];
  const nMirror = [0, 1, 2, 3, 3][level - 1];
  const cands = [...shuffle(r, mirrors).map(asCell).slice(0, nMirror), ...others];
  const turnWord = level === 1 ? 'saat yönünde çeyrek tur' : level === 2 ? 'yarım tur' : '';
  return finish(
    r,
    {
      cat: 'dondurme',
      level,
      prompt: turnWord ? `Bu şekil ${turnWord} döndürülürse hangisi olur?` : 'Bu şekil döndürülürse hangisine dönüşebilir? Ters çevirmek yok, yalnızca döndürmek var.',
      stem: { k: 'rotate', grid: asCell({ p, mark }) },
      explain: 'Şekli kafanda çevir. Aynadaki gibi ters dönmüş olanlar döndürmeyle elde edilemez.',
    },
    asCell(correct),
    cands,
    otherShape,
  );
}

// ================================================================ 9. EKSİK PARÇA
function parca(r: Rng, level: number): Question {
  const W = level <= 2 ? 5 : 6;
  const H = level <= 2 ? 5 : 6;
  const ncol = level >= 5 ? 3 : 2;
  const cs = distinct(r, [0, 1, 2, 3, 4, 5], ncol);
  let color: (x: number, y: number) => number;
  let explain = '';
  if (level === 1) {
    const vertical = r() < 0.5;
    color = (x, y) => cs[(vertical ? x : y) % 2];
    explain = 'Desen çizgi çizgi devam ediyor.';
  } else if (level === 2) {
    color = (x, y) => cs[(x + y) % 2];
    explain = 'Satranç tahtası gibi: renkler hep yer değiştiriyor.';
  } else if (level === 3) {
    color = (x, y) => (((x + y) % 3) === 0 ? cs[0] : cs[1]);
    explain = 'Çapraz çizgiler aynı yönde devam ediyor.';
  } else {
    // rastgele küçük motif tekrar ediyor
    const tw = level === 4 ? 2 : 3;
    const th = level === 4 ? 2 : 2;
    let tile: number[];
    do tile = Array.from({ length: tw * th }, () => pick(r, cs));
    while (new Set(tile).size < Math.min(ncol, 2));
    color = (x, y) => tile[(y % th) * tw + (x % tw)];
    explain = 'Küçük bir motif yan yana ve alt alta tekrar ediyor; motifi bul, boşluğa yerleştir.';
  }
  const full: G = { w: W, h: H, cells: Array.from({ length: W * H }, (_, i) => color(i % W, Math.floor(i / W))) };
  const hs = 2;
  const hx = int(r, 1, W - hs - 1);
  const hy = int(r, 1, H - hs - 1);
  const patch = (ox: number, oy: number): G => ({ w: hs, h: hs, cells: Array.from({ length: hs * hs }, (_, i) => color(ox + (i % hs), oy + Math.floor(i / hs))) });
  const correct = patch(hx, hy);
  const holed = { ...full, cells: full.cells.map((v, i) => ((i % W) - hx >= 0 && (i % W) - hx < hs && Math.floor(i / W) - hy >= 0 && Math.floor(i / W) - hy < hs ? -2 : v)) };
  const swapColors = (g: G): G => ({ ...g, cells: g.cells.map((v) => (v === cs[0] ? cs[1] : v === cs[1] ? cs[0] : v)) });
  const oneOff = (): G => {
    const cells = correct.cells.slice();
    const i = int(r, 0, cells.length - 1);
    cells[i] = pick(r, cs.filter((c) => c !== cells[i]));
    return { ...correct, cells };
  };
  const cands = [patch(hx + 1, hy), patch(hx, hy + 1), swapColors(correct), flipH(correct), oneOff()].map(gridCell);
  return finish(
    r,
    { cat: 'parca', level, prompt: 'Desende bir parça eksik. Boşluğa hangi parça gelmeli?', stem: { k: 'hole', grid: gridCell(holed), hx, hy, hs }, explain },
    gridCell(correct),
    shuffle(r, cands),
    () => gridCell(oneOff()),
  );
}

// ================================================================ 10. GÖRSEL HAFIZA
const EMOJI = ['🍎', '🚗', '🐱', '⚽', '🌙', '🎈', '🐟', '🌳', '🏠', '✏️', '🎁', '🐢', '🦋', '🍌', '🔑', '☂️', '🚲', '🍦', '🐝', '🌻', '🚀', '🎸', '🐘', '🍓', '⏰', '🧸', '🦊', '🍐', '🚂', '🐞'];
/** Birbirine benzeyen çiftler (zor seviyede çeldirici olarak) */
const LOOKALIKE: Record<string, string> = { '🍎': '🍓', '🐱': '🦊', '🚗': '🚂', '🍌': '🍐', '🐝': '🐞', '🌳': '🌻', '🎈': '🎁', '🐢': '🐘' };
function hafiza(r: Rng, level: number): Question {
  const k = [2, 3, 4, 5, 4][level - 1];
  const seconds = [4, 5, 6, 7, 6][level - 1];
  const seen = distinct(r, EMOJI, k);
  const unseenPool = EMOJI.filter((e) => !seen.includes(e));
  const em = (e: string): Cell => ({ t: 'emoji', e });
  const look = seen.map((e) => LOOKALIKE[e]).filter((e): e is string => !!e && !seen.includes(e));
  if (level === 5) {
    const answer = level === 5 && look.length ? look[0] : pick(r, unseenPool);
    return finish(
      r,
      {
        cat: 'hafiza',
        level,
        prompt: 'Resimlere iyi bak, aklında tut. Sonra soru gelecek: Hangisini GÖRMEDİN?',
        stem: { k: 'memory', cells: seen.map(em), seconds },
        explain: 'Gördüklerini tek tek aklından geçir; listede olmayanı bul.',
      },
      em(answer),
      shuffle(r, seen).map(em),
      () => em(pick(r, seen)),
    );
  }
  const answer = pick(r, seen);
  const cands = (level >= 4 ? look : []).concat(shuffle(r, unseenPool)).map(em);
  return finish(
    r,
    {
      cat: 'hafiza',
      level,
      prompt: 'Resimlere iyi bak, aklında tut. Sonra soru gelecek: Hangisini gördün?',
      stem: { k: 'memory', cells: seen.map(em), seconds },
      explain: 'Resimlere bakarken adlarını içinden söylemek aklında tutmayı kolaylaştırır.',
    },
    em(answer),
    cands,
    () => em(pick(r, unseenPool)),
  );
}

// ================================================================ 11. KÂĞIT KATLAMA
/** Izgara değerleri: 8 = kâğıt, 7 = delik, -3 = katlanıp arkaya giden kısım (soluk) */
function katlama(r: Rng, level: number): Question {
  const size = level === 5 ? 6 : 4;
  const h = size / 2;
  const mode: 'dikey' | 'yatay' | 'iki' = level === 1 ? 'dikey' : level <= 3 ? pick(r, ['dikey', 'yatay'] as const) : 'iki';
  const nHoles = [1, 2, 3, 2, 3][level - 1];
  const inRegion = (x: number, y: number) => (mode !== 'yatay' ? x >= h : true) && (mode !== 'dikey' ? y >= h : true);
  const region: number[] = [];
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (inRegion(x, y)) region.push(y * size + x);
  const holes = distinct(r, region, nHoles);
  const paper = (set: Set<number>): G => ({ w: size, h: size, cells: Array.from({ length: size * size }, (_, i) => (set.has(i) ? 7 : 8)) });
  const spread = (vert: boolean, hor: boolean, mirror = true) => {
    const out = new Set<number>();
    for (const i of holes) {
      const x = i % size;
      const y = Math.floor(i / size);
      const xs = vert ? [x, mirror ? size - 1 - x : x - h] : [x];
      const ys = hor ? [y, mirror ? size - 1 - y : y - h] : [y];
      for (const a of xs) for (const b of ys) out.add(b * size + a);
    }
    return out;
  };
  const V = mode !== 'yatay';
  const H = mode !== 'dikey';
  const correct = paper(spread(V, H));
  const after: G = { w: size, h: size, cells: Array.from({ length: size * size }, (_, i) => (!inRegion(i % size, Math.floor(i / size)) ? -3 : holes.includes(i) ? 7 : 8)) };
  const cands = [
    paper(new Set(holes)), // açmayı unutmak
    paper(spread(V, H, false)), // ayna yerine kaydırma
    mode === 'iki' ? paper(spread(true, false)) : paper(spread(!V, !H)), // yanlış eksen / tek açma
    mode === 'iki' ? paper(spread(false, true)) : paper(new Set([...spread(V, H)].slice(1))),
  ].map(gridCell);
  const oneOff = (): Cell => {
    const s = spread(V, H);
    const i = int(r, 0, size * size - 1);
    if (s.has(i)) s.delete(i);
    else s.add(i);
    return gridCell(paper(s));
  };
  const what = mode === 'dikey' ? 'Kâğıdı soldan sağa doğru ortadan katladık' : mode === 'yatay' ? 'Kâğıdı yukarıdan aşağıya doğru ortadan katladık' : 'Kâğıdı önce soldan sağa, sonra yukarıdan aşağıya iki kez katladık';
  return finish(
    r,
    {
      cat: 'katlama',
      level,
      prompt: `${what} ve delik açtık. Kâğıdı açınca nasıl görünür?`,
      stem: { k: 'fold', before: gridCell(paper(new Set())), after: gridCell(after), mode },
      explain: 'Katlı kâğıtta açılan her delik, kâğıt açılınca katlama çizgisinin öbür yanında aynadaki gibi bir delik daha olur.',
    },
    gridCell(correct),
    cands,
    oneOff,
  );
}

// ================================================================ 12. GİZLİ ŞEKİL
function gizli(r: Rng, level: number): Question {
  const [W, k, extra] = [
    [4, 3, 2],
    [4, 3, 4],
    [5, 4, 5],
    [5, 5, 6],
    [6, 5, 9],
  ][level - 1];
  const color = int(r, 0, 5);
  for (;;) {
    const target = norm(randomPoly(r, k));
    const tw = Math.max(...target.map((q) => q[0])) + 1;
    const th = Math.max(...target.map((q) => q[1])) + 1;
    if (tw > W || th > W) continue;
    const ox = int(r, 0, W - tw);
    const oy = int(r, 0, W - th);
    const filled = new Set(target.map(([x, y]) => (y + oy) * W + (x + ox)));
    const targetCells = new Set(filled);
    // yanına bitişik fazladan kareler: şekil büyük bir lekenin içinde saklanır
    for (let t = 0; filled.size < k + extra && t < 200; t++) {
      const i = pick(r, [...filled]);
      const x = (i % W) + pick(r, [-1, 0, 1]);
      const y = Math.floor(i / W) + pick(r, [-1, 0, 1]);
      if (x >= 0 && y >= 0 && x < W && y < W) filled.add(y * W + x);
    }
    const fits = (p: Poly) => {
      const n = norm(p);
      for (let dy = 0; dy < W; dy++)
        for (let dx = 0; dx < W; dx++)
          if (n.every(([x, y]) => x + dx < W && y + dy < W && filled.has((y + dy) * W + (x + dx)))) return true;
      return false;
    };
    const wrong: Poly[] = [];
    const seen = new Set([polyKey(target)]);
    const tryAdd = (p: Poly) => {
      const key = polyKey(p);
      if (!seen.has(key) && !fits(p)) {
        seen.add(key);
        wrong.push(p);
      }
    };
    // zor seviyelerde: hedefin döndürülmüş ya da aynadaki hâli (döndürmeden aranmalı)
    if (level >= 4) for (const p of shuffle(r, [...rotations(target).slice(1), ...rotations(mirrorX(target))])) if (wrong.length < 2) tryAdd(p);
    // küçük parçalarda (3 kare) sığmayan farklı şekil az olur: bir kare büyüğünü de kullan
    for (let t = 0; wrong.length < 3 && t < 400; t++) tryAdd(randomPoly(r, k + (k <= 3 && r() < 0.5 ? 1 : 0)));
    if (wrong.length < 3) continue;
    const big: G = {
      w: W,
      h: W,
      cells: Array.from({ length: W * W }, (_, i) => (!filled.has(i) ? -1 : level === 1 && targetCells.has(i) ? color : level === 1 ? (color + 3) % 6 : color)),
    };
    return finish(
      r,
      {
        cat: 'gizli',
        level,
        prompt: 'Hangi parça büyük şeklin içinde saklı? Parçayı döndürmeden ara.',
        stem: { k: 'big', grid: gridCell(big) },
        explain: 'Parçayı büyük şeklin üzerinde kafanda gezdir. Bütün kareleri tam oturan parça doğru cevaptır.',
      },
      polyCell(target, color),
      wrong.map((p) => polyCell(p, color)),
      () => polyCell(wrong[0], color),
    );
  }
}

// ================================================================ 13. YOL TAKİBİ
function yol(r: Rng, level: number): Question {
  const n = [3, 4, 4, 4, 5][level - 1];
  const way = [1, 1, 2, 2, 3][level - 1];
  const spread = [0.8, 1.2, 1.4, 1.8, 2][level - 1];
  let perm: number[];
  do perm = shuffle(r, Array.from({ length: n }, (_, i) => i));
  while (perm.filter((p, i) => p === i).length > 1);
  const asks = perm.map((_, i) => i).filter((i) => perm[i] !== i);
  const ask = pick(r, asks);
  // ara noktalar başlangıç–bitiş arasına yakın; aynı sütunda çizgiler en az 0.45 aralıkla geçsin (üst üste binmesin)
  let paths: number[][] = [];
  for (let tries = 0; tries < 300; tries++) {
    paths = perm.map((end, i) => [
      i,
      ...Array.from({ length: way }, (_, j) => {
        const t = (j + 1) / (way + 1);
        const y = i + (end - i) * t + (r() - 0.5) * spread;
        return Math.round(Math.min(n - 1, Math.max(0, y)) * 10) / 10;
      }),
      end,
    ]);
    const ok = Array.from({ length: way }, (_, j) => paths.map((p) => p[j + 1]).sort((a, b) => a - b)).every((col) => col.every((v, k) => k === 0 || v - col[k - 1] >= 0.45));
    if (ok) break;
  }
  const ends = distinct(r, EMOJI, n);
  const em = (e: string): Cell => ({ t: 'emoji', e });
  return finish(
    r,
    {
      cat: 'yol',
      level,
      prompt: 'Yıldızlı noktadan başlayan çizgiyi takip et. Hangi resme ulaşır?',
      stem: { k: 'lines', n, paths, colored: level <= 2, ask, ends },
      explain: 'Parmağını yıldızlı noktaya koy ve çizgiden hiç ayırmadan sona kadar git. Kesişen yerlerde düz devam et.',
    },
    em(ends[perm[ask]]),
    shuffle(r, ends.filter((_, i) => i !== perm[ask])).map(em),
    () => em(pick(r, EMOJI)),
  );
}

// ---------------------------------------------------------------- dışa açık
const GEN: Record<Category, (r: Rng, level: number) => Question> = { oruntu, matris, farkli, analoji, sayma, kup, ayna, dondurme, parca, hafiza, katlama, gizli, yol };

export function makeQuestion(cat: Category, level: number, r: Rng): Question {
  return GEN[cat](r, Math.min(LEVELS, Math.max(1, level)));
}

export const PRACTICE_COUNT = 8;
/** Uygulama seti: aynı kategori ve seviyeden 8 soru */
export function practiceSet(cat: Category, level: number, seed = Date.now()): Question[] {
  const r = makeRng(seed);
  return Array.from({ length: PRACTICE_COUNT }, () => makeQuestion(cat, level, r));
}
/** 8 sorudan doğruya göre yıldız: 8 → 3, 6–7 → 2, 5 → 1, daha az → 0 (tekrar) */
export const practiceStars = (correct: number) => (correct >= 8 ? 3 : correct >= 6 ? 2 : correct >= 5 ? 1 : 0);

export type ExamKind = 'mini' | 'buyuk';
export const EXAMS: Record<ExamKind, { title: string; count: number; perCat: number; levels: number[]; seconds: number; desc: string }> = {
  mini: { title: 'Mini Deneme', count: 26, perCat: 2, levels: [1, 3], seconds: 50, desc: '26 soru · her türden 2 soru · kolay ve orta' },
  buyuk: { title: 'Büyük Deneme', count: 52, perCat: 4, levels: [1, 2, 3, 5], seconds: 60, desc: '52 soru · her türden 4 soru · kolaydan uzmana' },
};
/** Deneme: her türden eşit sayıda soru, kolaydan zora sıralı (gerçek sınav gibi) */
export function examSet(kind: ExamKind, seed = Date.now()): Question[] {
  const r = makeRng(seed);
  const e = EXAMS[kind];
  const qs: Question[] = [];
  for (const c of CATEGORIES) for (const lv of e.levels.slice(0, e.perCat)) qs.push(makeQuestion(c.id, lv, r));
  // seviyeye göre sırala, aynı seviyede türleri karıştır
  return shuffle(r, qs).sort((a, b) => a.level - b.level);
}
