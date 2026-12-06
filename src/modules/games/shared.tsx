/**
 * Oyun Merkezi ortak altyapısı (bölüm motoru: GameStageWrapper).
 *
 * MÜFREDAT KİLİDİ: Oyunlardaki her kelime, hece ve harf yalnızca çocuğun seçili MEB harf
 * gruplarından gelir (availableWords + usesOnly). Çeldirici heceler de öğrenilen harflerle üretilir.
 * Ünsüzler hiçbir oyunda tek başına seslendirilmez: oyun birimleri hece veya kelimedir.
 *
 * ÖDÜL: bölüm sonunda GameStageWrapper verir (puan + bölüm yıldızı + bonus).
 */
import { Volume2 } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, type ReactNode } from 'react';
import { useApp } from '../../context/AppContext';
import { isVowel, usesOnly, type WordItem } from '../../data/mebCurriculum';
import { speak } from '../../lib/speech';
import { pick, shuffle, syllabify, trLower } from '../../lib/turkish';
import { availableWords } from '../../lib/wordEngine';
import { useStage } from './GameStageWrapper';

export const sylOf = (w: string) => syllabify(trLower(w)).map((s) => s.replace("'", ''));

/** Oyunlarda kullanılabilecek kelimeler (özel isimler hariç), yalnızca öğrenilen harflerle */
export function useGameWords(minSyllables = 1): WordItem[] {
  const { learned } = useApp();
  return useMemo(
    () => availableWords(learned, { includeNames: false }).filter((w) => !/\s/.test(w.text) && sylOf(w.text).length >= minSyllables),
    [learned, minSyllables],
  );
}

/**
 * Çeldirici heceler: önce veri setindeki kelimelerin heceleri, sonra öğrenilen harflerden
 * üretilen açık (ünsüz+ünlü) ve kapalı (ünlü+ünsüz) heceler. Hepsi öğrenilen harflerle sınırlıdır.
 */
export function syllableDistractors(learned: string[], exclude: string[], count: number, preferSimilarTo?: string): string[] {
  const fromWords = availableWords(learned, { includeNames: false }).flatMap((w) => sylOf(w.text));
  const vowels = learned.filter(isVowel);
  const consonants = learned.filter((l) => !isVowel(l) && l !== 'ğ');
  const generated = consonants.flatMap((c) => vowels.flatMap((v) => [c + v, v + c]));
  const ex = new Set(exclude.map(trLower));
  const pool = [...new Set([...fromWords, ...generated])].filter((s) => !ex.has(s) && usesOnly(s, learned));
  let ordered = shuffle(pool);
  if (preferSimilarTo) {
    // Aynı uzunlukta ve aynı ünlüyü/ünsüzü paylaşan heceler daha iyi çeldiricidir
    const score = (s: string) => Number(s.length === preferSimilarTo.length) * 2 + [...s].filter((c) => preferSimilarTo.includes(c)).length;
    ordered = ordered.sort((a, b) => score(b) - score(a));
    // biraz rastgelelik: en iyi 8 aday arasından seç
    ordered = [...shuffle(ordered.slice(0, 8)), ...ordered.slice(8)];
  }
  return ordered.slice(0, count);
}

/**
 * Bölüm içinde tekrar etmeyen kelime seçici. AKILLI TEKRAR: zorlanılan kelimeler ve zayıf
 * heceleri içeren kelimeler %40 daha sık gelir. İleri bölümlerde (preferLong) uzun kelimeler öne çıkar.
 */
export function useWordPicker(words: WordItem[]) {
  const { weak, weakSyllables } = useApp();
  const { config } = useStage();
  const used = useRef(new Set<string>());
  return useCallback(() => {
    let pool = words.filter((w) => !used.current.has(w.text));
    if (!pool.length) {
      used.current.clear();
      pool = words;
    }
    if (config.preferLong) {
      const long = pool.filter((w) => sylOf(w.text).length >= 3);
      if (long.length && Math.random() < 0.7) pool = long;
    }
    const weakSyl = new Set(weakSyllables);
    const weakHere = pool.filter((w) => weak.includes(w.text) || sylOf(w.text).some((s) => weakSyl.has(s)));
    const w = (weakHere.length && Math.random() < 0.4 ? pick(weakHere) : pick(pool))!;
    used.current.add(w.text);
    return w;
  }, [words, weak, weakSyllables, config.preferLong]);
}

interface FrameProps {
  /** Büyük "Tekrar Dinle" düğmesi */
  onListen: () => void;
  /** Hedefin yazılı/ipuçlu gösterimi (eksik heceli kelime vb.) */
  prompt?: ReactNode;
  /** Sorulan kelime (yalnızca otomatik testler için data-word özniteliği) */
  word?: string;
  color: string;
  children: ReactNode;
}

/** Oyun alanı çerçevesi: Tekrar Dinle + ipucu + oyun. Başlık/can/combo GameStageWrapper'da. */
export function GameFrame({ onListen, prompt, word, color, children }: FrameProps) {
  const { finished } = useStage();
  return (
    <div className="space-y-3" data-word={word}>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          onClick={onListen}
          disabled={finished}
          className="flex items-center gap-2 rounded-full px-6 py-3 text-2xl font-bold text-white shadow-[0_6px_0_rgb(0_0_0/0.25)] transition active:translate-y-1 active:shadow-none"
          style={{ background: color }}
          aria-label="Tekrar dinle"
        >
          <Volume2 size={34} /> Tekrar Dinle
        </button>
        {prompt}
      </div>
      {children}
    </div>
  );
}

/** Eksik/dolu heceleri renkli kutularla gösterir: "e [ _ ] a" */
export function SyllableSlots({ syl, filled, blank, colors }: { syl: string[]; filled: boolean[]; blank?: number; colors: (i: number) => string }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2" aria-label="Kelime">
      {syl.map((s, i) => {
        const show = filled[i];
        return (
          <span
            key={i}
            className={`grid h-16 min-w-16 place-items-center rounded-2xl px-3 text-4xl font-bold transition sm:h-20 sm:min-w-20 sm:text-5xl ${
              show ? 'bg-white shadow' : blank === i ? 'animate-pulse border-4 border-dashed border-amber-400 bg-amber-50' : 'border-4 border-dashed border-slate-300 bg-white/60'
            }`}
            style={{ color: colors(i) }}
          >
            {show ? s : blank === i ? '?' : ''}
          </span>
        );
      })}
    </div>
  );
}

/** Bileşen kapanınca (oyundan çıkınca) bekleyen zamanlayıcıları iptal eden setTimeout */
export function useLater() {
  const ids = useRef<number[]>([]);
  useEffect(() => () => ids.current.forEach(clearTimeout), []);
  return useCallback((fn: () => void, ms: number) => {
    ids.current.push(window.setTimeout(fn, ms));
  }, []);
}

/**
 * Soru kelimesini seslendirir. İlk soruda önce oyunun kısa yönergesi okunur, ardından kelime
 * (iki konuşma birbirini kesmesin diye zincirlenir).
 */
export function useQuestionVoice(intro?: string) {
  const introDone = useRef(!intro);
  return useCallback(
    (word: string) => {
      if (!introDone.current && intro) {
        introDone.current = true;
        void speak(intro).then(() => speak(word, { rateFactor: 0.8 }));
      } else {
        void speak(word, { rateFactor: 0.8 });
      }
    },
    [intro],
  );
}
