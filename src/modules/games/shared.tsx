/**
 * Oyun Merkezi ortak altyapısı.
 *
 * MÜFREDAT KİLİDİ: Oyunlardaki her kelime, hece ve harf yalnızca çocuğun seçili MEB harf
 * gruplarından gelir (availableWords + usesOnly). Çeldirici heceler de öğrenilen harflerle üretilir.
 * Ünsüzler hiçbir oyunda tek başına seslendirilmez: oyun birimleri hece veya kelimedir.
 *
 * ÖDÜL: Bir tur = 5 soru. Tur bitince en fazla 1 hata → +15 ⭐, daha fazla hata → +10 ⭐ ve
 * "Oyun Ustası" rozetinin sayacı (counters.games) bir artar.
 */
import { ArrowLeft, RotateCcw, Volume2 } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useApp } from '../../context/AppContext';
import { isVowel, usesOnly, type WordItem } from '../../data/mebCurriculum';
import { confettiBurst } from '../../lib/celebrate';
import { sfx } from '../../lib/sfx';
import { speak } from '../../lib/speech';
import { pick, shuffle, syllabify, trLower } from '../../lib/turkish';
import { availableWords } from '../../lib/wordEngine';

export const QUESTIONS_PER_ROUND = 5;
export const STARS_GREAT = 15;
export const STARS_GOOD = 10;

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

/** Tur içinde tekrar etmeyen kelime seçici; zorlanılan kelimelere öncelik verir */
export function useWordPicker(words: WordItem[]) {
  const { weak } = useApp();
  const used = useRef(new Set<string>());
  return useCallback(() => {
    let pool = words.filter((w) => !used.current.has(w.text));
    if (!pool.length) {
      used.current.clear();
      pool = words;
    }
    const weakHere = pool.filter((w) => weak.includes(w.text));
    const w = (weakHere.length && Math.random() < 0.4 ? pick(weakHere) : pick(pool))!;
    used.current.add(w.text);
    return w;
  }, [words, weak]);
}

export interface RoundState {
  /** 0 tabanlı soru sırası */
  q: number;
  mistakes: number;
  finished: boolean;
  earned: number;
  /** Bir soru bitti (doğru cevaplandı) */
  completeQuestion: (word: string, mistakesInQuestion: number) => void;
  addMistake: () => void;
  restart: () => void;
}

/** 5 soruluk tur: bitince yıldız + oyun sayacı */
export function useRound(): RoundState {
  const { award, recordPractice } = useApp();
  const [q, setQ] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [finished, setFinished] = useState(false);
  const [earned, setEarned] = useState(0);
  const mistakesRef = useRef(0);
  const qRef = useRef(0);
  const doneRef = useRef(false);

  // Yan etkiler (yıldız, ses) state güncelleyicisinin DIŞINDA: StrictMode'da çift ödül olmasın
  const completeQuestion = useCallback(
    (word: string, mistakesInQuestion: number) => {
      if (doneRef.current) return;
      recordPractice(word, mistakesInQuestion === 0);
      const next = qRef.current + 1;
      if (next >= QUESTIONS_PER_ROUND) {
        doneRef.current = true;
        const stars = mistakesRef.current <= 1 ? STARS_GREAT : STARS_GOOD;
        setEarned(stars);
        setFinished(true);
        award(stars, 'games');
        sfx.win();
        confettiBurst();
        return;
      }
      qRef.current = next;
      setQ(next);
    },
    [award, recordPractice],
  );

  const addMistake = useCallback(() => {
    mistakesRef.current += 1;
    setMistakes(mistakesRef.current);
  }, []);

  const restart = useCallback(() => {
    mistakesRef.current = 0;
    qRef.current = 0;
    doneRef.current = false;
    setMistakes(0);
    setQ(0);
    setFinished(false);
    setEarned(0);
  }, []);

  return { q, mistakes, finished, earned, completeQuestion, addMistake, restart };
}

interface FrameProps {
  title: string;
  emoji: string;
  color: string;
  round: RoundState;
  /** Büyük "Tekrar Dinle" düğmesi */
  onListen: () => void;
  /** Hedefin yazılı/ipuçlu gösterimi (eksik heceli kelime vb.) */
  prompt?: ReactNode;
  onExit: () => void;
  /** Sorulan kelime (yalnızca otomatik testler için data-word özniteliği) */
  word?: string;
  children: ReactNode;
}

/** Ortak oyun çerçevesi: başlık, ilerleme noktaları, Tekrar Dinle, tur sonu ekranı */
export function GameFrame({ title, emoji, color, round, onListen, prompt, onExit, word, children }: FrameProps) {
  const { q, finished, earned, mistakes, restart } = round;
  useEffect(() => {
    if (finished) {
      const t = setTimeout(() => void speak(`Tur bitti! ${earned} yıldız kazandın. ${earned === STARS_GREAT ? 'Neredeyse hatasız, harikasın!' : 'Çok güzel çalıştın!'}`, { pitch: 1.15 }), 600);
      return () => clearTimeout(t);
    }
  }, [finished, earned]);

  return (
    <section className="card space-y-3 !p-3 sm:!p-5" data-word={word}>
      <div className="flex flex-wrap items-center gap-2">
        <button onClick={onExit} className="btn-secondary !px-3 !py-2 !text-base" aria-label="Oyunlara dön">
          <ArrowLeft size={20} /> Oyunlar
        </button>
        <h2 className="flex items-center gap-2 text-2xl font-bold" style={{ color }}>
          <span aria-hidden>{emoji}</span> {title}
        </h2>
        <ol className="ml-auto flex gap-1.5" aria-label={`Soru ${Math.min(q + 1, QUESTIONS_PER_ROUND)} / ${QUESTIONS_PER_ROUND}`}>
          {Array.from({ length: QUESTIONS_PER_ROUND }, (_, i) => (
            <li
              key={i}
              className={`h-4 w-4 rounded-full transition ${i < q || finished ? 'bg-amber-400' : i === q ? 'scale-125 ring-4' : 'bg-slate-200'}`}
              style={i === q && !finished ? { background: color, ['--tw-ring-color' as string]: color + '44' } : undefined}
            />
          ))}
        </ol>
      </div>

      {!finished && (
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={onListen}
            className="flex items-center gap-2 rounded-full px-6 py-3 text-2xl font-bold text-white shadow-[0_6px_0_rgb(0_0_0/0.25)] transition active:translate-y-1 active:shadow-none"
            style={{ background: color }}
            aria-label="Tekrar dinle"
          >
            <Volume2 size={34} /> Tekrar Dinle
          </button>
          {prompt}
        </div>
      )}

      {finished ? (
        <div className="flex flex-col items-center gap-3 py-8 text-center">
          <p className="text-6xl">🏆</p>
          <p className="text-3xl font-bold text-slate-800">Tur tamamlandı!</p>
          <p className="flex items-center gap-2 rounded-full bg-amber-100 px-5 py-2 text-3xl font-bold text-amber-700">⭐ +{earned}</p>
          <p className="text-slate-500">{mistakes === 0 ? 'Hiç hata yapmadın!' : `${mistakes} kez yeniden denedin.`}</p>
          <div className="flex flex-wrap justify-center gap-3">
            <button onClick={onExit} className="btn-secondary">
              <ArrowLeft /> Başka oyun
            </button>
            <button onClick={restart} className="btn-primary">
              <RotateCcw /> Yeni tur
            </button>
          </div>
        </div>
      ) : (
        children
      )}
    </section>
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
