import { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { syllableColor } from '../../lib/colors';
import { sfx } from '../../lib/sfx';
import { speak, speakSyllable } from '../../lib/speech';
import { shuffle } from '../../lib/turkish';
import { GameFrame, syllableDistractors, sylOf, useGameWords, useLater, useQuestionVoice, useRound, useWordPicker } from './shared';

/**
 * UZAY ROKETİ — hece köprüsü. Astronot, meteor taşlarından oluşan köprüyü geçip rokete ulaşmalı.
 * Karışık hecelere doğru sırayla dokunuldukça taşlar hecelerle dolar ve astronot zıplar;
 * kelime tamamlanınca roket ateşlenip uzaya fırlar.
 */

interface Question {
  word: string;
  syl: string[];
  tiles: { id: number; s: string }[];
}

type Phase = 'play' | 'board' | 'launch';

export function UzayRoketi({ onExit, intro }: { onExit: () => void; intro?: string }) {
  const voice = useQuestionVoice(intro);
  const { learned, settings } = useApp();
  const words = useGameWords(2);
  const nextWord = useWordPicker(words);
  const round = useRound();
  const later = useLater();
  const [question, setQuestion] = useState<Question | null>(null);
  const [placed, setPlaced] = useState<number[]>([]);
  const [shake, setShake] = useState<number | null>(null);
  const [phase, setPhase] = useState<Phase>('play');
  const [hopKey, setHopKey] = useState(0);
  const qMistakes = useRef(0);

  const color = (i: number) => (settings.syllableColors ? syllableColor(i) : '#1e293b');

  useEffect(() => {
    if (round.finished) return;
    const w = nextWord();
    const syl = sylOf(w.text);
    const extra = syllableDistractors(learned, syl, syl.length >= 3 ? 1 : 2, syl[0]);
    setQuestion({ word: w.text, syl, tiles: shuffle([...syl, ...extra]).map((s, id) => ({ id, s })) });
    setPlaced([]);
    setPhase('play');
    qMistakes.current = 0;
    const t = setTimeout(() => voice(w.text), 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round.q, round.finished]);

  // Sahne yerleşimi: platform (sol) → taşlar → roket (sağ)
  const n = question?.syl.length ?? 2;
  const stoneX = useMemo(() => Array.from({ length: n }, (_, i) => 18 + ((i + 1) * 58) / (n + 1)), [n]);
  const stoneY = useMemo(() => Array.from({ length: n }, (_, i) => 58 + (i % 2 ? -8 : 4)), [n]);
  const astro = placed.length === 0 ? { x: 9, y: 50 } : { x: stoneX[placed.length - 1], y: stoneY[placed.length - 1] - 14 };
  const astroPos = phase === 'play' ? astro : { x: 84, y: 46 };

  const tap = (t: { id: number; s: string }) => {
    if (!question || phase !== 'play' || placed.includes(t.id)) return;
    const expected = question.syl[placed.length];
    if (t.s === expected) {
      const next = [...placed, t.id];
      setPlaced(next);
      setHopKey((k) => k + 1);
      sfx.jump();
      void speakSyllable(t.s, { once: true });
      if (next.length === question.syl.length) {
        // astronot rokete biner → geri sayım → fırlatma
        later(() => {
          setPhase('board');
          setHopKey((k) => k + 1);
          sfx.jump();
        }, 800);
        later(() => {
          setPhase('launch');
          sfx.launch();
          void speak(question.word, { rateFactor: 0.8 });
        }, 1600);
        later(() => round.completeQuestion(question.word, qMistakes.current), 3700);
      }
    } else {
      sfx.wrong();
      qMistakes.current += 1;
      round.addMistake();
      setShake(t.id);
      later(() => setShake(null), 500);
      void speakSyllable(t.s, { once: true });
    }
  };

  return (
    <GameFrame
      title="Uzay Roketi"
      emoji="🚀"
      color="#4f46e5"
      round={round}
      onExit={onExit}
      word={question?.word}
      onListen={() => question && void speak(question.word, { rateFactor: 0.8 })}
    >
      {question && (
        <>
          <div className="relative h-[46vh] max-h-[440px] min-h-[300px] select-none overflow-hidden rounded-3xl bg-gradient-to-b from-indigo-950 via-indigo-900 to-violet-800 ring-4 ring-indigo-400/40">
            <Stars />
            {/* gezegen */}
            <div className="absolute -right-10 -top-10 h-36 w-36">
              <div className="absolute inset-0 rounded-full bg-gradient-to-br from-amber-300 to-orange-500 opacity-80 shadow-[0_0_60px_rgb(251_191_36/0.5)]" />
              <div className="absolute left-[-25%] top-[42%] h-[18%] w-[150%] -rotate-12 rounded-[50%] border-4 border-amber-200/60" />
            </div>

            {/* başlangıç platformu */}
            <div className="absolute bottom-0 left-0 h-[34%] w-[17%] rounded-tr-3xl bg-gradient-to-b from-slate-400 to-slate-600" />

            {/* meteor taşları */}
            {question.syl.map((s, i) => {
              const ok = i < placed.length;
              const isNext = i === placed.length && phase === 'play';
              return (
                <div
                  key={i}
                  className={`absolute grid -translate-x-1/2 -translate-y-1/2 place-items-center ${isNext && shake !== null ? 'animate-shake' : ''}`}
                  style={{ left: `${stoneX[i]}%`, top: `${stoneY[i]}%`, width: '19%', maxWidth: 140 }}
                >
                  <Meteor glow={ok} next={isNext} />
                  <span
                    className={`absolute text-3xl font-bold sm:text-4xl ${ok ? '' : 'opacity-0'}`}
                    style={{ color: ok ? '#fff' : undefined, textShadow: `0 0 10px ${color(i)}, 0 2px 0 ${color(i)}` }}
                  >
                    {s}
                  </span>
                </div>
              );
            })}

            {/* roket ve rampa */}
            <div className="absolute bottom-0 right-[2%] h-[20%] w-[16%] rounded-t-xl bg-gradient-to-b from-slate-500 to-slate-700" />
            <div
              className="absolute right-[3%] w-[14%] max-w-[110px]"
              style={{
                bottom: '18%',
                transform: phase === 'launch' ? 'translateY(-160%)' : undefined,
                transition: phase === 'launch' ? 'transform 1.9s cubic-bezier(0.55, 0, 0.9, 0.4)' : undefined,
              }}
            >
              <Rocket firing={phase === 'launch'} boarded={phase !== 'play'} />
            </div>

            {/* astronot */}
            {phase !== 'launch' && (
              <div
                className="absolute w-[11%] max-w-[78px] -translate-x-1/2 -translate-y-1/2"
                style={{ left: `${astroPos.x}%`, top: `${astroPos.y}%`, transition: 'left 0.55s ease-out, top 0.55s ease-out', opacity: phase === 'board' ? 0 : 1 }}
              >
                <div key={hopKey} style={{ animation: hopKey ? 'hop 0.55s ease-out' : undefined }}>
                  <Astronaut />
                </div>
              </div>
            )}

            {phase === 'launch' && (
              <div className="absolute inset-x-0 top-4 mx-auto w-fit animate-bounce-in rounded-full bg-white/90 px-5 py-2 text-2xl font-bold text-indigo-700 shadow">
                🚀 {question.word}!
              </div>
            )}
          </div>

          {/* karışık hece kartları */}
          <div className="flex flex-wrap justify-center gap-3 pt-1">
            {question.tiles.map((t) => (
              <button
                key={t.id}
                onClick={() => tap(t)}
                disabled={placed.includes(t.id) || phase !== 'play'}
                className={`h-20 min-w-24 rounded-2xl bg-white px-4 text-4xl font-bold text-indigo-900 shadow-[0_5px_0_#a5b4fc] ring-2 ring-indigo-200 transition active:translate-y-1 active:shadow-none disabled:opacity-20 sm:h-24 sm:text-5xl ${
                  shake === t.id ? 'animate-shake !bg-rose-100' : ''
                }`}
              >
                {t.s}
              </button>
            ))}
          </div>
        </>
      )}
    </GameFrame>
  );
}

function Stars() {
  const stars = useMemo(() => Array.from({ length: 40 }, () => ({ x: Math.random() * 100, y: Math.random() * 100, r: Math.random() * 2 + 1, d: Math.random() * 2 })), []);
  return (
    <svg className="absolute inset-0 h-full w-full" aria-hidden>
      {stars.map((s, i) => (
        <circle key={i} cx={`${s.x}%`} cy={`${s.y}%`} r={s.r} fill="#fff" className="animate-twinkle" style={{ animationDelay: `${s.d}s` }} />
      ))}
    </svg>
  );
}

function Meteor({ glow, next }: { glow: boolean; next: boolean }) {
  return (
    <svg viewBox="0 0 120 80" className="w-full drop-shadow-lg" aria-hidden>
      {glow && <ellipse cx="60" cy="42" rx="58" ry="36" fill="#a78bfa" opacity="0.45" />}
      <path d="M12 44 C8 26 28 12 50 14 C70 6 98 14 108 32 C116 48 104 66 82 68 C64 76 38 74 24 64 C14 58 13 52 12 44 Z" fill={glow ? '#7c3aed' : '#78716c'} />
      <path d="M22 44 C22 30 38 22 54 24" stroke="#fff" strokeOpacity="0.25" strokeWidth="5" fill="none" strokeLinecap="round" />
      <circle cx="40" cy="50" r="7" fill="#000" opacity="0.18" />
      <circle cx="78" cy="36" r="9" fill="#000" opacity="0.15" />
      <circle cx="88" cy="56" r="5" fill="#000" opacity="0.18" />
      {next && <path d="M12 44 C8 26 28 12 50 14 C70 6 98 14 108 32 C116 48 104 66 82 68 C64 76 38 74 24 64 C14 58 13 52 12 44 Z" fill="none" stroke="#fde047" strokeWidth="4" strokeDasharray="8 6" />}
    </svg>
  );
}

function Astronaut() {
  return (
    <svg viewBox="0 0 60 80" className="w-full drop-shadow-lg" aria-hidden>
      <rect x="12" y="34" width="10" height="26" rx="5" fill="#cbd5e1" />
      <rect x="16" y="32" width="28" height="32" rx="10" fill="#f8fafc" />
      <rect x="22" y="40" width="16" height="10" rx="3" fill="#60a5fa" />
      <circle cx="26" cy="45" r="2" fill="#f43f5e" />
      <circle cx="33" cy="45" r="2" fill="#facc15" />
      <rect x="18" y="60" width="10" height="16" rx="4" fill="#f8fafc" />
      <rect x="32" y="60" width="10" height="16" rx="4" fill="#f8fafc" />
      <rect x="40" y="36" width="8" height="20" rx="4" fill="#f8fafc" transform="rotate(-25 44 36)" />
      <circle cx="30" cy="20" r="17" fill="#f8fafc" />
      <ellipse cx="31" cy="21" rx="12" ry="10" fill="#1e3a8a" />
      <ellipse cx="27" cy="17" rx="4" ry="3" fill="#fff" opacity="0.6" />
    </svg>
  );
}

function Rocket({ firing, boarded }: { firing: boolean; boarded: boolean }) {
  return (
    <svg viewBox="0 0 60 120" className="w-full drop-shadow-xl" aria-hidden>
      {firing && (
        <g style={{ transformOrigin: '30px 98px', animation: 'flame 0.12s ease-in-out infinite' }}>
          <path d="M18 96 Q30 140 42 96 Z" fill="#f97316" />
          <path d="M23 96 Q30 124 37 96 Z" fill="#fde047" />
        </g>
      )}
      <path d="M10 70 L2 98 L18 90 Z" fill="#dc2626" />
      <path d="M50 70 L58 98 L42 90 Z" fill="#dc2626" />
      <path d="M30 4 C46 18 50 44 48 92 H12 C10 44 14 18 30 4 Z" fill="#f1f5f9" />
      <path d="M30 4 C38 11 43 20 45 30 H15 C17 20 22 11 30 4 Z" fill="#dc2626" />
      <circle cx="30" cy="48" r="10" fill="#1e3a8a" stroke="#94a3b8" strokeWidth="3" />
      {boarded && <circle cx="30" cy="48" r="6" fill="#f8fafc" />}
      {boarded && <ellipse cx="30" cy="49" rx="4" ry="3" fill="#60a5fa" />}
      <rect x="14" y="88" width="32" height="8" rx="2" fill="#475569" />
    </svg>
  );
}
