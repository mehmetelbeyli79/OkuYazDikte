/**
 * GİZLİ ÇİNİ — resimli mantık bulmacası (nonogram), 8–10 yaş.
 * Satırın solundaki ve sütunun üstündeki sayılar, o çizgide yan yana kaç kare boyanacağını söyler.
 * "2 1" → önce 2 kare, en az bir boşluk, sonra 1 kare. Bütün kareler doğru boyanınca çini renklenir.
 * Her resim yalnızca satır-sütun mantığıyla, tahmin etmeden çözülebilir (çözücü ile denetlenir).
 */

export interface CiniPicture {
  name: string;
  /** satırlar: '.' boş, harf renk (PALETTE) */
  rows: string[];
}

export const PALETTE: Record<string, string> = {
  k: '#dc2626', // kırmızı
  p: '#f472b6', // pembe
  t: '#f97316', // turuncu
  s: '#facc15', // sarı
  y: '#16a34a', // yeşil
  a: '#38bdf8', // açık mavi
  m: '#2563eb', // mavi
  l: '#7c3aed', // mor
  h: '#92400e', // kahverengi
  g: '#94a3b8', // gri
  b: '#1e293b', // siyah
};

export const PICTURES: CiniPicture[] = [
  // 5×5
  { name: 'Kalp', rows: ['.k.k.', 'kkkkk', 'kkkkk', '.kkk.', '..k..'] },
  { name: 'Ağaç', rows: ['.yyy.', 'yyyyy', '.yyy.', '..h..', '.hhh.'] },
  { name: 'Mantar', rows: ['.kkk.', 'kkkkk', 'k.k.k', '..s..', '.sss.'] },
  { name: 'Lale', rows: ['k.k.k', 'kkkkk', '.kkk.', '..y..', 'yyyyy'] },
  { name: 'Ev', rows: ['..k..', '.kkk.', 'kkkkk', '.s.s.', '.sss.'] },
  { name: 'Yıldız', rows: ['..s..', 'sssss', '.sss.', '.s.s.', 's...s'] },
  { name: 'Kedi', rows: ['b...b', 'bbbbb', 'b.b.b', 'bbbbb', '.bbb.'] },
  { name: 'Şemsiye', rows: ['.mmm.', 'mmmmm', 'm.h.m', '..h..', '.hh..'] },
  // 7×7
  { name: 'Kelebek', rows: ['ll...ll', 'lll.lll', 'lllllll', '...b...', '.ppbpp.', 'ppp.ppp', 'pp...pp'] },
  { name: 'Çay Bardağı', rows: ['.k...k.', '.kkkkk.', '..kkk..', '..kkk..', '.kkkkk.', 'ggggggg', '.ggggg.'] },
  { name: 'Ördek', rows: ['..sss..', '.sbss..', 'ttsss..', '...sss.', '.ssssss', '..ssss.', '...tt..'] },
  { name: 'Gemi', rows: ['...k...', '...kk..', '...kkk.', '...h...', 'hhhhhhh', '.hhhhh.', 'aaaaaaa'] },
  { name: 'Roket', rows: ['...k...', '..kgk..', '..gag..', '..ggg..', '.kgggk.', 'kk.g.kk', '..t.t..'] },
  { name: 'Kupa', rows: ['sssssss', 's.sss.s', 's.sss.s', '.sssss.', '..sss..', '...s...', '.sssss.'] },
  { name: 'Nar', rows: ['..y.y..', '...k...', '.kkkkk.', 'kkpkkkk', 'kkkkpkk', '.kkkkk.', '..kkk..'] },
  { name: 'Ay Yıldız', rows: ['..kkk..', '.kk....', 'kk...k.', 'kk..kkk', 'kk...k.', '.kk....', '..kkk..'] },
  // 8×8
  { name: 'Saat', rows: ['..bbbb..', '.bbssbb.', 'bss.ssbb', 'bss.sssb', 'bss..ssb', 'bbsssssb', '.bbssbb.', '..bbbb..'] },
  { name: 'Baykuş', rows: ['h......h', 'hhhhhhhh', 'h.bhh.bh', 'hhhhhhhh', '.hhsshh.', '.hhhhhh.', '..hhhh..', '..s..s..'] },
  { name: 'Kale', rows: ['b.b..b.b', 'bbbbbbbb', '.bbbbbb.', '..bbbb..', '..bbbb..', '..bbbb..', '.bbbbbb.', 'bbbbbbbb'] },
  { name: 'Balık', rows: ['........', '..mmm...', '.mmmmm.m', 'mmbmmmmm', 'mmmmmmmm', '.mmmmm.m', '..mmm...', '........'] },
  { name: 'Kule', rows: ['...k....', '..ggg...', '..g.g...', '.ggggg..', '.g.g.g..', '.ggggg..', '.g.g.g..', 'ggggggg.'] },
  { name: 'Çaydanlık', rows: ['...bb...', '..mmmm..', '.mmmmmm.', 'mmmmmmmm', 'mmmmmmm.', '.mmmmmm.', '..mmmm..', '.bbbbbb.'] },
  { name: 'Kaplumbağa', rows: ['..yyyy..', '.yhyyhy.', 'yyyhhyyy', 'yhyyyyhy', 'yyyhhyys', '.yyyyyy.', '.s.ss.s.', '.s....s.'] },
  { name: 'Araba', rows: ['........', '..kkkk..', '.ka..ak.', 'kkkkkkkk', 'kkkkkkkk', '.bb..bb.', '.bb..bb.', '........'] },
];

export const LEVEL_COUNT = PICTURES.length;

export const clues = (line: boolean[]) => {
  const out: number[] = [];
  let run = 0;
  for (const v of line) {
    if (v) run++;
    else if (run) {
      out.push(run);
      run = 0;
    }
  }
  if (run) out.push(run);
  return out;
};

export interface CiniLevel {
  level: number;
  name: string;
  size: number;
  /** çözüm: dolu kareler */
  solution: boolean[];
  /** her karenin rengi (boşsa '') */
  colors: string[];
  rowClues: number[][];
  colClues: number[][];
}

export function makeLevel(level: number): CiniLevel {
  const pic = PICTURES[level - 1];
  const size = pic.rows.length;
  const cells = pic.rows.flatMap((r) => [...r]);
  const solution = cells.map((c) => c !== '.');
  const rowClues = Array.from({ length: size }, (_, r) => clues(solution.slice(r * size, r * size + size)));
  const colClues = Array.from({ length: size }, (_, c) => clues(Array.from({ length: size }, (_, r) => solution[r * size + c])));
  return { level, name: pic.name, size, solution, colors: cells.map((c) => PALETTE[c] ?? ''), rowClues, colClues };
}

/** Bir çizgi için bütün yerleşimler üzerinden kesinleşen kareler (1 dolu, 0 boş, -1 belirsiz) */
function solveLine(clue: number[], known: number[]): number[] | null {
  const n = known.length;
  const canFill: boolean[] = Array(n).fill(false);
  const canEmpty: boolean[] = Array(n).fill(false);
  const line: number[] = Array(n).fill(0);
  let any = false;
  const memo = new Map<string, boolean>();
  // place(i, pos): i. bloğu pos'tan itibaren yerleştir; geçerli yerleşim bulunursa true
  const place = (i: number, pos: number): boolean => {
    const key = `${i}:${pos}`;
    if (i === clue.length) {
      for (let k = pos; k < n; k++) if (known[k] === 1) return false;
      for (let k = pos; k < n; k++) line[k] = 0;
      record();
      return true;
    }
    if (memo.has(key) && !memo.get(key)) return false;
    let ok = false;
    const len = clue[i];
    for (let s = pos; s + len <= n; s++) {
      if (known[s - 1] === 1 && s - 1 >= pos) break;
      let fits = true;
      for (let k = s; k < s + len; k++) if (known[k] === 0) fits = false;
      if (s + len < n && known[s + len] === 1) fits = false;
      for (let k = pos; k < s; k++) if (known[k] === 1) fits = false;
      if (!fits) continue;
      for (let k = pos; k < s; k++) line[k] = 0;
      for (let k = s; k < s + len; k++) line[k] = 1;
      if (s + len < n) line[s + len] = 0;
      if (place(i + 1, Math.min(n, s + len + 1))) ok = true;
    }
    memo.set(key, ok);
    return ok;
  };
  const record = () => {
    any = true;
    for (let k = 0; k < n; k++) {
      if (line[k]) canFill[k] = true;
      else canEmpty[k] = true;
    }
  };
  place(0, 0);
  if (!any) return null;
  return known.map((_, k) => (canFill[k] && !canEmpty[k] ? 1 : canEmpty[k] && !canFill[k] ? 0 : -1));
}

/** Satır-sütun mantığıyla çöz; tek çözüme ulaşıyorsa çözümü döndürür, takılırsa null */
export function logicSolve(lv: Pick<CiniLevel, 'size' | 'rowClues' | 'colClues'>): boolean[] | null {
  const n = lv.size;
  const g: number[] = Array(n * n).fill(-1);
  for (let changed = true; changed; ) {
    changed = false;
    for (let r = 0; r < n; r++) {
      const idx = Array.from({ length: n }, (_, c) => r * n + c);
      const res = solveLine(lv.rowClues[r], idx.map((i) => g[i]));
      if (!res) return null;
      idx.forEach((i, k) => {
        if (g[i] === -1 && res[k] !== -1) {
          g[i] = res[k];
          changed = true;
        }
      });
    }
    for (let c = 0; c < n; c++) {
      const idx = Array.from({ length: n }, (_, r) => r * n + c);
      const res = solveLine(lv.colClues[c], idx.map((i) => g[i]));
      if (!res) return null;
      idx.forEach((i, k) => {
        if (g[i] === -1 && res[k] !== -1) {
          g[i] = res[k];
          changed = true;
        }
      });
    }
  }
  return g.includes(-1) ? null : g.map((v) => v === 1);
}

/** Oyuncu tahtası: 0 boş, 1 boyalı, 2 çarpı (boş olduğundan emin) */
export type Mark = 0 | 1 | 2;

export const isSolved = (lv: CiniLevel, marks: Mark[]) => lv.solution.every((v, i) => v === (marks[i] === 1));

/** Bir çizginin ipuçları tutuyor mu? (tamamlandığını göstermek için) */
export const lineDone = (clue: number[], marks: Mark[]) => clues(marks.map((m) => m === 1)).join() === clue.join();
