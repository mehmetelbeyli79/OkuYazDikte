import { useEffect, useRef, useState } from 'react';
import type { WordItem } from '../../data/mebCurriculum';
import { sfx } from '../../lib/sfx';
import { speak } from '../../lib/speech';
import { pick, shuffle } from '../../lib/turkish';
import { useRegisterPower, useStage } from './GameStageWrapper';
import { GameFrame, sylOf, useGameWords, useLater, useQuestionVoice, useWordPicker } from './shared';

/**
 * KELİME AVI — hızlı görsel tanıma. Hedef kelime üstte yazılır ve seslendirilir;
 * 6 hedef tahtasında kelimeler belirir. Süre dolmadan doğru kelimeye dokunulur.
 * Süre dolarsa 1 kalp gider, tahtalar yeniden dizilir ve süre baştan başlar.
 * Zaman Bükümü süreyi yavaşlatır (hareketli oyun).
 */

const SLOTS = 6;
const BASE_MS = 10000;

interface Question {
  answer: string;
  cards: { id: number; text: string }[];
}

export function KelimeAvi() {
  const { config, q: qIndex, finished, completeQuestion, addMistake, hit, timeScaleRef, intro } = useStage();
  const voice = useQuestionVoice(intro);
  const words = useGameWords(1);
  const nextWord = useWordPicker(words);
  const later = useLater();
  const [question, setQuestion] = useState<Question | null>(null);
  const [wrong, setWrong] = useState<number[]>([]);
  const [found, setFound] = useState<number | null>(null);
  const [left, setLeft] = useState(1);
  const [round, setRound] = useState(0);
  const qMistakes = useRef(0);
  const cardEls = useRef(new Map<number, HTMLButtonElement>());
  const busy = useRef(false);
  const limit = BASE_MS / config.speed;

  const build = (answer: WordItem): Question => {
    // Benzer kelimeler: aynı harfle başlayan ve benzer uzunlukta olanlar önce
    const others = shuffle(words.filter((w) => w.text !== answer.text))
      .sort(
        (a, b) =>
          Number(b.text[0] === answer.text[0]) - Number(a.text[0] === answer.text[0]) ||
          Math.abs(a.text.length - answer.text.length) - Math.abs(b.text.length - answer.text.length),
      )
      .slice(0, SLOTS - 1);
    return { answer: answer.text, cards: shuffle([answer, ...others]).map((w, id) => ({ id, text: w.text })) };
  };

  useEffect(() => {
    if (finished) return;
    const w = nextWord();
    setQuestion(build(w));
    setWrong([]);
    setFound(null);
    setLeft(1);
    setRound((r) => r + 1);
    qMistakes.current = 0;
    busy.current = false;
    const t = setTimeout(() => voice(w.text), 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qIndex, finished]);

  // Süre çubuğu (Zaman Bükümü ile yavaşlar)
  const timeUp = useRef<() => void>(() => {});
  timeUp.current = () => {
    if (!question || busy.current) return;
    busy.current = true;
    qMistakes.current += 1;
    addMistake();
    sfx.wrong();
    void speak(`Süre doldu! ${question.answer}`, { rateFactor: 0.85 });
    later(() => {
      setQuestion((q) => (q ? { ...q, cards: shuffle(q.cards) } : q));
      setWrong([]);
      setLeft(1);
      setRound((r) => r + 1);
      busy.current = false;
    }, 1800);
  };
  useEffect(() => {
    if (!question || finished || found !== null) return;
    let raf = 0;
    let last = performance.now();
    let remain = 1;
    let lastTick = 4;
    const tick = (now: number) => {
      const dt = Math.min(64, now - last);
      last = now;
      if (!busy.current) {
        remain -= (dt * timeScaleRef.current) / limit;
        setLeft(Math.max(0, remain));
        const secs = Math.ceil((remain * limit) / 1000);
        if (secs <= 3 && secs < lastTick) {
          lastTick = secs;
          sfx.tick();
        }
        if (remain <= 0) {
          timeUp.current();
          return;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [question, round, finished, found, limit, timeScaleRef]);

  const tap = (c: Question['cards'][number]) => {
    if (!question || busy.current || found !== null || wrong.includes(c.id)) return;
    if (c.text === question.answer) {
      busy.current = true;
      setFound(c.id);
      sfx.pop();
      sylOf(c.text).forEach(hit);
      void speak(c.text, { rateFactor: 0.8 });
      later(() => completeQuestion(question.answer, qMistakes.current), 1400);
    } else {
      sfx.wrong();
      qMistakes.current += 1;
      addMistake();
      setWrong((w) => [...w, c.id]);
      void speak(c.text, { rateFactor: 0.85 });
    }
  };

  useRegisterPower({
    moving: true,
    eliminate: () => {
      if (!question || found !== null) return null;
      const t = pick(question.cards.filter((c) => c.text !== question.answer && !wrong.includes(c.id)));
      if (!t) return null;
      return { el: cardEls.current.get(t.id) ?? null, apply: () => setWrong((w) => [...w, t.id]) };
    },
    hint: () => (question ? { syl: sylOf(question.answer), focus: 0 } : null),
  });

  const danger = left < 0.3;

  return (
    <GameFrame
      color="#c2410c"
      word={question?.answer}
      onListen={() => question && void speak(question.answer, { rateFactor: 0.8 })}
      prompt={
        question && (
          <span className="rounded-2xl border-4 border-dashed border-orange-400 bg-orange-50 px-5 py-1 text-4xl font-bold text-orange-900 sm:text-5xl" aria-label={`Hedef kelime: ${question.answer}`}>
            🎯 {question.answer}
          </span>
        )
      }
    >
      {question && (
        <>
          <div className="h-5 overflow-hidden rounded-full bg-slate-200" role="progressbar" aria-label="Kalan süre" aria-valuenow={Math.round(left * 100)}>
            <div className={`h-full rounded-full transition-colors ${danger ? 'animate-pulse bg-rose-500' : 'bg-gradient-to-r from-emerald-400 to-lime-400'}`} style={{ width: `${left * 100}%` }} />
          </div>
          <div className="grid grid-cols-2 gap-3 rounded-3xl bg-gradient-to-br from-lime-100 via-emerald-100 to-teal-100 p-3 ring-4 ring-emerald-200 sm:grid-cols-3 sm:gap-4 sm:p-4">
            {question.cards.map((c, i) => {
              const isWrong = wrong.includes(c.id);
              const isFound = found === c.id;
              return (
                <button
                  key={`${round}-${c.id}`}
                  ref={(el) => {
                    if (el) cardEls.current.set(c.id, el);
                    else cardEls.current.delete(c.id);
                  }}
                  onClick={() => tap(c)}
                  disabled={isWrong}
                  style={{ animationDelay: `${i * 90}ms` }}
                  className={`relative grid h-24 animate-bounce-in place-items-center rounded-full border-8 text-3xl font-bold shadow-lg transition active:scale-95 sm:h-28 sm:text-4xl ${
                    isFound
                      ? 'scale-110 border-emerald-500 bg-emerald-100 text-emerald-800'
                      : isWrong
                        ? 'border-slate-300 bg-slate-100 text-slate-300'
                        : 'border-rose-500 bg-[radial-gradient(circle,#fff_0_45%,#fecaca_45%_60%,#fff_60%)] text-slate-800'
                  }`}
                  aria-label={`Hedef: ${c.text}`}
                >
                  {c.text}
                  {isFound && <span className="absolute -right-1 -top-2 text-3xl">🎯</span>}
                </button>
              );
            })}
          </div>
        </>
      )}
    </GameFrame>
  );
}
