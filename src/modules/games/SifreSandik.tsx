import { ChevronDown, ChevronUp } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { isVowel } from '../../data/mebCurriculum';
import { sfx } from '../../lib/sfx';
import { speak, speakSequence } from '../../lib/speech';
import { pick, shuffle, trLower } from '../../lib/turkish';
import { useRegisterPower, useStage } from './GameStageWrapper';
import { GameFrame, sylOf, useGameWords, useLater, useQuestionVoice, useWordPicker } from './shared';

/**
 * GİZLİ SANDIK ŞİFRESİ — Tozkoparan / Kırlangıç gizem teması.
 * Kelime seslendirilir; çocuk her harf silindirini çevirip doğru harfi bulur ve "Kilidi Aç"a basar.
 * Silindirlerde yalnızca öğrenilen harfler vardır. Ünsüzler tek başına seslendirilmez:
 * ipucu olarak yalnızca kelime ve heceleri okunur.
 */

interface Wheel {
  letters: string[];
  correct: string;
  at: number;
}

interface Question {
  word: string;
  wheels: Wheel[];
}

type Phase = 'play' | 'open';

export function SifreSandik() {
  const { config, q: qIndex, finished, completeQuestion, addMistake, intro } = useStage();
  const voice = useQuestionVoice(intro);
  const { learned } = useApp();
  // Bölüm ilerledikçe şifre uzar
  const maxLen = config.n <= 3 ? 3 : config.n <= 6 ? 4 : config.n <= 8 ? 5 : 6;
  const all = useGameWords(1);
  const fit = all.filter((w) => w.text.length >= 2 && w.text.length <= maxLen);
  const words = fit.length >= 4 ? fit : all;
  const nextWord = useWordPicker(words);
  const later = useLater();
  const [question, setQuestion] = useState<Question | null>(null);
  const [phase, setPhase] = useState<Phase>('play');
  const [wrongWheels, setWrongWheels] = useState<number[]>([]);
  const qMistakes = useRef(0);
  const wheelEls = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (finished) return;
    const w = nextWord();
    const text = trLower(w.text);
    const pool = learned.filter((l) => l !== 'ğ');
    const wheels = [...text].map((ch): Wheel => {
      // Çeldirici: aynı türden (ünlü/ünsüz) harfler daha iyi çeldiricidir
      const same = shuffle(pool.filter((l) => l !== ch && isVowel(l) === isVowel(ch)));
      const other = shuffle(pool.filter((l) => l !== ch && isVowel(l) !== isVowel(ch)));
      const extra = [...same, ...other].slice(0, 2 + Math.min(2, config.extraDistractors));
      const letters = shuffle([ch, ...extra]);
      // Silindir doğru harfte başlamasın
      const start = letters.findIndex((l) => l !== ch);
      return { letters, correct: ch, at: Math.max(0, start) };
    });
    setQuestion({ word: w.text, wheels });
    setPhase('play');
    setWrongWheels([]);
    qMistakes.current = 0;
    const t = setTimeout(() => voice(w.text), 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qIndex, finished]);

  const turn = (i: number, dir: 1 | -1) => {
    if (!question || phase !== 'play') return;
    sfx.click();
    setWrongWheels((w) => w.filter((x) => x !== i));
    setQuestion({
      ...question,
      wheels: question.wheels.map((wh, k) => (k === i ? { ...wh, at: (wh.at + dir + wh.letters.length) % wh.letters.length } : wh)),
    });
  };

  const tryOpen = () => {
    if (!question || phase !== 'play') return;
    const bad = question.wheels.map((wh, i) => (wh.letters[wh.at] === wh.correct ? -1 : i)).filter((i) => i >= 0);
    if (!bad.length) {
      setPhase('open');
      sfx.unlock();
      void speak(question.word, { rateFactor: 0.8 });
      later(() => completeQuestion(question.word, qMistakes.current), 2600);
    } else {
      sfx.wrong();
      qMistakes.current += 1;
      setWrongWheels(bad);
      // Hatalı harfin bulunduğu hece zayıf halkaya yazılır
      const syl = sylOf(question.word);
      let pos = 0;
      const badSyl = syl.find((s) => {
        const hitIt = bad.some((b) => b >= pos && b < pos + s.length);
        pos += s.length;
        return hitIt;
      });
      addMistake(badSyl);
      void speakSequence(syl, 350, { rateFactor: 0.7 });
    }
  };

  useRegisterPower({
    moving: false,
    eliminate: () => {
      if (!question || phase !== 'play') return null;
      const candidates = question.wheels.map((wh, i) => ({ wh, i })).filter(({ wh }) => wh.letters.length > 1);
      const t = pick(candidates);
      if (!t) return null;
      const removeL = pick(t.wh.letters.filter((l) => l !== t.wh.correct))!;
      return {
        el: wheelEls.current[t.i],
        apply: () =>
          setQuestion((q) => {
            if (!q) return q;
            return {
              ...q,
              wheels: q.wheels.map((wh, k) => {
                if (k !== t.i) return wh;
                const shown = wh.letters[wh.at];
                const letters = wh.letters.filter((l) => l !== removeL);
                const at = shown === removeL ? letters.indexOf(wh.correct) : letters.indexOf(shown);
                return { ...wh, letters, at: Math.max(0, at) };
              }),
            };
          }),
      };
    },
    hint: () => {
      if (!question) return null;
      const syl = sylOf(question.word);
      const firstBad = question.wheels.findIndex((wh) => wh.letters[wh.at] !== wh.correct);
      let pos = 0;
      const focus = Math.max(
        0,
        syl.findIndex((s) => {
          const inIt = firstBad >= pos && firstBad < pos + s.length;
          pos += s.length;
          return inIt;
        }),
      );
      return { syl, focus };
    },
  });

  return (
    <GameFrame
      color="#0f766e"
      word={question?.word}
      onListen={() => question && void speak(question.word, { rateFactor: 0.75 })}
      prompt={<span className="rounded-full bg-teal-100 px-4 py-2 text-lg font-bold text-teal-800">🔐 Dinle, harfleri çevir, kilidi aç!</span>}
    >
      {question && (
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-slate-900 via-teal-950 to-slate-900 p-4 ring-4 ring-amber-500/40 sm:p-6">
          {/* gizem süsleri */}
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgb(45_212_191/0.25),transparent_60%)]" />
          <div className="pointer-events-none absolute left-3 top-3 text-xs font-bold tracking-[0.3em] text-teal-300/70">KIRLANGIÇ · GİZLİ ARŞİV</div>

          <Chest open={phase === 'open'} />

          {/* silindirler */}
          <div className="relative mx-auto mt-3 flex w-fit flex-wrap justify-center gap-2 rounded-3xl bg-gradient-to-b from-amber-700 to-amber-900 p-3 shadow-[inset_0_4px_12px_rgb(0_0_0/0.5)] ring-4 ring-amber-400/60 sm:gap-3">
            {question.wheels.map((wh, i) => {
              const bad = wrongWheels.includes(i);
              const prev = wh.letters[(wh.at - 1 + wh.letters.length) % wh.letters.length];
              const next = wh.letters[(wh.at + 1) % wh.letters.length];
              return (
                <div
                  key={i}
                  ref={(el) => {
                    wheelEls.current[i] = el;
                  }}
                  className={`flex flex-col items-center ${bad ? 'animate-shake' : ''}`}
                  data-wheel={i}
                >
                  <button onClick={() => turn(i, -1)} disabled={phase !== 'play'} className="grid h-10 w-14 place-items-center rounded-t-2xl bg-amber-300 text-amber-900 active:bg-amber-200 sm:w-16" aria-label={`${i + 1}. silindiri yukarı çevir`}>
                    <ChevronUp size={30} />
                  </button>
                  <div
                    className={`relative flex h-28 w-14 flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-slate-300 via-white to-slate-300 sm:h-32 sm:w-16 ${
                      phase === 'open' ? 'ring-4 ring-emerald-400' : bad ? 'ring-4 ring-rose-500' : ''
                    }`}
                    aria-label={`${i + 1}. harf: ${wh.letters[wh.at]}`}
                    aria-live="polite"
                  >
                    <span className="text-xl font-bold text-slate-400/70">{wh.letters.length > 1 ? prev : ''}</span>
                    <span key={wh.at} className="animate-bounce-in text-5xl font-bold text-slate-900 sm:text-6xl" data-letter>
                      {wh.letters[wh.at]}
                    </span>
                    <span className="text-xl font-bold text-slate-400/70">{wh.letters.length > 1 ? next : ''}</span>
                  </div>
                  <button onClick={() => turn(i, 1)} disabled={phase !== 'play'} className="grid h-10 w-14 place-items-center rounded-b-2xl bg-amber-300 text-amber-900 active:bg-amber-200 sm:w-16" aria-label={`${i + 1}. silindiri aşağı çevir`}>
                    <ChevronDown size={30} />
                  </button>
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex justify-center">
            <button
              onClick={tryOpen}
              disabled={phase !== 'play'}
              className="rounded-full bg-gradient-to-r from-teal-400 to-cyan-400 px-8 py-3 text-2xl font-bold text-slate-900 shadow-[0_0_24px_rgb(45_212_191/0.6),0_6px_0_#115e59] transition active:translate-y-1 active:shadow-none disabled:opacity-40"
            >
              🔓 Kilidi Aç
            </button>
          </div>

          {phase === 'open' && (
            <div className="absolute inset-x-0 top-10 mx-auto w-fit animate-bounce-in rounded-full bg-amber-300 px-6 py-2 text-2xl font-bold text-amber-950 shadow-xl">
              ✨ {question.word} ✨
            </div>
          )}
        </div>
      )}
    </GameFrame>
  );
}

function Chest({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 200 110" className="relative mx-auto h-28 sm:h-32" aria-hidden>
      {open && (
        <g>
          <path d="M100 40 L70 0 M100 40 L130 0 M100 40 L100 -4 M100 40 L50 14 M100 40 L150 14" stroke="#fde047" strokeWidth="5" strokeLinecap="round" opacity="0.85" />
          <circle cx="100" cy="44" r="22" fill="#fef08a" opacity="0.8" />
        </g>
      )}
      <rect x="30" y="50" width="140" height="56" rx="8" fill="#92400e" stroke="#451a03" strokeWidth="4" />
      <rect x="30" y="62" width="140" height="10" fill="#d97706" />
      <path d="M50 50 V106 M150 50 V106" stroke="#fbbf24" strokeWidth="6" />
      {open ? (
        <path d="M30 50 L40 18 H160 L170 50 Z" fill="#b45309" stroke="#451a03" strokeWidth="4" />
      ) : (
        <path d="M30 54 C30 22 170 22 170 54 Z" fill="#b45309" stroke="#451a03" strokeWidth="4" />
      )}
      {/* teknolojik kilit */}
      <rect x="84" y="54" width="32" height="34" rx="6" fill={open ? '#34d399' : '#0f766e'} stroke="#99f6e4" strokeWidth="3" />
      <circle cx="100" cy="68" r="5" fill="#99f6e4" />
      <rect x="98" y="70" width="4" height="10" fill="#99f6e4" />
    </svg>
  );
}
