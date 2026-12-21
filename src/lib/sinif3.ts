/**
 * 3. SINIF DENEMELERİ — kısa yazımla tutulan soruları (src/data/sinif3Exams.ts) çizilebilir hâle getirir.
 *
 * KUTU yazımı
 *   daire:M3@90   → şekil : renk harfi, nokta sayısı, dönüş (derece, saat yönü)
 *   …!  kalın çizgi · …|  içinde dikey çizgi · …-  içinde yatay çizgi
 *   a+b  yan yana iki şekil · a>b  dış şekil > iç şekil
 *   #KM/SY  renk ızgarası (satırlar / ile; . boş kare, _ görünmez, # koyu kare)
 *   del .2,.7 .8,.7  delikli kâğıt · 'metin  yazı
 * Renkler: K kırmızı, M mavi, Y yeşil, S sarı, P mor, O turuncu, T turkuaz, B pembe, W boş, D koyu yeşil, L açık yeşil, # siyah
 */
import { S3_RAW } from '../data/sinif3Exams.ts';

export type S3Topic = 'oruntu' | 'matris' | 'analoji' | 'kare' | 'farkli' | 'sayma' | 'sayi' | 'uzamsal' | 'sozel' | 'mantik' | 'sifre' | 'butun' | 'katlama' | 'gorsel';

export interface RawQuestion {
  t: string;
  p: string;
  s: string;
  o: string;
  /** Doğru seçeneğin harfi */
  a: string;
  /** Çözüm açıklaması (yoksa doğru şeklin tarifi yazılır) */
  x?: string;
  /** PDF'teki hangi hata düzeltildi */
  fix?: string;
}
export interface RawExam {
  id: string;
  title: string;
  desc: string;
  qs: RawQuestion[];
}

export interface S3Shape {
  s: string;
  c: string;
  n: number;
  r: number;
  mod: '' | '!' | '|' | '-';
}
export type S3Cell =
  | { t: 'sekil'; f: S3Shape }
  | { t: 'yan'; a: S3Shape; b: S3Shape }
  | { t: 'ic'; dis: S3Shape; ic: S3Shape }
  | { t: 'izgara'; rows: string[] }
  | { t: 'delik'; pts: [number, number][] }
  | { t: 'yazi'; v: string }
  /** Hazır çizim (src/lib/ciz.ts); ad: ekran okuyucu ve açıklama için tarifi */
  | { t: 'svg'; svg: string; ad: string; w: number; h: number };

export type S3Stem =
  | { k: 'yok' }
  | { k: 'seq' | 'mat'; cells: (S3Cell | null)[] }
  | { k: 'ana'; a: S3Cell; b: S3Cell; c: S3Cell }
  | { k: 'izgara'; ornek: S3Cell; tablo: S3Cell }
  | { k: 'kart'; ornek: S3Cell; kartlar: S3Cell[] }
  | { k: 'metin'; lines: string[] }
  | { k: 'tablo'; rows: [string, string][] }
  | { k: 'kod'; map: [S3Cell, string][]; ask: S3Cell[] }
  | { k: 'kat'; mode: 'dikey' | 'yatay' | 'iki'; pts: [number, number][] }
  | { k: 'ayna'; axis: 'dikey' | 'yatay'; cell: S3Cell }
  | { k: 'don' | 'tek' | 'bosluk'; cell: S3Cell }
  | { k: 'ciz'; id: string }
  | { k: 'svg'; svg: string; w: number; h: number }
  | { k: 'kup' };

export interface S3Question {
  no: number;
  topic: S3Topic;
  prompt: string;
  stem: S3Stem;
  options: S3Cell[];
  answer: number;
  explain: string;
}
export interface S3Exam {
  id: string;
  title: string;
  desc: string;
  qs: S3Question[];
}

export const S3_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

export const S3_TOPICS: { id: S3Topic; title: string; emoji: string }[] = [
  { id: 'oruntu', title: 'Örüntü', emoji: '🔁' },
  { id: 'matris', title: 'Matris', emoji: '🔳' },
  { id: 'analoji', title: 'Şekil İlişkisi', emoji: '🔗' },
  { id: 'kare', title: 'Kare Dönüşümü', emoji: '🎨' },
  { id: 'farkli', title: 'Farklı Olan', emoji: '🔍' },
  { id: 'sayma', title: 'Sayma', emoji: '👀' },
  { id: 'sayi', title: 'Sayı ve İşlem', emoji: '🔢' },
  { id: 'uzamsal', title: 'Uzamsal Düşünme', emoji: '🧊' },
  { id: 'sozel', title: 'Sözel İlişki', emoji: '💬' },
  { id: 'mantik', title: 'Mantık', emoji: '⚖️' },
  { id: 'sifre', title: 'Şifre ve Kodlama', emoji: '🔐' },
  { id: 'butun', title: 'Parça ve Bütün', emoji: '🧩' },
  { id: 'katlama', title: 'Kâğıt Katlama', emoji: '📄' },
  { id: 'gorsel', title: 'Eşini Bulma', emoji: '👯' },
];

const COLOR_TR: Record<string, string> = { K: 'kırmızı', M: 'mavi', Y: 'yeşil', S: 'sarı', P: 'mor', O: 'turuncu', T: 'turkuaz', B: 'pembe', W: 'içi boş', D: 'koyu yeşil', L: 'açık yeşil', '#': 'siyah' };
const SHAPE_TR: Record<string, string> = { daire: 'daire', kare: 'kare', ucgen: 'üçgen', yildiz: 'yıldız', altigen: 'altıgen', besgen: 'beşgen', yedigen: 'yedigen', baklava: 'eşkenar dörtgen', ok: 'ok' };
const DIR_TR = ['yukarı', 'sağ üste', 'sağa', 'sağ alta', 'aşağı', 'sol alta', 'sola', 'sol üste'];

function parseShape(src: string): S3Shape {
  const m = /^([a-z]+):([A-Z#])(\d*)(?:@(\d+))?([!|-]?)$/.exec(src);
  if (!m || !SHAPE_TR[m[1]] || !COLOR_TR[m[2]]) throw new Error(`Şekil okunamadı: ${src}`);
  return { s: m[1], c: m[2], n: Number(m[3] || 0), r: Number(m[4] || 0), mod: m[5] as S3Shape['mod'] };
}
const parsePts = (src: string) => src.trim().split(/\s+/).map((p) => p.split(',').map(Number) as [number, number]);

export function parseCell(raw: string): S3Cell {
  const src = raw.trim();
  if (src.startsWith("'")) return { t: 'yazi', v: src.slice(1) };
  if (src.startsWith('#')) return { t: 'izgara', rows: src.slice(1).split('/') };
  if (src.startsWith('del ')) return { t: 'delik', pts: parsePts(src.slice(4)) };
  if (src.includes('+')) {
    const [a, b] = src.split('+').map(parseShape);
    return { t: 'yan', a, b };
  }
  if (src.includes('>')) {
    const [dis, ic] = src.split('>').map(parseShape);
    return { t: 'ic', dis, ic };
  }
  return { t: 'sekil', f: parseShape(src) };
}
const parseCells = (src: string) => src.split(' ; ').map(parseCell);

export function parseStem(src: string): S3Stem {
  const at = src.indexOf(' ');
  const k = at < 0 ? src : src.slice(0, at);
  const rest = at < 0 ? '' : src.slice(at + 1);
  switch (k) {
    case 'yok':
    case 'kup':
      return { k };
    case 'seq':
    case 'mat':
      return { k, cells: rest.split(' ; ').map((c) => (c === '?' ? null : parseCell(c))) };
    case 'ana': {
      const [a, b, c] = parseCells(rest);
      return { k, a, b, c };
    }
    case 'izgara': {
      const [ornek, tablo] = parseCells(rest);
      return { k, ornek, tablo };
    }
    case 'kart': {
      const [ornek, ...kartlar] = parseCells(rest);
      return { k, ornek, kartlar };
    }
    case 'metin':
      return { k, lines: rest.split('/') };
    case 'tablo':
      return { k, rows: rest.split(' ; ').map((r) => r.split('=') as [string, string]) };
    case 'kod': {
      const [map, ask] = rest.split(' >> ');
      return {
        k,
        map: map.split(' ; ').map((m) => {
          const [c, v] = m.split('=');
          return [parseCell(c), v] as [S3Cell, string];
        }),
        ask: parseCells(ask),
      };
    }
    case 'kat': {
      const [mode, ...pts] = rest.split(' ');
      return { k, mode: mode as 'dikey' | 'yatay' | 'iki', pts: parsePts(pts.join(' ')) };
    }
    case 'ayna': {
      const [axis, cell] = rest.split(' ');
      return { k, axis: axis as 'dikey' | 'yatay', cell: parseCell(cell) };
    }
    case 'don':
    case 'tek':
    case 'bosluk':
      return { k, cell: parseCell(rest) };
    case 'ciz':
      return { k, id: rest };
  }
  throw new Error(`Soru gövdesi okunamadı: ${src}`);
}

const describeShape = (f: S3Shape): string => {
  const dir = f.s === 'ok' || (f.s === 'ucgen' && f.r) ? (f.r % 45 === 0 ? `${DIR_TR[(f.r / 45) % 8]} bakan ` : '') : '';
  return `${dir}${f.n ? `${f.n} noktalı ` : ''}${COLOR_TR[f.c]} ${SHAPE_TR[f.s]}`;
};
/** Bir kutunun sözle tarifi (açıklama ve ekran okuyucu için) */
export function describeCell(c: S3Cell): string {
  switch (c.t) {
    case 'sekil':
      return describeShape(c.f);
    case 'yan':
      return `${describeShape(c.a)} ve ${describeShape(c.b)}`;
    case 'ic':
      return `${describeShape(c.dis)} içinde ${describeShape(c.ic)}`;
    case 'izgara':
      return c.rows.length === 2 && c.rows.every((r) => /^[A-Z]{2}$/.test(r))
        ? `üstte ${COLOR_TR[c.rows[0][0]]}, ${COLOR_TR[c.rows[0][1]]}; altta ${COLOR_TR[c.rows[1][0]]}, ${COLOR_TR[c.rows[1][1]]}`
        : 'renkli kareler';
    case 'delik':
      return `${c.pts.length} delikli kâğıt`;
    case 'yazi':
      return c.v;
    case 'svg':
      return c.ad;
  }
}

const cap = (s: string) => s.charAt(0).toLocaleUpperCase('tr') + s.slice(1);

let cache: S3Exam[] | null = null;
/** Bütün denemeler (ilk kullanımda ayrıştırılır) */
export function s3Exams(): S3Exam[] {
  cache ??= S3_RAW.map((e) => ({
    id: e.id,
    title: e.title,
    desc: e.desc,
    qs: e.qs.map((q, i) => {
      const options = q.o.split(' ; ').map(parseCell);
      const answer = S3_LETTERS.indexOf(q.a);
      const lead = q.t === 'matris' ? 'Satırlara ve sütunlara ayrı ayrı bak: şekil, renk, yön ve nokta sayısı kurala uymalı. ' : '';
      return {
        no: i + 1,
        topic: q.t as S3Topic,
        prompt: q.p,
        stem: parseStem(q.s),
        options,
        answer,
        explain: q.x ?? `${lead}${cap(describeCell(options[answer]))}.`,
      };
    }),
  }));
  return cache;
}
/** Ana ekranda, soruları ayrıştırmadan gösterilecek özet */
export const S3_LIST = S3_RAW.map(({ id, title, desc, qs }) => ({ id, title, desc, count: qs.length }));
