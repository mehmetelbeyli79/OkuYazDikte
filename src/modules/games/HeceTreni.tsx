import { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { syllableColor } from '../../lib/colors';
import { sfx } from '../../lib/sfx';
import { speak, speakSyllable } from '../../lib/speech';
import { pick, shuffle, tokenize } from '../../lib/turkish';
import { availableSentences } from '../../lib/wordEngine';
import { useRegisterPower, useStage } from './GameStageWrapper';
import { GameFrame, syllableDistractors, sylOf, useGameWords, useLater, useQuestionVoice, useWordPicker } from './shared';

/**
 * HECE TRENİ — istasyonda bekleyen lokomotife vagonlar sırayla bağlanır.
 * 1–5. bölümler: vagonlar kelimenin heceleridir. 6–10. bölümler: vagonlar kısa bir cümlenin kelimeleridir.
 * Tren tamamlanınca düdük çalar (Web Audio) ve yola çıkar.
 */

const WAGON_COLORS = ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7', '#ec4899'];

interface Question {
  /** Seslendirilen hedef (kelime ya da cümle) */
  target: string;
  units: string[];
  mode: 'hece' | 'cumle';
  cars: { id: number; s: string; color: string }[];
}

type Phase = 'play' | 'depart';

export function HeceTreni() {
  const { config, q: qIndex, finished, completeQuestion, addMistake, hit, intro } = useStage();
  const voice = useQuestionVoice(intro);
  const { learned, settings } = useApp();
  const words = useGameWords(2);
  const nextWord = useWordPicker(words);
  const later = useLater();
  const [question, setQuestion] = useState<Question | null>(null);
  const [placed, setPlaced] = useState<number[]>([]);
  const [removed, setRemoved] = useState<number[]>([]);
  const [shake, setShake] = useState<number | null>(null);
  const [phase, setPhase] = useState<Phase>('play');
  const qMistakes = useRef(0);
  const carEls = useRef(new Map<number, HTMLButtonElement>());

  // Cümle kipi: 2–4 kelimelik, yalnızca öğrenilen harflerle yazılmış cümleler
  const sentences = useMemo(
    () =>
      availableSentences(learned)
        .map((s) => s.text)
        .filter((t) => {
          const n = tokenize(t).filter((k) => k.isWord).length;
          return n >= 2 && n <= (config.n >= 9 ? 5 : 4);
        }),
    [learned, config.n],
  );
  const sentenceMode = config.n >= 6 && sentences.length >= 3;
  const usedSentences = useRef(new Set<string>());

  useEffect(() => {
    if (finished) return;
    let q: Question;
    if (sentenceMode) {
      let pool = sentences.filter((s) => !usedSentences.current.has(s));
      if (!pool.length) {
        usedSentences.current.clear();
        pool = sentences;
      }
      const text = pick(pool)!;
      usedSentences.current.add(text);
      const units = tokenize(text).filter((k) => k.isWord).map((k) => k.text);
      const extra = shuffle(words.filter((w) => !units.some((u) => u.toLocaleLowerCase('tr-TR') === w.text.toLocaleLowerCase('tr-TR'))))
        .slice(0, 1 + Math.min(1, config.extraDistractors))
        .map((w) => w.text);
      q = { target: text, units, mode: 'cumle', cars: [] };
      q.cars = shuffle([...units, ...extra]).map((s, id) => ({ id, s, color: WAGON_COLORS[id % WAGON_COLORS.length] }));
    } else {
      const w = nextWord();
      const syl = sylOf(w.text);
      const extra = syllableDistractors(learned, syl, 1 + config.extraDistractors, syl[0]);
      q = { target: w.text, units: syl, mode: 'hece', cars: [] };
      q.cars = shuffle([...syl, ...extra]).map((s, id) => ({ id, s, color: WAGON_COLORS[id % WAGON_COLORS.length] }));
    }
    setQuestion(q);
    setPlaced([]);
    setRemoved([]);
    setPhase('play');
    qMistakes.current = 0;
    const t = setTimeout(() => voice(q.target), 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qIndex, finished]);

  const norm = (s: string) => s.toLocaleLowerCase('tr-TR').replace(/[^\p{L}']/gu, '');

  const tap = (car: Question['cars'][number]) => {
    if (!question || phase !== 'play' || placed.includes(car.id) || removed.includes(car.id)) return;
    const expected = question.units[placed.length];
    if (norm(car.s) === norm(expected)) {
      const next = [...placed, car.id];
      setPlaced(next);
      sfx.couple();
      if (question.mode === 'hece') {
        hit(car.s);
        void speakSyllable(car.s, { once: true });
      } else void speak(car.s, { rateFactor: 0.85 });
      if (next.length === question.units.length) {
        later(() => {
          setPhase('depart');
          sfx.whistle();
          void speak(question.target, { rateFactor: 0.8 });
        }, 700);
        later(() => completeQuestion(question.target, qMistakes.current), 3300);
      }
    } else {
      sfx.wrong();
      qMistakes.current += 1;
      addMistake(question.mode === 'hece' ? expected : undefined);
      setShake(car.id);
      later(() => setShake(null), 500);
    }
  };

  useRegisterPower({
    moving: false,
    eliminate: () => {
      if (!question || phase !== 'play') return null;
      const rest = question.units.slice(placed.length).map(norm);
      const wrong = question.cars.filter((c) => !placed.includes(c.id) && !removed.includes(c.id) && !rest.includes(norm(c.s)));
      const target = pick(wrong);
      if (!target) return null;
      return { el: carEls.current.get(target.id) ?? null, apply: () => setRemoved((r) => [...r, target.id]) };
    },
    hint: () => (question && phase === 'play' ? { syl: question.units, focus: placed.length } : null),
  });

  const color = (i: number) => (settings.syllableColors ? syllableColor(i) : '#1e293b');
  const attached = placed.map((id) => question?.cars.find((c) => c.id === id)).filter(Boolean) as Question['cars'];

  return (
    <GameFrame
      color="#b45309"
      word={question?.target}
      onListen={() => question && void speak(question.target, { rateFactor: 0.8 })}
      prompt={
        question && (
          <span className="rounded-full bg-amber-100 px-4 py-2 text-lg font-bold text-amber-800">
            {question.mode === 'hece' ? '🚃 Heceleri sırayla bağla!' : '🚃 Cümlenin kelimelerini sırayla bağla!'}
          </span>
        )
      }
    >
      {question && (
        <>
          <div className="relative h-56 select-none overflow-hidden rounded-3xl bg-gradient-to-b from-sky-300 via-sky-200 to-lime-200 ring-4 ring-amber-300/50 sm:h-64">
            {/* tepeler ve istasyon */}
            <svg viewBox="0 0 400 120" preserveAspectRatio="none" className="absolute inset-x-0 bottom-10 h-28 w-full opacity-70" aria-hidden>
              <path d="M0 120 Q60 40 130 90 T260 70 T400 80 V120 Z" fill="#86efac" />
            </svg>
            <div className="absolute left-3 top-4 flex flex-col items-center text-4xl" aria-hidden>
              🏠
              <span className="rounded bg-white/90 px-2 text-xs font-bold text-slate-600">İSTASYON</span>
            </div>
            <span className="absolute right-8 top-4 animate-float text-4xl" aria-hidden>
              ☁️
            </span>
            {/* ray */}
            <div className="absolute inset-x-0 bottom-6 h-3 bg-amber-900/70" />
            <div className="absolute inset-x-0 bottom-3 h-2 bg-[repeating-linear-gradient(90deg,#78350f_0_10px,transparent_10px_26px)]" />

            {/* tren */}
            <div
              className="absolute bottom-7 left-2 flex items-end"
              style={{
                transform: phase === 'depart' ? 'translateX(-130vw)' : undefined,
                transition: phase === 'depart' ? 'transform 2.4s cubic-bezier(0.55, 0, 0.9, 0.5)' : undefined,
              }}
            >
              <div className="flex items-end">
                <Locomotive puffing={phase === 'depart'} />
                {attached.map((c, i) => (
                  <div key={c.id} className="-ml-1 animate-bounce-in">
                    <Wagon label={c.s} color={c.color} textColor={question.mode === 'hece' ? color(i) : '#1e293b'} small={question.mode === 'cumle'} />
                  </div>
                ))}
              </div>
            </div>
            {phase === 'depart' && (
              <div className="absolute inset-x-0 top-3 mx-auto w-fit animate-bounce-in rounded-full bg-white/95 px-5 py-2 text-2xl font-bold text-amber-700 shadow">
                🚂 {question.target}
              </div>
            )}
          </div>

          {/* bekleyen vagonlar */}
          <div className="flex flex-wrap justify-center gap-3 pt-1">
            {question.cars.map((c) => {
              const used = placed.includes(c.id);
              const gone = removed.includes(c.id);
              return (
                <button
                  key={c.id}
                  ref={(el) => {
                    if (el) carEls.current.set(c.id, el);
                    else carEls.current.delete(c.id);
                  }}
                  onClick={() => tap(c)}
                  disabled={used || gone || phase !== 'play'}
                  className={`transition active:scale-95 disabled:opacity-20 ${shake === c.id ? 'animate-shake' : ''}`}
                  aria-label={`Vagon: ${c.s}`}
                >
                  <Wagon label={gone ? '✖' : c.s} color={gone ? '#94a3b8' : c.color} textColor="#1e293b" small={question.mode === 'cumle'} />
                </button>
              );
            })}
          </div>
        </>
      )}
    </GameFrame>
  );
}

function Wagon({ label, color, textColor, small }: { label: string; color: string; textColor: string; small?: boolean }) {
  return (
    <div className="relative flex flex-col items-center">
      <div
        className={`grid place-items-center rounded-xl border-4 border-black/15 bg-white px-2 font-bold shadow-md ${small ? 'h-14 min-w-20 text-2xl sm:h-16 sm:text-3xl' : 'h-16 min-w-20 text-4xl sm:h-20 sm:min-w-24 sm:text-5xl'}`}
        style={{ boxShadow: `inset 0 -10px 0 ${color}`, borderColor: color }}
      >
        <span style={{ color: textColor }} className="-mt-2">
          {label}
        </span>
      </div>
      <div className="-mt-2 flex w-full justify-around px-2">
        <span className="h-5 w-5 rounded-full border-4 border-slate-700 bg-slate-400" />
        <span className="h-5 w-5 rounded-full border-4 border-slate-700 bg-slate-400" />
      </div>
    </div>
  );
}

function Locomotive({ puffing }: { puffing: boolean }) {
  return (
    <svg viewBox="0 0 110 90" className="h-24 w-28 shrink-0 -scale-x-100 drop-shadow-lg sm:h-28 sm:w-32" aria-hidden>
      {puffing && (
        <g fill="#fff" opacity="0.9">
          <circle cx="78" cy="8" r="7" className="animate-float" />
          <circle cx="90" cy="2" r="5" className="animate-float" style={{ animationDelay: '0.3s' }} />
        </g>
      )}
      <rect x="70" y="14" width="14" height="22" rx="3" fill="#1e293b" />
      <rect x="12" y="10" width="40" height="44" rx="6" fill="#dc2626" />
      <rect x="18" y="18" width="28" height="18" rx="4" fill="#bae6fd" />
      <rect x="10" y="6" width="44" height="8" rx="3" fill="#7f1d1d" />
      <rect x="48" y="32" width="54" height="30" rx="10" fill="#2563eb" />
      <circle cx="100" cy="46" r="6" fill="#fde047" stroke="#1e293b" strokeWidth="2" />
      <path d="M104 62 L110 72 H96 Z" fill="#475569" />
      <rect x="8" y="58" width="96" height="8" rx="3" fill="#334155" />
      {[26, 58, 86].map((x) => (
        <g key={x}>
          <circle cx={x} cy="74" r="12" fill="#1e293b" />
          <circle cx={x} cy="74" r="5" fill="#94a3b8" />
        </g>
      ))}
    </svg>
  );
}
