import { useCallback, useEffect, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { syllableColor } from '../../lib/colors';
import { sfx } from '../../lib/sfx';
import { speak, speakSyllable } from '../../lib/speech';
import { pick, shuffle } from '../../lib/turkish';
import { useRegisterPower, useStage } from './GameStageWrapper';
import { GameFrame, SyllableSlots, syllableDistractors, sylOf, useGameWords, useLater, useQuestionVoice, useWordPicker } from './shared';

/**
 * UÇAN BALONLAR — hedef kelime gösterilir ve seslendirilir; gökyüzüne süzülen balonlardaki
 * heceleri SIRAYLA patlatarak kelime tamamlanır. Sıradaki hece her zaman gökyüzünde vardır.
 * (Birimler hecedir: ünsüz tek başına asla seslendirilmez.)
 */

const BALLOON_COLORS = ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7', '#ec4899', '#14b8a6'];
const MAX_BALLOONS = 6;

interface Balloon {
  id: number;
  label: string;
  /** yatay konum % */
  x: number;
  /** dikey konum % (100 alt → -30 üst) */
  y: number;
  /** %/sn */
  speed: number;
  color: string;
  state: 'fly' | 'pop' | 'shake';
  sway: number;
}

interface Question {
  word: string;
  syl: string[];
  distractors: string[];
}

let nextId = 1;

export function UcanBalonlar() {
  const { config, q: qIndex, finished, completeQuestion, addMistake, hit, timeScaleRef, intro } = useStage();
  const voice = useQuestionVoice(intro);
  const { learned, settings } = useApp();
  const words = useGameWords(2);
  const nextWord = useWordPicker(words);
  const later = useLater();
  const btnEls = useRef(new Map<number, HTMLButtonElement>());
  const [question, setQuestion] = useState<Question | null>(null);
  const [filled, setFilled] = useState(0);
  const [balloons, setBalloons] = useState<Balloon[]>([]);
  const balloonsRef = useRef<Balloon[]>([]);
  const filledRef = useRef(0);
  const qRef = useRef<Question | null>(null);
  const qMistakes = useRef(0);
  const done = useRef(false);

  const color = (i: number) => (settings.syllableColors ? syllableColor(i) : '#1e293b');

  const commit = (b: Balloon[]) => {
    balloonsRef.current = b;
    setBalloons(b);
  };

  const spawn = useCallback((label: string, y = 105): Balloon => {
    const used = balloonsRef.current.filter((b) => b.y > 60).map((b) => b.x);
    // üst üste binmesin: mevcut alttaki balonlardan uzak bir x seç
    let x = 12 + Math.random() * 76;
    for (let k = 0; k < 6 && used.some((u) => Math.abs(u - x) < 16); k++) x = 12 + Math.random() * 76;
    return {
      id: nextId++,
      label,
      x,
      y,
      speed: 7 + Math.random() * 4,
      color: pick(BALLOON_COLORS)!,
      state: 'fly',
      sway: Math.random() * Math.PI * 2,
    };
  }, []);

  /** Sıradaki hece ve birkaç çeldirici/diğer hece ile gökyüzünü doldur */
  const refill = useCallback(() => {
    const q = qRef.current;
    if (!q || done.current) return;
    const list = balloonsRef.current.filter((b) => b.state !== 'pop');
    const need = q.syl[filledRef.current];
    const out = [...balloonsRef.current];
    if (need && !list.some((b) => b.label === need)) out.push(spawn(need));
    if (out.filter((b) => b.state !== 'pop').length < MAX_BALLOONS) {
      const options = [...q.syl.slice(filledRef.current), ...q.distractors];
      out.push(spawn(pick(options)!));
    }
    commit(out);
  }, [spawn]);

  // Yeni soru
  useEffect(() => {
    if (finished) return;
    const w = nextWord();
    const syl = sylOf(w.text);
    const q: Question = { word: w.text, syl, distractors: syllableDistractors(learned, syl, 4 + config.extraDistractors, syl[0]) };
    qRef.current = q;
    filledRef.current = 0;
    qMistakes.current = 0;
    done.current = false;
    setQuestion(q);
    setFilled(0);
    // ilk balonlar ekranın farklı yüksekliklerinden başlasın
    // gökyüzü hemen dolu olsun: ilk balonlar farklı yüksekliklerden başlar
    const start = shuffle([q.syl[0], ...q.distractors.slice(0, 3), ...q.syl.slice(1, 2)]).map((l, i) => spawn(l, 28 + i * 16));
    commit(start);
    const t = setTimeout(() => voice(w.text), 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qIndex, finished]);

  // Uçuş döngüsü
  useEffect(() => {
    if (finished) return;
    let raf = 0;
    let last = performance.now();
    let sinceSpawn = 0;
    const tick = (now: number) => {
      const dt = (Math.min(64, now - last) / 1000) * config.speed * timeScaleRef.current;
      last = now;
      sinceSpawn += dt / config.speed;
      const moved = balloonsRef.current
        .map((b) => (b.state === 'fly' || b.state === 'shake' ? { ...b, y: b.y - b.speed * dt, sway: b.sway + dt * 1.6 } : b))
        .filter((b) => b.y > -30);
      balloonsRef.current = moved;
      setBalloons(moved);
      if (sinceSpawn > 1.4) {
        sinceSpawn = 0;
        refill();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [finished, refill, config.speed, timeScaleRef]);

  const tap = (b: Balloon) => {
    const q = qRef.current;
    if (!q || done.current || b.state === 'pop') return;
    const need = q.syl[filledRef.current];
    if (b.label === need) {
      sfx.pop();
      hit(b.label);
      void speakSyllable(b.label, { once: true });
      commit(balloonsRef.current.map((x) => (x.id === b.id ? { ...x, state: 'pop' } : x)));
      later(() => commit(balloonsRef.current.filter((x) => x.id !== b.id)), 380);
      filledRef.current += 1;
      setFilled(filledRef.current);
      if (filledRef.current >= q.syl.length) {
        done.current = true;
        later(() => {
          sfx.correct();
          void speak(q.word, { rateFactor: 0.8 });
          // kalan balonlar uçup gitsin
          commit(balloonsRef.current.map((x) => ({ ...x, speed: 40 })));
        }, 500);
        later(() => completeQuestion(q.word, qMistakes.current), 2100);
      } else {
        refill();
      }
    } else {
      sfx.wrong();
      qMistakes.current += 1;
      addMistake(need);
      commit(balloonsRef.current.map((x) => (x.id === b.id ? { ...x, state: 'shake' } : x)));
      later(() => commit(balloonsRef.current.map((x) => (x.id === b.id && x.state === 'shake' ? { ...x, state: 'fly' } : x))), 500);
      // sıradaki heceyi hatırlat
      void speakSyllable(need, { once: true });
    }
  };

  // Kahraman güçleri
  useRegisterPower({
    moving: true,
    eliminate: () => {
      const q = qRef.current;
      if (!q || done.current) return null;
      const rest = q.syl.slice(filledRef.current);
      const wrong = balloonsRef.current.filter((b) => b.state === 'fly' && b.y > 0 && b.y < 85 && !rest.includes(b.label));
      const target = pick(wrong);
      if (!target) return null;
      return {
        el: btnEls.current.get(target.id) ?? null,
        apply: () => {
          // bu çeldirici hece bu soruda bir daha gelmesin
          q.distractors = q.distractors.filter((d) => d !== target.label);
          sfx.pop();
          commit(balloonsRef.current.map((x) => (x.label === target.label ? { ...x, state: 'pop' } : x)));
          later(() => commit(balloonsRef.current.filter((x) => x.label !== target.label || !q.distractors.length || x.state !== 'pop')), 380);
        },
      };
    },
    hint: () => (question && filled < question.syl.length ? { syl: question.syl, focus: filled } : null),
  });

  return (
    <GameFrame
      color="#db2777"
      word={question?.word}
      onListen={() => question && void speak(question.word, { rateFactor: 0.8 })}
      prompt={question && <SyllableSlots syl={question.syl} filled={question.syl.map((_, i) => i < filled)} blank={filled < question.syl.length ? filled : undefined} colors={color} />}
    >
      {question && (
        <>
          <p className="text-center text-lg font-bold text-slate-500">
            Hece balonlarını sırayla patlat: <span className="text-slate-800">{question.syl.map((_, i) => (i < filled ? question.syl[i] : '_')).join(' ')}</span>
          </p>
          <div className="relative h-[56vh] max-h-[540px] min-h-[360px] select-none overflow-hidden rounded-3xl bg-gradient-to-b from-sky-300 via-sky-200 to-amber-100 ring-4 ring-sky-300/50">
            {/* bulutlar */}
            <Cloud className="left-[6%] top-[10%] w-28 opacity-90" />
            <Cloud className="right-[8%] top-[26%] w-36 opacity-80" />
            <Cloud className="left-[30%] top-[58%] w-24 opacity-70" />
            <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-emerald-400 to-emerald-300" />

            {balloons.map((b) => (
              <button
                key={b.id}
                ref={(el) => {
                  if (el) btnEls.current.set(b.id, el);
                  else btnEls.current.delete(b.id);
                }}
                onClick={() => tap(b)}
                className="absolute w-[19%] min-w-[84px] max-w-[120px] -translate-x-1/2"
                style={{ left: `${b.x + Math.sin(b.sway) * 2}%`, top: `${b.y}%` }}
                aria-label={`Balon: ${b.label}`}
              >
                <div className={b.state === 'pop' ? 'animate-pop' : b.state === 'shake' ? 'animate-shake' : ''}>
                  <BalloonSvg color={b.color} label={b.label} />
                </div>
              </button>
            ))}
          </div>
        </>
      )}
    </GameFrame>
  );
}

function BalloonSvg({ color, label }: { color: string; label: string }) {
  return (
    <svg viewBox="0 0 80 130" className="w-full drop-shadow-md">
      <path d="M40 92 C38 104 44 112 38 128" stroke="#64748b" strokeWidth="1.6" fill="none" />
      <ellipse cx="40" cy="45" rx="34" ry="42" fill={color} />
      <ellipse cx="28" cy="28" rx="8" ry="13" fill="#fff" opacity="0.35" transform="rotate(-20 28 28)" />
      <path d="M35 86 L45 86 L40 93 Z" fill={color} />
      <text
        x="40"
        y="56"
        textAnchor="middle"
        fontSize={label.length > 2 ? 26 : 32}
        fontWeight="bold"
        fill="#fff"
        stroke="rgb(0 0 0 / 0.35)"
        strokeWidth="3"
        paintOrder="stroke"
        fontFamily="Andika, sans-serif"
      >
        {label}
      </text>
    </svg>
  );
}

function Cloud({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 120 60" className={`pointer-events-none absolute ${className}`} aria-hidden>
      <g fill="#fff">
        <circle cx="35" cy="35" r="20" />
        <circle cx="60" cy="25" r="24" />
        <circle cx="85" cy="36" r="18" />
        <rect x="30" y="35" width="60" height="20" rx="10" />
      </g>
    </svg>
  );
}
