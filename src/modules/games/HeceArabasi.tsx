import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { syllableColor } from '../../lib/colors';
import { sfx } from '../../lib/sfx';
import { speak, speakSyllable } from '../../lib/speech';
import { shuffle } from '../../lib/turkish';
import { GameFrame, QUESTIONS_PER_ROUND, SyllableSlots, syllableDistractors, sylOf, useGameWords, useLater, useQuestionVoice, useRound, useWordPicker } from './shared';

/**
 * HECE ARABASI — 3 şeritli yarış pisti.
 * Kelime seslendirilir, eksik heceli hâli gösterilir ("e _ a"). Şeritlerde heceler yaklaşır;
 * çocuk arabayı doğru şeride geçirir (şeride dokun / oklar / kaydır). Doğru hece → turbo;
 * yanlış → araba yavaşlar, doğru hece seslendirilir ve sıra yeniden gelir.
 */

const CAR_Y = 0.66; // arabanın pistteki konumu (0 üst – 1 alt); araba tamamen görünür kalır
const TRAVEL_MS = 7000; // hecelerin yukarıdan arabaya gelme süresi (6–7 yaş için sakin)

interface Question {
  word: string;
  syl: string[];
  missing: number;
  lanes: string[];
}

type Phase = 'drive' | 'turbo' | 'slow';

export function HeceArabasi({ onExit, intro }: { onExit: () => void; intro?: string }) {
  const voice = useQuestionVoice(intro);
  const { learned, settings } = useApp();
  const words = useGameWords(2);
  const nextWord = useWordPicker(words);
  const round = useRound();
  const later = useLater();
  const [question, setQuestion] = useState<Question | null>(null);
  const [lane, setLane] = useState(1);
  const [rowY, _setRowY] = useState(-0.2);
  const rowYRef = useRef(-0.2);
  const setRowY = useCallback((y: number) => {
    rowYRef.current = y;
    _setRowY(y);
  }, []);
  const [phase, setPhase] = useState<Phase>('drive');
  const [solved, setSolved] = useState(false);
  const qMistakes = useRef(0);
  const laneRef = useRef(1);
  const busy = useRef(false);

  const color = (i: number) => (settings.syllableColors ? syllableColor(i) : '#1e293b');

  const make = useCallback((): Question => {
    const w = nextWord();
    const syl = sylOf(w.text);
    const missing = Math.floor(Math.random() * syl.length);
    const correct = syl[missing];
    const lanes = shuffle([correct, ...syllableDistractors(learned, syl, 2, correct)]);
    return { word: w.text, syl, missing, lanes };
  }, [nextWord, learned]);

  const say = useCallback((q: Question | null) => {
    if (q) void speak(q.word, { rateFactor: 0.8 });
  }, []);

  // Yeni soru (tur başı / soru geçişi)
  useEffect(() => {
    if (round.finished) return;
    const q = make();
    setQuestion(q);
    // İlk soruda yönerge de okunuyor: heceler daha uzaktan başlasın
    setRowY(round.q === 0 && intro ? -0.7 : -0.2);
    setPhase('drive');
    setSolved(false);
    qMistakes.current = 0;
    busy.current = false;
    const t = setTimeout(() => voice(q.word), 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round.q, round.finished]);

  const moveTo = useCallback((l: number) => {
    const v = Math.max(0, Math.min(2, l));
    laneRef.current = v;
    setLane(v);
  }, []);

  // Klavye: ← →
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') moveTo(laneRef.current - 1);
      if (e.key === 'ArrowRight') moveTo(laneRef.current + 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [moveTo]);

  // Hece sırası arabaya ulaştığında şeridi kontrol et
  const arrive = useCallback(() => {
    if (!question || busy.current) return;
    busy.current = true;
    const correct = question.syl[question.missing];
    if (question.lanes[laneRef.current] === correct) {
      setPhase('turbo');
      setSolved(true);
      sfx.turbo();
      void speak(question.word, { rateFactor: 0.8 });
      later(() => round.completeQuestion(question.word, qMistakes.current), 1700);
    } else {
      setPhase('slow');
      sfx.slow();
      qMistakes.current += 1;
      round.addMistake();
      void speakSyllable(correct, { once: true });
      // heceler yeniden dizilip tekrar gelir
      later(() => {
        setQuestion((q) => (q ? { ...q, lanes: shuffle(q.lanes) } : q));
        setRowY(-0.2);
        setPhase('drive');
        busy.current = false;
      }, 2000);
    }
  }, [question, round, later]);

  // Animasyon döngüsü
  const arriveRef = useRef(arrive);
  arriveRef.current = arrive;
  useEffect(() => {
    if (phase !== 'drive' || round.finished || !question) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(64, now - last); // sekme arka plandan dönünce sıçramasın
      last = now;
      const ny = Math.min(rowYRef.current + dt / TRAVEL_MS, CAR_Y - 0.06);
      rowYRef.current = ny;
      setRowY(ny);
      if (ny >= CAR_Y - 0.06) arriveRef.current();
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase, round.finished, question]);

  // Kaydırma (dokunmatik)
  const touchX = useRef<number | null>(null);

  const roadSpeed = phase === 'turbo' ? '0.18s' : phase === 'slow' ? '2.4s' : '0.9s';
  const progress = round.q + (solved ? 1 : 0);

  return (
    <GameFrame
      title="Hece Arabası"
      emoji="🏎️"
      color="#e11d48"
      round={round}
      onExit={onExit}
      word={question?.word}
      onListen={() => say(question)}
      prompt={
        question && (
          <SyllableSlots syl={question.syl} filled={question.syl.map((_, i) => i !== question.missing || solved)} blank={question.missing} colors={color} />
        )
      }
    >
      {!question ? null : (
        <div className="flex gap-2 sm:gap-3">
          {/* Yarış ilerlemesi: bitiş bayrağına doğru */}
          <div className="relative w-8 shrink-0 rounded-full bg-slate-100 sm:w-10" aria-label={`Yarış: ${progress} / ${QUESTIONS_PER_ROUND}`}>
            <span className="absolute left-1/2 top-1 -translate-x-1/2 text-xl sm:text-2xl">🏁</span>
            <span
              className="absolute left-1/2 -translate-x-1/2 text-xl transition-all duration-700 sm:text-2xl"
              style={{ bottom: `${4 + (progress / QUESTIONS_PER_ROUND) * 80}%` }}
            >
              🚗
            </span>
          </div>

          <div
            className="relative h-[58vh] max-h-[560px] min-h-[380px] flex-1 touch-pan-y select-none overflow-hidden rounded-3xl bg-emerald-500 ring-4 ring-emerald-600/40"
            onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
            onTouchEnd={(e) => {
              if (touchX.current === null) return;
              const dx = e.changedTouches[0].clientX - touchX.current;
              if (Math.abs(dx) > 40) moveTo(laneRef.current + (dx > 0 ? 1 : -1));
              touchX.current = null;
            }}
          >
            {/* Asfalt + kayan şerit çizgileri */}
            <div
              className="absolute inset-y-0 left-[6%] right-[6%] bg-slate-600"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(to bottom, rgb(255 255 255 / 0.85) 0 40px, transparent 40px 120px), repeating-linear-gradient(to bottom, rgb(255 255 255 / 0.85) 0 40px, transparent 40px 120px)',
                backgroundSize: '6px 120px, 6px 120px',
                backgroundPosition: '33.33% 0, 66.66% 0',
                backgroundRepeat: 'repeat-y',
                animation: `road-scroll ${roadSpeed} linear infinite`,
              }}
            />
            {/* Kenar bordürleri */}
            <div className="absolute inset-y-0 left-[4%] w-[2%] bg-[repeating-linear-gradient(to_bottom,#ef4444_0_24px,#fff_24px_48px)]" />
            <div className="absolute inset-y-0 right-[4%] w-[2%] bg-[repeating-linear-gradient(to_bottom,#ef4444_0_24px,#fff_24px_48px)]" />

            {/* Şeritler: dokununca araba o şeride geçer */}
            <div className="absolute inset-y-0 left-[6%] right-[6%] grid grid-cols-3">
              {[0, 1, 2].map((l) => (
                <button key={l} onClick={() => moveTo(l)} className="h-full w-full !cursor-pointer focus-visible:bg-white/10" aria-label={`${l + 1}. şerit: ${question.lanes[l]}`} />
              ))}
            </div>

            {/* Yaklaşan heceler */}
            {question.lanes.map((s, l) => {
              const isCorrect = s === question.syl[question.missing];
              const hit = (phase === 'turbo' && isCorrect) || (phase === 'slow' && l === lane);
              return (
                <div
                  key={l}
                  className={`pointer-events-none absolute grid h-[4.5rem] w-[22%] -translate-x-1/2 place-items-center rounded-2xl border-4 bg-yellow-300 text-4xl font-bold text-slate-800 shadow-lg transition-opacity sm:h-20 sm:text-5xl ${
                    phase === 'turbo' && !isCorrect ? 'opacity-0' : ''
                  } ${hit && phase === 'slow' ? 'animate-shake bg-rose-200' : ''} ${hit && phase === 'turbo' ? 'animate-pop' : ''}`}
                  style={{ left: `${6 + (88 / 3) * (l + 0.5)}%`, top: `${rowY * 100}%`, borderColor: '#f59e0b' }}
                >
                  {s}
                </div>
              );
            })}

            {/* Araba */}
            <div
              className={`pointer-events-none absolute w-[20%] max-w-[110px] -translate-x-1/2 transition-[left] duration-300 ease-out ${phase === 'slow' ? 'animate-shake' : ''}`}
              style={{
                left: `${6 + (88 / 3) * (lane + 0.5)}%`,
                top: `${(phase === 'turbo' ? CAR_Y - 0.12 : CAR_Y) * 100}%`,
                transition: 'left 0.3s ease-out, top 0.6s ease-out',
              }}
            >
              <RaceCar turbo={phase === 'turbo'} />
            </div>

            {phase === 'slow' && (
              <div className="pointer-events-none absolute inset-x-0 top-3 mx-auto w-fit rounded-full bg-white/90 px-4 py-1 text-lg font-bold text-rose-600 shadow">
                Yavaşladık! Doğru hece: {question.syl[question.missing]}
              </div>
            )}
            {phase === 'turbo' && (
              <div className="pointer-events-none absolute inset-x-0 top-3 mx-auto w-fit rounded-full bg-white/90 px-4 py-1 text-xl font-bold text-emerald-600 shadow">
                TURBO! 🚀 {question.word}
              </div>
            )}
          </div>
        </div>
      )}
      {/* Büyük yön düğmeleri (fare ve dokunmatik) */}
      {question && (
        <div className="flex justify-center gap-6">
          <button onClick={() => moveTo(laneRef.current - 1)} className="grid h-16 w-20 place-items-center rounded-2xl bg-slate-800 text-white shadow-[0_5px_0_#0f172a] active:translate-y-1 active:shadow-none" aria-label="Sola geç">
            <ChevronLeft size={44} />
          </button>
          <button onClick={() => moveTo(laneRef.current + 1)} className="grid h-16 w-20 place-items-center rounded-2xl bg-slate-800 text-white shadow-[0_5px_0_#0f172a] active:translate-y-1 active:shadow-none" aria-label="Sağa geç">
            <ChevronRight size={44} />
          </button>
        </div>
      )}
    </GameFrame>
  );
}

/** Yukarıdan görünüşlü sevimli yarış arabası */
function RaceCar({ turbo }: { turbo: boolean }) {
  return (
    <svg viewBox="0 0 60 100" className="w-full drop-shadow-lg" aria-hidden>
      {turbo && (
        <g style={{ transformOrigin: '30px 92px', animation: 'flame 0.15s ease-in-out infinite' }}>
          <path d="M18 90 Q22 112 26 90 Z" fill="#f97316" />
          <path d="M34 90 Q38 112 42 90 Z" fill="#f97316" />
          <path d="M20 90 Q22 102 24 90 Z" fill="#fde047" />
          <path d="M36 90 Q38 102 40 90 Z" fill="#fde047" />
        </g>
      )}
      {/* tekerlekler */}
      <rect x="2" y="16" width="10" height="20" rx="4" fill="#1e293b" />
      <rect x="48" y="16" width="10" height="20" rx="4" fill="#1e293b" />
      <rect x="2" y="64" width="10" height="22" rx="4" fill="#1e293b" />
      <rect x="48" y="64" width="10" height="22" rx="4" fill="#1e293b" />
      {/* gövde */}
      <path d="M14 10 Q30 0 46 10 L50 84 Q30 96 10 84 Z" fill="#e11d48" />
      <path d="M26 4 H34 V92 H26 Z" fill="#fff" opacity="0.9" />
      {/* ön cam ve kokpit */}
      <path d="M17 30 Q30 22 43 30 L41 44 Q30 40 19 44 Z" fill="#7dd3fc" />
      <circle cx="30" cy="54" r="8" fill="#fde047" stroke="#1e293b" strokeWidth="2" />
      <text x="30" y="58" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#1e293b">
        1
      </text>
      {/* farlar */}
      <circle cx="19" cy="11" r="3" fill="#fef08a" />
      <circle cx="41" cy="11" r="3" fill="#fef08a" />
      {/* spoiler */}
      <rect x="8" y="86" width="44" height="6" rx="3" fill="#9f1239" />
    </svg>
  );
}
