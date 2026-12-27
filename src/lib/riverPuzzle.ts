/**
 * KARŞIYA GEÇİRME — nehir geçme mantık bulmacaları (kurt–kuzu–lahana, tavşan–tilki, ağırlıklı sal
 * ve ünlü "Japon aile bilmecesi"nin çocuklara uygun anlatımı).
 * Herkes sol kıyıda başlar; sal yalnızca kürek çekebilen biri bindiğinde karşıya geçer.
 * Bir kural bozulursa hamle geri alınır ve nedeni söylenir. BFS çözücü ipucu ve en az geçiş sayısını verir.
 */

export interface RiverChar {
  id: string;
  name: string;
  emoji: string;
  /** salı kullanabilir mi */
  rows: boolean;
  /** ağırlıklı bölümlerde ağırlık (varsayılan 1) */
  w?: number;
}

export interface RiverLevel {
  title: string;
  /** kısa hikâye (sesli okunur) */
  story: string;
  chars: RiverChar[];
  /** sal kapasitesi: kişi sayısı ya da (weight: true ise) toplam ağırlık */
  cap: number;
  weight?: boolean;
  /** ekranda gösterilen kurallar */
  rules: string[];
  /** bir grup (kıyı ya da sal) kurala aykırı mı? aykırıysa çocuğa söylenecek neden */
  bad: (ids: Set<string>) => string | null;
}

const has = (s: Set<string>, ...ids: string[]) => ids.every((i) => s.has(i));
const count = (s: Set<string>, prefix: string) => [...s].filter((i) => i.startsWith(prefix)).length;

/** Tavşan–tilki kuralı: bir yerde tavşan varsa tilkiler tavşanlardan çok olamaz */
const foxRule = (s: Set<string>) => {
  const t = count(s, 'tavsan');
  const f = count(s, 'tilki');
  return t > 0 && f > t ? 'Tilkiler tavşanlardan çok oldu! Tavşanlar korktu.' : null;
};

const C = {
  coban: { id: 'coban', name: 'Çoban', emoji: '👨‍🌾', rows: true },
  kuzu: { id: 'kuzu', name: 'Kuzu', emoji: '🐑', rows: false },
  lahana: { id: 'lahana', name: 'Lahana', emoji: '🥬', rows: false },
  kurt: { id: 'kurt', name: 'Kurt', emoji: '🐺', rows: false },
  kopek: { id: 'kopek', name: 'Köpek', emoji: '🐕', rows: false },
  kedi: { id: 'kedi', name: 'Kedi', emoji: '🐈', rows: false },
  fare: { id: 'fare', name: 'Fare', emoji: '🐭', rows: false },
  top: { id: 'top', name: 'Top', emoji: '⚽', rows: false },
} satisfies Record<string, RiverChar>;

const animals = (n: number, kind: 'tavsan' | 'tilki'): RiverChar[] =>
  Array.from({ length: n }, (_, i) => ({ id: `${kind}${i + 1}`, name: kind === 'tavsan' ? 'Tavşan' : 'Tilki', emoji: kind === 'tavsan' ? '🐰' : '🦊', rows: true }));

export const LEVELS: RiverLevel[] = [
  {
    title: 'Kuzu ve Lahana',
    story: 'Çoban, kuzusunu ve lahanasını karşı kıyıya götürmek istiyor. Sala çoban ve bir yük sığar.',
    chars: [C.coban, C.kuzu, C.lahana],
    cap: 2,
    rules: ['Salı yalnızca çoban kullanır.', 'Salda çobanın yanına tek yük sığar.', 'Çoban yokken kuzu lahanayı yer.'],
    bad: (s) => (has(s, 'kuzu', 'lahana') && !s.has('coban') ? 'Çoban yokken kuzu lahanayı yedi!' : null),
  },
  {
    title: 'Baba ve İki Çocuk',
    story: 'Baba ile iki çocuğu karşıya geçecek. Sal en fazla 2 birim taşır. Baba 2 birim, çocuklar 1’er birim ağırlığında.',
    chars: [
      { id: 'baba', name: 'Baba', emoji: '👨', rows: true, w: 2 },
      { id: 'ali', name: 'Ali', emoji: '👦', rows: true, w: 1 },
      { id: 'ela', name: 'Ela', emoji: '👧', rows: true, w: 1 },
    ],
    cap: 2,
    weight: true,
    rules: ['Herkes kürek çekebilir.', 'Sal en fazla 2 birim taşır.', 'Baba 2 birim, çocuklar 1’er birim.'],
    bad: () => null,
  },
  {
    title: 'Kurt, Kuzu, Lahana',
    story: 'Çoban bu kez kurdu, kuzuyu ve lahanayı karşıya geçirecek. Sala çoban ve bir yük sığar.',
    chars: [C.coban, C.kurt, C.kuzu, C.lahana],
    cap: 2,
    rules: ['Salı yalnızca çoban kullanır.', 'Salda çobanın yanına tek yük sığar.', 'Çoban yokken kurt kuzuya saldırır.', 'Çoban yokken kuzu lahanayı yer.'],
    bad: (s) => (s.has('coban') ? null : has(s, 'kurt', 'kuzu') ? 'Çoban yokken kurt kuzuya saldırdı!' : has(s, 'kuzu', 'lahana') ? 'Çoban yokken kuzu lahanayı yedi!' : null),
  },
  {
    title: 'Ayı Ailesi',
    story: 'Baba ayı, anne ayı ve iki yavru karşıya geçecek. Sal en fazla 3 birim taşır.',
    chars: [
      { id: 'babaayi', name: 'Baba Ayı', emoji: '🐻', rows: true, w: 3 },
      { id: 'anneayi', name: 'Anne Ayı', emoji: '🐻‍❄️', rows: true, w: 2 },
      { id: 'yavru1', name: 'Yavru', emoji: '🧸', rows: true, w: 1 },
      { id: 'yavru2', name: 'Yavru', emoji: '🧸', rows: true, w: 1 },
    ],
    cap: 3,
    weight: true,
    rules: ['Herkes kürek çekebilir.', 'Sal en fazla 3 birim taşır.', 'Baba ayı 3, anne ayı 2, yavrular 1’er birim.'],
    bad: () => null,
  },
  {
    title: 'Köpek, Kedi, Fare',
    story: 'Çoban köpeğini, kedisini, faresini ve topunu karşıya götürecek. Sala çoban ve bir yük sığar.',
    chars: [C.coban, C.kopek, C.kedi, C.fare, C.top],
    cap: 2,
    rules: ['Salı yalnızca çoban kullanır.', 'Salda çobanın yanına tek yük sığar.', 'Çoban yokken köpek kediyi kovalar.', 'Çoban yokken kedi fareyi kovalar.'],
    bad: (s) => (s.has('coban') ? null : has(s, 'kopek', 'kedi') ? 'Çoban yokken köpek kediyi kovaladı!' : has(s, 'kedi', 'fare') ? 'Çoban yokken kedi fareyi kovaladı!' : null),
  },
  {
    title: 'Üç Tavşan, Üç Tilki',
    story: 'Üç tavşan ve üç tilki karşıya geçecek. Sala en fazla iki hayvan sığar ve hepsi kürek çekebilir.',
    chars: [...animals(3, 'tavsan'), ...animals(3, 'tilki')],
    cap: 2,
    rules: ['Herkes kürek çekebilir.', 'Sala en fazla 2 hayvan sığar.', 'Bir kıyıda tavşan varsa, tilkiler tavşanlardan çok olamaz.'],
    bad: foxRule,
  },
  {
    title: 'Dört Tavşan, Dört Tilki',
    story: 'Bu kez dört tavşan ve dört tilki var. Sal daha büyük: üç hayvan sığar.',
    chars: [...animals(4, 'tavsan'), ...animals(4, 'tilki')],
    cap: 3,
    rules: ['Herkes kürek çekebilir.', 'Sala en fazla 3 hayvan sığar.', 'Bir yerde (salda da) tavşan varsa, tilkiler tavşanlardan çok olamaz.'],
    bad: foxRule,
  },
  {
    title: 'Japon Bilmecesi: Aile ve Bekçi',
    story: 'Ünlü bir Japon zekâ bilmecesi! Anne, baba, iki oğlan, iki kız, bir bekçi ve bir hırsız karşıya geçecek. Salı yalnızca anne, baba ve bekçi kullanabilir.',
    chars: [
      { id: 'baba', name: 'Baba', emoji: '👨', rows: true },
      { id: 'anne', name: 'Anne', emoji: '👩', rows: true },
      { id: 'ogul1', name: 'Oğlan', emoji: '👦', rows: false },
      { id: 'ogul2', name: 'Oğlan', emoji: '👦', rows: false },
      { id: 'kiz1', name: 'Kız', emoji: '👧', rows: false },
      { id: 'kiz2', name: 'Kız', emoji: '👧', rows: false },
      { id: 'bekci', name: 'Bekçi', emoji: '👮', rows: true },
      { id: 'hirsiz', name: 'Hırsız', emoji: '🦹', rows: false },
    ],
    cap: 2,
    rules: [
      'Salı yalnızca anne, baba ve bekçi kullanır. Sala 2 kişi sığar.',
      'Anne yanında değilken baba kızlarla kalamaz.',
      'Baba yanında değilken anne oğlanlarla kalamaz.',
      'Bekçi yanında değilken hırsız aileden kimseyle kalamaz.',
    ],
    bad: (s) => {
      const kids = count(s, 'kiz');
      const sons = count(s, 'ogul');
      if (s.has('hirsiz') && !s.has('bekci') && [...s].some((i) => i !== 'hirsiz')) return 'Bekçi yokken hırsız aileyle kaldı!';
      if (s.has('baba') && kids > 0 && !s.has('anne')) return 'Anne yokken baba kızlarla kaldı!';
      if (s.has('anne') && sons > 0 && !s.has('baba')) return 'Baba yokken anne oğlanlarla kaldı!';
      return null;
    },
  },
];

export const LEVEL_COUNT = LEVELS.length;

/** Durum: her karakterin kıyısı (0 sol, 1 sağ) + salın kıyısı */
export interface RiverState {
  side: Record<string, 0 | 1>;
  boat: 0 | 1;
}

export const startState = (lv: RiverLevel): RiverState => ({ side: Object.fromEntries(lv.chars.map((c) => [c.id, 0 as const])), boat: 0 });
export const isDone = (lv: RiverLevel, st: RiverState) => lv.chars.every((c) => st.side[c.id] === 1);

const load = (lv: RiverLevel, ids: string[]) => ids.reduce((a, id) => a + (lv.weight ? (lv.chars.find((c) => c.id === id)!.w ?? 1) : 1), 0);

/** Salın şimdiki yükü sığar mı? */
export const fits = (lv: RiverLevel, ids: string[]) => load(lv, ids) <= lv.cap;

/** Geçiş denemesi: hata varsa nedenini, yoksa yeni durumu döndürür */
export function cross(lv: RiverLevel, st: RiverState, raft: string[]): { ok: true; st: RiverState } | { ok: false; why: string } {
  if (!raft.length) return { ok: false, why: 'Sal boş! Önce sala birini bindir.' };
  if (!fits(lv, raft)) return { ok: false, why: lv.weight ? 'Sal bu kadar ağırlığı taşıyamaz!' : 'Sala bu kadar kişi sığmaz!' };
  if (!raft.some((id) => lv.chars.find((c) => c.id === id)!.rows)) return { ok: false, why: 'Salda kürek çekebilen kimse yok!' };
  const onRaft = lv.bad(new Set(raft));
  if (onRaft) return { ok: false, why: onRaft };
  const next: RiverState = { side: { ...st.side }, boat: (1 - st.boat) as 0 | 1 };
  for (const id of raft) next.side[id] = next.boat;
  for (const bank of [0, 1] as const) {
    const why = lv.bad(new Set(lv.chars.filter((c) => next.side[c.id] === bank).map((c) => c.id)));
    if (why) return { ok: false, why };
  }
  return { ok: true, st: next };
}

const key = (lv: RiverLevel, st: RiverState) => lv.chars.map((c) => st.side[c.id]).join('') + st.boat;

/** Aynı türden karakterler (iki oğlan, üç tavşan…) eşdeğer sayılmaz; durum sayısı küçük olduğu için sorun değil */
function subsets(ids: string[], max: number): string[][] {
  const out: string[][] = [];
  const rec = (start: number, cur: string[]) => {
    if (cur.length) out.push(cur.slice());
    if (cur.length === max) return;
    for (let i = start; i < ids.length; i++) {
      cur.push(ids[i]);
      rec(i + 1, cur);
      cur.pop();
    }
  };
  rec(0, []);
  return out;
}

/** En kısa çözüm (geçiş listesi). Çözüm yoksa null. */
export function solve(lv: RiverLevel, from: RiverState = startState(lv)): string[][] | null {
  const maxSeats = lv.weight ? lv.chars.length : lv.cap;
  const seen = new Map<string, { prev: string | null; move: string[] | null; st: RiverState }>();
  const k0 = key(lv, from);
  seen.set(k0, { prev: null, move: null, st: from });
  const queue = [from];
  while (queue.length) {
    const st = queue.shift()!;
    const k = key(lv, st);
    if (isDone(lv, st)) {
      const path: string[][] = [];
      let cur: string | null = k;
      while (cur && seen.get(cur)!.move) {
        path.unshift(seen.get(cur)!.move!);
        cur = seen.get(cur)!.prev;
      }
      return path;
    }
    const here = lv.chars.filter((c) => st.side[c.id] === st.boat).map((c) => c.id);
    for (const raft of subsets(here, maxSeats)) {
      const r = cross(lv, st, raft);
      if (!r.ok) continue;
      const nk = key(lv, r.st);
      if (seen.has(nk)) continue;
      seen.set(nk, { prev: k, move: raft, st: r.st });
      queue.push(r.st);
    }
  }
  return null;
}
