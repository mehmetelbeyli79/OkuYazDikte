import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { syllableColor } from '../../lib/colors';
import { sfx } from '../../lib/sfx';
import { speak, speakSequence } from '../../lib/speech';
import { pick, shuffle } from '../../lib/turkish';
import { useRegisterPower, useStage } from './GameStageWrapper';
import { GameFrame, sylOf, useGameWords, useLater, useQuestionVoice, useWordPicker } from './shared';

/**
 * İKİZ KELİME & HECE EŞLEŞTİRME — solda renkli hecelerine ayrılmış kelimeler, sağda bitişik yazılmış
 * kelimeler. Çocuk önce soldan, sonra sağdan dokunur; doğru eşler enerji bağıyla birleşir.
 * Bir tahta = bir soru; bölüm ilerledikçe tahtadaki eş sayısı artar.
 */

interface Board {
  words: string[];
  right: string[];
}

interface Line {
  word: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  bad?: boolean;
}

export function IkizKelime() {
  const { config, q: qIndex, finished, completeQuestion, addMistake, hit, intro } = useStage();
  const voice = useQuestionVoice(intro);
  const { settings } = useApp();
  const words = useGameWords(2);
  const nextWord = useWordPicker(words);
  const later = useLater();
  const pairs = config.n <= 3 ? 3 : config.n <= 7 ? 4 : 5;
  const [board, setBoard] = useState<Board | null>(null);
  const [matched, setMatched] = useState<string[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [shake, setShake] = useState<string | null>(null);
  const [lines, setLines] = useState<Line[]>([]);
  const [badLine, setBadLine] = useState<Line | null>(null);
  const qMistakes = useRef(0);
  const box = useRef<HTMLDivElement>(null);
  const leftEls = useRef(new Map<string, HTMLButtonElement>());
  const rightEls = useRef(new Map<string, HTMLButtonElement>());

  useEffect(() => {
    if (finished) return;
    const picked: string[] = [];
    for (let k = 0; k < 30 && picked.length < pairs; k++) {
      const w = nextWord().text;
      if (!picked.includes(w)) picked.push(w);
    }
    setBoard({ words: picked, right: shuffle(picked) });
    setMatched([]);
    setSelected(null);
    setLines([]);
    qMistakes.current = 0;
    const t = setTimeout(() => voice('Heceleri, bitişik kelimesiyle eşleştir.'), 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qIndex, finished]);

  /** İki kart arasındaki bağ çizgisinin koordinatları (kutuya göre) */
  const lineFor = useCallback((word: string, rightWord = word): Line | null => {
    const b = box.current?.getBoundingClientRect();
    const l = leftEls.current.get(word)?.getBoundingClientRect();
    const r = rightEls.current.get(rightWord)?.getBoundingClientRect();
    if (!b || !l || !r) return null;
    return { word, x1: l.right - b.left, y1: l.top + l.height / 2 - b.top, x2: r.left - b.left, y2: r.top + r.height / 2 - b.top };
  }, []);

  // Ekran boyutu değişince çizgileri yeniden hesapla
  useLayoutEffect(() => {
    const recalc = () => setLines(matched.map((w) => lineFor(w)).filter(Boolean) as Line[]);
    recalc();
    const ro = new ResizeObserver(recalc);
    if (box.current) ro.observe(box.current);
    return () => ro.disconnect();
  }, [matched, lineFor]);

  const connect = (word: string) => {
    if (!board) return;
    const next = [...matched, word];
    setMatched(next);
    setSelected(null);
    sfx.link();
    sylOf(word).forEach(hit);
    void speak(word, { rateFactor: 0.85 });
    if (next.length === board.words.length) {
      later(() => {
        sfx.win();
        completeQuestion(board.words[0], qMistakes.current);
      }, 1300);
    }
  };

  const tapLeft = (w: string) => {
    if (matched.includes(w)) return;
    setSelected(w);
    void speakSequence(sylOf(w), 250, { rateFactor: 0.75 });
  };

  const tapRight = (w: string) => {
    if (!board || matched.includes(w)) return;
    if (!selected) {
      void speak(w, { rateFactor: 0.85 });
      return;
    }
    if (w === selected) connect(w);
    else {
      sfx.wrong();
      qMistakes.current += 1;
      addMistake();
      const bl = lineFor(selected, w);
      if (bl) {
        setBadLine({ ...bl, bad: true });
        later(() => setBadLine(null), 600);
      }
      setShake(w);
      later(() => setShake(null), 500);
    }
  };

  useRegisterPower({
    moving: false,
    // Tam İsabet Oku: bir eşi doğrudan bağlar
    eliminate: () => {
      if (!board) return null;
      const w = selected && !matched.includes(selected) ? selected : pick(board.words.filter((x) => !matched.includes(x)));
      if (!w) return null;
      return { el: rightEls.current.get(w) ?? null, apply: () => connect(w) };
    },
    hint: () => {
      if (!board) return null;
      const w = selected ?? board.words.find((x) => !matched.includes(x));
      return w ? { syl: sylOf(w), focus: 0 } : null;
    },
  });

  const color = (i: number) => (settings.syllableColors ? syllableColor(i) : '#1e293b');

  return (
    <GameFrame
      color="#7c3aed"
      word={board?.words.find((w) => !matched.includes(w))}
      onListen={() => selected && void speak(selected, { rateFactor: 0.8 })}
      prompt={<span className="rounded-full bg-violet-100 px-4 py-2 text-lg font-bold text-violet-800">🔗 Soldan seç, sağdaki ikizine bağla!</span>}
    >
      {board && (
        <div ref={box} className="relative grid grid-cols-2 gap-x-16 gap-y-3 rounded-3xl bg-gradient-to-br from-violet-950 via-indigo-900 to-violet-900 p-4 ring-4 ring-violet-400/40 sm:gap-x-28 sm:p-6">
          {/* enerji bağları */}
          <svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" aria-hidden>
            <defs>
              <linearGradient id="enerji" x1="0" x2="1">
                <stop offset="0" stopColor="#facc15" />
                <stop offset="0.5" stopColor="#22d3ee" />
                <stop offset="1" stopColor="#a855f7" />
              </linearGradient>
              <filter id="parilti">
                <feGaussianBlur stdDeviation="3" result="b" />
                <feMerge>
                  <feMergeNode in="b" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            {lines.map((l) => (
              <g key={l.word} filter="url(#parilti)">
                <line x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} stroke="url(#enerji)" strokeWidth="7" strokeLinecap="round" />
                <line x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} stroke="#fff" strokeWidth="2" strokeDasharray="6 10" strokeLinecap="round" style={{ animation: 'energy-flow 0.6s linear infinite' }} />
                <circle cx={l.x1} cy={l.y1} r="6" fill="#facc15" />
                <circle cx={l.x2} cy={l.y2} r="6" fill="#a855f7" />
              </g>
            ))}
            {badLine && <line x1={badLine.x1} y1={badLine.y1} x2={badLine.x2} y2={badLine.y2} stroke="#f43f5e" strokeWidth="5" strokeDasharray="4 6" strokeLinecap="round" />}
          </svg>

          {board.words.map((w, i) => {
            const r = board.right[i];
            const lDone = matched.includes(w);
            const rDone = matched.includes(r);
            return (
              <div key={w} className="contents">
                <button
                  ref={(el) => {
                    if (el) leftEls.current.set(w, el);
                    else leftEls.current.delete(w);
                  }}
                  onClick={() => tapLeft(w)}
                  disabled={lDone}
                  data-left={w}
                  className={`relative z-10 flex min-h-16 flex-wrap items-center justify-center gap-1 rounded-2xl px-2 py-2 text-2xl font-bold shadow-lg transition active:scale-95 sm:text-3xl ${
                    lDone ? 'bg-emerald-100 ring-4 ring-emerald-400' : selected === w ? 'scale-105 bg-yellow-100 ring-4 ring-yellow-300' : 'bg-white'
                  }`}
                  aria-label={`Heceli: ${sylOf(w).join(' - ')}`}
                >
                  {sylOf(w).map((s, k) => (
                    <span key={k} className="rounded-lg bg-slate-50 px-1.5" style={{ color: color(k) }}>
                      {s}
                    </span>
                  ))}
                </button>
                <button
                  ref={(el) => {
                    if (el) rightEls.current.set(r, el);
                    else rightEls.current.delete(r);
                  }}
                  onClick={() => tapRight(r)}
                  disabled={rDone}
                  data-right={r}
                  className={`relative z-10 min-h-16 rounded-2xl px-3 py-2 text-2xl font-bold text-slate-800 shadow-lg transition active:scale-95 sm:text-3xl ${
                    rDone ? 'bg-emerald-100 ring-4 ring-emerald-400' : shake === r ? 'animate-shake bg-rose-100' : 'bg-white'
                  }`}
                  aria-label={`Bitişik: ${r}`}
                >
                  {r}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </GameFrame>
  );
}
