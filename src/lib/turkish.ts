import { isVowel } from '../data/mebCurriculum';

export const trLower = (s: string) => s.toLocaleLowerCase('tr-TR');
export const trUpper = (s: string) => s.toLocaleUpperCase('tr-TR');

/**
 * Türkçe heceleme kuralı: iki ünlü arasındaki ünsüzlerden yalnızca SONUNCUSU
 * sonraki heceye geçer (a-na, an-ne, Türk-çe). Ünlü yan yana ise araya sınır girer (sa-at).
 */
export function syllabify(word: string): string[] {
  const chars = Array.from(word);
  const lower = chars.map((c) => trLower(c));
  const vowelIdx = lower.map((c, i) => (isVowel(c) ? i : -1)).filter((i) => i >= 0);
  if (vowelIdx.length <= 1) return [word];
  const cuts: number[] = [];
  for (let k = 1; k < vowelIdx.length; k++) {
    const prev = vowelIdx[k - 1];
    const cur = vowelIdx[k];
    const consonants = cur - prev - 1;
    cuts.push(consonants > 0 ? cur - 1 : cur);
  }
  const out: string[] = [];
  let start = 0;
  for (const c of cuts) {
    out.push(chars.slice(start, c).join(''));
    start = c;
  }
  out.push(chars.slice(start).join(''));
  return out;
}

export interface Token {
  /** Kelime ise heceleri, noktalama ise tek parça */
  text: string;
  isWord: boolean;
  syllables: string[];
}

/** Cümleyi kelime ve noktalama parçalarına ayırır; kelimeleri heceler. */
export function tokenize(sentence: string): Token[] {
  const parts = sentence.match(/[\p{L}']+|[^\p{L}']+/gu) ?? [];
  return parts.map((p) => {
    const isWord = /\p{L}/u.test(p);
    // Kesme işaretli kelimeler (Ali'ye) parça parça hecelenir; ek ilk hecesinin önüne ' alır.
    const syllables = isWord
      ? p.split("'").flatMap((piece, i) => {
          const s = piece ? syllabify(piece) : [];
          if (i > 0 && s.length) s[0] = "'" + s[0];
          return s;
        })
      : [p];
    return { text: p, isWord, syllables };
  });
}

// ---------- Sayıların okunuşu (konuşma tanıma "on" → "10" verebilir) ----------
const ONES = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'];
const TENS = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];

export function numberToTurkish(n: number): string {
  if (!Number.isFinite(n) || n < 0 || n > 9999) return String(n);
  if (n === 0) return 'sıfır';
  const parts: string[] = [];
  const th = Math.floor(n / 1000);
  const h = Math.floor((n % 1000) / 100);
  const t = Math.floor((n % 100) / 10);
  const o = n % 10;
  if (th) parts.push(th === 1 ? 'bin' : `${ONES[th]} bin`);
  if (h) parts.push(h === 1 ? 'yüz' : `${ONES[h]} yüz`);
  if (t) parts.push(TENS[t]);
  if (o) parts.push(ONES[o]);
  return parts.join(' ');
}

/** Karşılaştırma için normalize eder: küçük harf, noktalama yok, rakamlar yazıyla, tek boşluk. */
export function normalizeText(s: string): string {
  return trLower(s)
    .replace(/\d+/g, (d) => ` ${numberToTurkish(parseInt(d, 10))} `)
    .replace(/[’'`]/g, '')
    .replace(/[^\p{L}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Çocuk telaffuzu için "fonetik katlama": Türkçeye özgü noktalı/çengelli harfler
 * ve ğ gibi tanıyıcıların sık karıştırdığı sesler sadeleştirilir; çift harfler teke indirilir.
 */
export function phoneticFold(s: string): string {
  return normalizeText(s)
    .replace(/ğ/g, '')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ç/g, 'c')
    .replace(/(.)\1+/g, '$1');
}

export function levenshtein(a: string, b: string): number {
  const A = Array.from(a);
  const B = Array.from(b);
  if (!A.length) return B.length;
  if (!B.length) return A.length;
  let prev = Array.from({ length: B.length + 1 }, (_, i) => i);
  for (let i = 1; i <= A.length; i++) {
    const cur = [i];
    for (let j = 1; j <= B.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (A[i - 1] === B[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[B.length];
}

/** 0..1 arası benzerlik */
export function similarity(a: string, b: string): number {
  const max = Math.max(Array.from(a).length, Array.from(b).length);
  return max === 0 ? 1 : 1 - levenshtein(a, b) / max;
}

export interface ReadingResult {
  score: number; // 0..1
  passed: boolean;
  heard: string;
  /** Hedefteki her kelime için okundu mu? */
  wordHits: boolean[];
}

/**
 * Çocuk sesi toleranslı okuma değerlendirmesi.
 * - Tüm tanıma alternatifleri denenir, en iyisi seçilir.
 * - Hem normalize hem fonetik katlanmış biçimler karşılaştırılır.
 * - Kısa (tek heceli) hedeflerde eşik düşürülür ve "içinde geçiyor" kabulü yapılır
 *   (ör. "el" hedefine "elle" ya da "el el" duyulması).
 * - Cümlelerde kelime kelime hizalama yapılır.
 */
export function evaluateReading(target: string, alternatives: string[]): ReadingResult {
  const tWords = normalizeText(target).split(' ').filter(Boolean);
  const tFold = phoneticFold(target);
  const isShort = tWords.length === 1 && syllabify(tWords[0]).length <= 1;
  const threshold = isShort ? 0.5 : tWords.length === 1 ? 0.67 : 0.7;

  let best: ReadingResult = { score: 0, passed: false, heard: alternatives[0] ?? '', wordHits: tWords.map(() => false) };

  for (const alt of alternatives) {
    const heardNorm = normalizeText(alt);
    const hWords = heardNorm.split(' ').filter(Boolean);
    const hFoldWords = hWords.map(phoneticFold);

    // kelime kelime: her hedef kelime için duyulanlardan en benzeri
    const wordHits = tWords.map((tw) => {
      const twf = phoneticFold(tw);
      const wordThreshold = syllabify(tw).length <= 1 ? 0.5 : 0.67;
      // kısa kelimede "el" → "elle" kabul, ama "al" → "kemal" kabul edilmez
      return hFoldWords.some((hw) => similarity(twf, hw) >= wordThreshold || (twf.length <= 3 && hw.startsWith(twf)));
    });
    const wordScore = wordHits.filter(Boolean).length / Math.max(1, tWords.length);

    const whole = Math.max(similarity(normalizeText(target), heardNorm), similarity(tFold, phoneticFold(alt)));
    let score = Math.max(whole, wordScore * 0.98);
    if (isShort && hFoldWords.some((hw) => hw.startsWith(tFold) || (hw.length > 0 && tFold.includes(hw)))) score = Math.max(score, 0.85);

    if (score > best.score) best = { score, passed: score >= threshold, heard: alt, wordHits };
  }
  return best;
}

/** Soru eki ünlü uyumu: elma → mı, kalem → mi, okul → mu, üzüm → mü */
export function questionParticle(word: string): string {
  const vowels = Array.from(trLower(word)).filter(isVowel);
  const last = vowels[vowels.length - 1] ?? 'e';
  if ('aı'.includes(last)) return 'mı';
  if ('ei'.includes(last)) return 'mi';
  if ('ou'.includes(last)) return 'mu';
  return 'mü';
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function pick<T>(arr: T[]): T | undefined {
  return arr[Math.floor(Math.random() * arr.length)];
}
