import { useEffect, useRef, useState } from 'react';
import type { WordItem } from '../../data/mebCurriculum';
import { sfx } from '../../lib/sfx';
import { speak } from '../../lib/speech';
import { shuffle } from '../../lib/turkish';
import { GameFrame, useGameWords, useLater, useQuestionVoice, useRound, useWordPicker } from './shared';

/**
 * KIRLANGIÇ DRONE TESLİMATI — akıllı drone üzerinde kelime paketi taşır.
 * İki kip dönüşümlü oynanır:
 *  - "Oku": pakette kelime YAZILI, pistlerde resimler → çocuk kelimeyi okuyup resmi seçer.
 *  - "Dinle": pakette 🔊, pistlerde yazılı kelimeler → çocuk duyduğu kelimenin pistini seçer.
 * Her soruda kelime ayrıca seslendirilir ve "Tekrar Dinle" ile tekrar dinlenebilir.
 */

type Mode = 'oku' | 'dinle';
type Phase = 'hover' | 'fly' | 'land' | 'bounce';

interface Question {
  answer: WordItem;
  pads: WordItem[];
  mode: Mode;
}

const PAD_X = [18, 50, 82];

export function DroneTeslimat({ onExit, intro }: { onExit: () => void; intro?: string }) {
  const voice = useQuestionVoice(intro);
  const words = useGameWords(1);
  const nextWord = useWordPicker(words);
  const round = useRound();
  const later = useLater();
  const [question, setQuestion] = useState<Question | null>(null);
  const [phase, setPhase] = useState<Phase>('hover');
  const [target, setTarget] = useState<number | null>(null);
  const [wrongPads, setWrongPads] = useState<number[]>([]);
  const qMistakes = useRef(0);

  // Resimli kelimeler (her biri farklı resim) yeterliyse "oku" kipi açılır
  const pictured = words.filter((w) => w.emoji);
  const canPicture = new Set(pictured.map((w) => w.emoji)).size >= 3;

  useEffect(() => {
    if (round.finished) return;
    let mode: Mode = canPicture && round.q % 2 === 0 ? 'oku' : 'dinle';
    let answer = nextWord();
    if (mode === 'oku' && !answer.emoji) {
      // resimli bir kelime seç; yoksa dinle kipine geç
      const alt = shuffle(pictured).find((w) => w.text !== answer.text);
      if (alt) answer = alt;
      else mode = 'dinle';
    }
    let others: WordItem[];
    if (mode === 'oku') {
      const seen = new Set([answer.emoji]);
      others = shuffle(pictured).filter((w) => !seen.has(w.emoji) && seen.add(w.emoji)).slice(0, 2);
    } else {
      // benzer kelimeler daha iyi çeldiricidir: aynı harfle başlayan / benzer uzunluk
      others = shuffle(words.filter((w) => w.text !== answer.text))
        .sort(
          (a, b) =>
            Number(b.text[0] === answer.text[0]) - Number(a.text[0] === answer.text[0]) ||
            Math.abs(a.text.length - answer.text.length) - Math.abs(b.text.length - answer.text.length),
        )
        .slice(0, 2);
    }
    setQuestion({ answer, pads: shuffle([answer, ...others]), mode });
    setPhase('hover');
    setTarget(null);
    setWrongPads([]);
    qMistakes.current = 0;
    const t = setTimeout(() => voice(answer.text), 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round.q, round.finished]);

  const choose = (i: number) => {
    if (!question || phase !== 'hover' || wrongPads.includes(i)) return;
    const pad = question.pads[i];
    setTarget(i);
    setPhase('fly');
    if (pad.text === question.answer.text) {
      later(() => {
        setPhase('land');
        sfx.land();
      }, 900);
      later(() => {
        sfx.correct();
        void speak(`Teslimat tamam! ${question.answer.text}.`, { rateFactor: 0.85 });
      }, 1500);
      later(() => round.completeQuestion(question.answer.text, qMistakes.current), 2800);
    } else {
      qMistakes.current += 1;
      round.addMistake();
      later(() => {
        setPhase('bounce');
        sfx.wrong();
        void speak(`Bu ${pad.text}. Pakette ${question.answer.text} var.`, { rateFactor: 0.85 });
        setWrongPads((w) => [...w, i]);
      }, 900);
      later(() => {
        setPhase('hover');
        setTarget(null);
      }, 1800);
    }
  };

  const droneX = target === null || phase === 'hover' ? 50 : PAD_X[target];
  const droneY = phase === 'land' ? 58 : phase === 'bounce' ? 16 : phase === 'fly' ? 30 : 8;

  return (
    <GameFrame
      title="Kırlangıç Drone Teslimatı"
      emoji="🛸"
      color="#0284c7"
      round={round}
      onExit={onExit}
      word={question?.answer.text}
      onListen={() => question && void speak(question.answer.text, { rateFactor: 0.8 })}
      prompt={
        question && (
          <span className="rounded-full bg-sky-100 px-4 py-2 text-lg font-bold text-sky-800">
            {question.mode === 'oku' ? '📦 Paketteki kelimeyi oku, resmine indir!' : '👂 Dinle, kelimenin pistine indir!'}
          </span>
        )
      }
    >
      {question && (
        <div className="relative h-[60vh] max-h-[580px] min-h-[420px] select-none overflow-hidden rounded-3xl bg-gradient-to-b from-sky-200 via-sky-100 to-lime-100 ring-4 ring-sky-300/50">
          {/* şehir silueti */}
          <svg viewBox="0 0 400 80" preserveAspectRatio="none" className="absolute inset-x-0 bottom-[30%] h-16 w-full opacity-30" aria-hidden>
            <path d="M0 80 V50 H30 V30 H55 V55 H80 V20 H110 V45 H140 V35 H170 V60 H200 V25 H235 V50 H260 V38 H290 V58 H320 V28 H350 V48 H400 V80 Z" fill="#0369a1" />
          </svg>

          {/* drone + paket */}
          <div
            className={`absolute z-10 w-[30%] max-w-[190px] -translate-x-1/2 ${phase === 'bounce' ? 'animate-shake' : phase === 'hover' ? 'animate-float' : ''}`}
            style={{ left: `${droneX}%`, top: `${droneY}%`, transition: 'left 0.85s ease-in-out, top 0.6s ease-in-out' }}
          >
            <Drone />
            <div className="mx-auto -mt-1 h-3 w-0.5 bg-slate-500" />
            <div className="mx-auto grid min-h-14 w-fit min-w-[70%] place-items-center rounded-xl border-4 border-amber-700 bg-amber-300 px-3 py-1 text-center shadow-lg">
              {question.mode === 'oku' ? (
                <span className="text-3xl font-bold text-amber-950 sm:text-4xl">{question.answer.text}</span>
              ) : (
                <span className="text-3xl" aria-label="Sesli paket">
                  🔊
                </span>
              )}
            </div>
          </div>

          {/* iniş pistleri */}
          <div className="absolute inset-x-0 bottom-3 grid grid-cols-3 gap-2 px-2 sm:gap-4 sm:px-4">
            {question.pads.map((p, i) => {
              const landed = phase === 'land' && target === i;
              const wrong = wrongPads.includes(i);
              return (
                <button
                  key={p.text}
                  onClick={() => choose(i)}
                  disabled={wrong || phase !== 'hover'}
                  className={`flex flex-col items-center gap-1 rounded-3xl border-4 p-2 transition active:scale-95 disabled:!opacity-100 ${
                    landed ? 'border-emerald-500 bg-emerald-100' : wrong ? 'border-rose-200 bg-rose-50 opacity-50' : 'border-slate-300 bg-white/90 hover:border-sky-400'
                  }`}
                  aria-label={`Pist ${i + 1}: ${p.text}`}
                >
                  <span className={`grid h-24 w-full place-items-center rounded-2xl bg-slate-700 sm:h-28 ${landed ? 'ring-4 ring-emerald-400' : ''}`}>
                    {question.mode === 'oku' ? (
                      <span className="text-5xl sm:text-6xl">{p.emoji}</span>
                    ) : (
                      <span className="text-3xl font-bold text-white sm:text-4xl">{p.text}</span>
                    )}
                  </span>
                  <span className="flex items-center gap-1 text-sm font-bold text-slate-500">
                    <span className="grid h-6 w-6 place-items-center rounded-full bg-amber-400 text-xs text-slate-900">H</span> Pist {i + 1}
                  </span>
                </button>
              );
            })}
          </div>

          {phase === 'land' && (
            <div className="absolute inset-x-0 top-3 mx-auto w-fit animate-bounce-in rounded-full bg-white/95 px-5 py-2 text-2xl font-bold text-emerald-600 shadow">
              ✅ Teslim edildi: {question.answer.text} {question.answer.emoji}
            </div>
          )}
        </div>
      )}
    </GameFrame>
  );
}

/** Kırlangıç amblemli dört pervaneli teslimat dronu */
function Drone() {
  return (
    <svg viewBox="0 0 160 70" className="w-full drop-shadow-lg" aria-hidden>
      {[22, 138].map((x) => (
        <g key={x}>
          <rect x={x - 3} y="14" width="6" height="16" fill="#475569" />
          <ellipse cx={x} cy="12" rx="22" ry="4" fill="#94a3b8" opacity="0.8" style={{ transformOrigin: `${x}px 12px`, animation: 'rotor 0.08s linear infinite alternate' }} />
          <circle cx={x} cy="12" r="3" fill="#1e293b" />
        </g>
      ))}
      <path d="M22 30 H138" stroke="#334155" strokeWidth="6" strokeLinecap="round" />
      <rect x="44" y="22" width="72" height="30" rx="14" fill="#0284c7" />
      <rect x="52" y="27" width="56" height="12" rx="6" fill="#bae6fd" />
      {/* kırlangıç amblemi */}
      <path d="M80 43 C77 44 71 42 64 39 C69 45 73 47 77 49 L75 56 L79.5 51 L80 53 L80.5 51 L85 56 L83 49 C87 47 91 45 96 39 C89 42 83 44 80 43 Z" fill="#fff" />
      <circle cx="58" cy="33" r="3" fill="#22c55e" className="animate-twinkle" />
      <path d="M56 52 L50 62 M104 52 L110 62" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}
