/**
 * Akıllı Kelime ve Cümle Üretici.
 * Girdi: öğrenilen harfler kümesi. Çıktı: YALNIZCA bu harflerden oluşan kelime ve cümleler.
 * Kaynaklar: (1) doğrulanmış MEB veri seti, (2) dilbilgisi kurallı şablonlar
 * (hitap + nesne + emir fiili; ünlü uyumlu "mı/mi/mu/mü" soru kalıbı).
 * Her üretilen metin son adımda harf filtresinden tekrar geçirilir — kaçak harf imkânsızdır.
 */
import { LETTER_GROUPS, TEMPLATE_VERBS, usesOnly, type WordItem } from '../data/mebCurriculum';
import { pick, questionParticle, shuffle, trLower, trUpper } from './turkish';

const ALL_WORDS: WordItem[] = LETTER_GROUPS.flatMap((g) => g.words);
const ALL_SENTENCES: string[] = LETTER_GROUPS.flatMap((g) => g.sentences);

export function availableWords(allowed: string[], opts: { includeNames?: boolean } = {}): WordItem[] {
  const includeNames = opts.includeNames ?? true;
  return ALL_WORDS.filter((w) => (includeNames || !w.name) && usesOnly(w.text, allowed));
}

/** Seçili harfi içeren kelimeler (hece tablosu örnekleri için) */
export function wordsWithLetter(allowed: string[], letter: string): WordItem[] {
  return availableWords(allowed, { includeNames: false }).filter((w) => trLower(w.text).includes(letter));
}

function capitalize(s: string) {
  const [first, ...rest] = Array.from(s);
  return first ? trUpper(first) + rest.join('') : s;
}

/** Şablonlarla yeni cümleler üretir (yalnızca izinli harflerle) */
export function templateSentences(allowed: string[], max = 30): string[] {
  const names = availableWords(allowed).filter((w) => w.name).map((w) => w.text);
  const objects = availableWords(allowed, { includeNames: false }).filter((w) => w.portable).map((w) => w.text);
  const verbs = TEMPLATE_VERBS.filter((v) => usesOnly(v, allowed));
  const out = new Set<string>();

  for (let tries = 0; tries < max * 6 && out.size < max; tries++) {
    const kind = Math.random();
    let s = '';
    if (kind < 0.55 && names.length && objects.length && verbs.length) {
      // Ali, nane al.
      s = `${pick(names)}, ${pick(objects)} ${pick(verbs)}.`;
    } else if (kind < 0.8 && objects.length >= 2) {
      // Elma mı, armut mu?
      const [a, b] = shuffle(objects);
      s = `${capitalize(a)} ${questionParticle(a)}, ${b} ${questionParticle(b)}?`;
    } else if (names.length >= 2) {
      // Ali ile Ela.
      const [a, b] = shuffle(names);
      s = `${a} ile ${b}.`;
    }
    if (s && usesOnly(s, allowed)) out.add(s);
  }
  return [...out];
}

export interface SentenceItem {
  text: string;
  source: 'meb' | 'uretim';
}

/** Veri seti cümleleri + şablon cümleleri; hepsi izinli harflerle */
export function availableSentences(allowed: string[], withTemplates = true): SentenceItem[] {
  const curated = ALL_SENTENCES.filter((s) => usesOnly(s, allowed)).map((text) => ({ text, source: 'meb' as const }));
  const generated = withTemplates
    ? templateSentences(allowed)
        .filter((t) => !curated.some((c) => c.text === t))
        .map((text) => ({ text, source: 'uretim' as const }))
    : [];
  return [...curated, ...generated];
}

export type PracticeKind = 'kelime' | 'cumle';

/**
 * Okuma/dikte için hedef seçer; mümkün değilse null.
 * Zorlanılan kelimeler (weak) öğrenilen harflerle yazılabiliyorsa %40 olasılıkla önce onlar sorulur
 * (basit aralıklı tekrar).
 */
export function pickTarget(allowed: string[], kind: PracticeKind, avoid?: string, weak: string[] = []): string | null {
  const pool =
    kind === 'kelime'
      ? availableWords(allowed).map((w) => w.text)
      : availableSentences(allowed).map((s) => s.text);
  const isSentence = (t: string) => /\s/.test(t.trim());
  const weakPool = weak.filter((w) => w !== avoid && usesOnly(w, allowed) && isSentence(w) === (kind === 'cumle'));
  if (weakPool.length && Math.random() < 0.4) return pick(weakPool) ?? null;
  const filtered = pool.filter((p) => p !== avoid);
  return pick(filtered.length ? filtered : pool) ?? null;
}

export function emojiFor(word: string): string | undefined {
  const lw = trLower(word);
  return ALL_WORDS.find((w) => trLower(w.text) === lw)?.emoji;
}
