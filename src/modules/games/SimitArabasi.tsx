import confetti from 'canvas-confetti';
import { ArrowLeft, Lightbulb, Map as MapIcon, RotateCcw, Undo2, Volume2 } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { SIMIT_LEVELS } from '../../data/simitLevels';
import { EXIT_ROW, N, isSolved, moveTo, parseBoard, range, solve, type Vehicle } from '../../lib/simitPuzzle';
import { sfx } from '../../lib/sfx';
import { speak } from '../../lib/speech';

/**
 * SİMİT ARABASI — kayan blok bulmacası (8–10 yaş). Kalabalık sokakta araçları kaydırıp
 * kırmızı simit arabasını sağdaki çıkışa ulaştır. 30 sokak, en az 2'den 21 hamleye.
 */

const INTRO =
  'Simit Arabası. Sokak çok kalabalık! Araçları parmağınla kaydırarak yol aç ve kırmızı simit arabasını sağdaki çıkışa ulaştır. Araçlar yalnızca ileri geri kayar, dönemez.';
const LEVEL_COUNT = SIMIT_LEVELS.length;
const HINTS = 3;

const starsFor = (moves: number, min: number) => (moves <= min ? 3 : moves <= Math.ceil(min * 1.5) + 1 ? 2 : 1);

/** Araç görünümü: renk + simge (uzun olanlar otobüs/kamyon) */
const LOOKS: Record<string, [string, string, string]> = {};
const PALETTE: [string, string][] = [
  ['#facc15', '🚕'],
  ['#38bdf8', '🚙'],
  ['#4ade80', '🚗'],
  ['#c084fc', '🚐'],
  ['#fb923c', '🚗'],
  ['#f472b6', '🚙'],
  ['#2dd4bf', '🚕'],
  ['#a3e635', '🚐'],
];
function lookOf(v: Vehicle): [string, string, string] {
  if (v.id === 'x') return ['#dc2626', '🥯', 'simit arabası'];
  const key = `${v.id}${v.len}`;
  if (!LOOKS[key]) {
    const k = v.id.charCodeAt(0) - 97;
    LOOKS[key] = v.len === 3 ? [k % 2 ? '#60a5fa' : '#f59e0b', k % 2 ? '🚌' : '🚚', k % 2 ? 'otobüs' : 'kamyon'] : [PALETTE[k % PALETTE.length][0], PALETTE[k % PALETTE.length][1], 'araba'];
  }
  return LOOKS[key];
}

export function SimitArabasi({ onExit }: { onExit: () => void }) {
  const { progress } = useApp();
  const [level, setLevel] = useState<number | null>(null);
  const results = progress.extra.simit;
  const done = results.filter((v) => v > 0).length;
  const firstOpen = results.findIndex((v) => !v) + 1 || results.length + 1;

  useEffect(() => {
    const t = setTimeout(() => void speak(INTRO), 400);
    return () => clearTimeout(t);
  }, []);

  if (level) return <Street key={level} level={level} onMap={() => setLevel(null)} onNext={() => setLevel(level < LEVEL_COUNT ? level + 1 : null)} />;

  return (
    <div className="space-y-4" data-simit-map>
      <div className="flex flex-wrap items-center gap-3">
        <button onClick={onExit} className="btn-secondary !px-3 !py-2 !text-base">
          <ArrowLeft size={20} /> Oyunlar
        </button>
        <h2 className="flex-1 text-2xl font-bold text-red-800">🥯 Simit Arabası</h2>
        <span className="rounded-full bg-white px-3 py-1 font-bold text-red-700 shadow">
          🏁 {done}/{LEVEL_COUNT}
        </span>
        <button onClick={() => void speak(INTRO)} className="grid h-11 w-11 place-items-center rounded-full bg-red-500 text-white shadow" aria-label="Nasıl oynanır">
          <Volume2 />
        </button>
      </div>
      <p className="rounded-2xl bg-white/80 px-4 py-2 text-center text-slate-600">
        Araçları kaydırarak simit arabasına yol aç. Her yeni sokak <b>+2 ⭐</b>; en az hamleyle bitirirsen <b>+1 ⭐</b> daha.
      </p>
      <div className="grid grid-cols-3 gap-3 rounded-[2rem] bg-gradient-to-b from-slate-200 via-stone-100 to-amber-100 p-4 shadow-inner ring-2 ring-slate-300 sm:grid-cols-5 lg:grid-cols-6">
        {SIMIT_LEVELS.map((L, i) => {
          const l = i + 1;
          const r = results[i] ?? 0;
          const open = l <= firstOpen || r > 0;
          return (
            <button
              key={l}
              data-level={l}
              disabled={!open}
              onClick={() => {
                sfx.click();
                setLevel(l);
              }}
              className={`relative flex aspect-square flex-col items-center justify-center rounded-3xl text-center font-bold transition active:scale-95 ${
                r
                  ? 'bg-gradient-to-b from-red-400 to-red-600 text-white shadow-[0_5px_0_#7f1d1d]'
                  : open
                    ? 'animate-pulse bg-gradient-to-b from-amber-300 to-orange-500 text-white shadow-[0_5px_0_#9a3412] ring-4 ring-white'
                    : 'bg-white/70 text-slate-400'
              }`}
              aria-label={`Sokak ${l}${r ? `, ${r} yıldız` : open ? '' : ', kilitli'}`}
            >
              <span className="text-3xl sm:text-4xl">{r ? '🥯' : open ? '🚦' : '🔒'}</span>
              <span className="text-lg leading-none">{l}</span>
              <span className={`text-xs ${r || open ? 'text-white/90' : ''}`}>{r ? '⭐'.repeat(r) : `${L.min} hamle`}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Street({ level, onMap, onNext }: { level: number; onMap: () => void; onNext: () => void }) {
  const { completeSimit } = useApp();
  const L = SIMIT_LEVELS[level - 1];
  const initial = useMemo(() => parseBoard(L.board), [L]);
  const [vs, setVs] = useState<Vehicle[]>(initial);
  const [history, setHistory] = useState<Vehicle[][]>([]);
  const [moves, setMoves] = useState(0);
  const [hints, setHints] = useState(HINTS);
  const [glow, setGlow] = useState<string | null>(null);
  const [drag, setDrag] = useState<{ id: string; pos: number } | null>(null);
  const [won, setWon] = useState<{ stars: number; gain: number } | null>(null);
  const [leaving, setLeaving] = useState(false);
  const boardRef = useRef<HTMLDivElement>(null);
  const dragInfo = useRef<{ id: string; start: number; px: number; lo: number; hi: number; h: boolean } | null>(null);
  const solved = isSolved(vs);

  useEffect(() => {
    if (!solved || won) return;
    setLeaving(true);
    sfx.launch();
    const t = setTimeout(() => {
      const stars = starsFor(moves, L.min);
      const gain = completeSimit(level, stars);
      setWon({ stars, gain });
      sfx.bloom();
      void confetti({ particleCount: 100, spread: 100, origin: { y: 0.55 }, zIndex: 70, colors: ['#dc2626', '#facc15', '#fbbf24', '#ffffff'] });
      void speak(stars === 3 ? `Harika! En az hamleyle, ${moves} hamlede çıktın!` : `Simit arabası yola çıktı! ${moves} hamlede bitirdin.`, { pitch: 1.1 });
    }, 900);
    return () => clearTimeout(t);
  }, [solved, won, moves, L.min, level, completeSimit]);

  const cellPx = () => (boardRef.current?.getBoundingClientRect().width ?? 360) / N;

  const onDown = (e: React.PointerEvent, v: Vehicle) => {
    if (solved) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const [lo, hi] = range(vs, v.id);
    dragInfo.current = { id: v.id, start: v.h ? v.c : v.r, px: v.h ? e.clientX : e.clientY, lo, hi, h: v.h };
    setDrag({ id: v.id, pos: v.h ? v.c : v.r });
    setGlow(null);
  };
  const onMove = (e: React.PointerEvent) => {
    const d = dragInfo.current;
    if (!d) return;
    const delta = ((d.h ? e.clientX : e.clientY) - d.px) / cellPx();
    setDrag({ id: d.id, pos: Math.min(d.hi, Math.max(d.lo, d.start + delta)) });
  };
  const onUp = () => {
    const d = dragInfo.current;
    dragInfo.current = null;
    if (!d || !drag) return setDrag(null);
    const to = Math.round(drag.pos);
    setDrag(null);
    if (to === d.start) return;
    setHistory((h) => [...h, vs]);
    setVs(moveTo(vs, d.id, to));
    setMoves((m) => m + 1);
    sfx.rotate();
  };

  const undo = () => {
    if (!history.length || solved) return;
    setVs(history[history.length - 1]);
    setHistory((h) => h.slice(0, -1));
    setMoves((m) => m + 1);
    sfx.rotate();
  };
  const reset = () => {
    if (solved) return;
    setVs(initial);
    setHistory([]);
    setMoves(0);
    sfx.rotate();
  };
  const hint = () => {
    if (hints <= 0 || solved) return;
    const s = solve(vs);
    if (!s || !s.length) return;
    const step = s[0];
    setHints((n) => n - 1);
    setHistory((h) => [...h, vs]);
    setVs(moveTo(vs, step.id, step.to));
    setMoves((m) => m + 1);
    setGlow(step.id);
    sfx.power();
    setTimeout(() => setGlow(null), 1200);
  };

  return (
    <div className="space-y-3" data-simit-level={level}>
      <div className="flex flex-wrap items-center gap-2">
        <button onClick={onMap} className="btn-secondary !px-3 !py-2 !text-base">
          <MapIcon size={20} /> Sokaklar
        </button>
        <h2 className="flex-1 text-2xl font-bold text-red-800">🥯 Sokak {level}</h2>
        <span className="rounded-full bg-white px-3 py-1 font-bold text-slate-600 shadow" data-moves>
          👆 {moves} <span className="text-slate-400">/ en az {L.min}</span>
        </span>
      </div>

      <div className="mx-auto w-full max-w-[min(92vw,30rem)]">
        <div className="relative rounded-[1.5rem] bg-gradient-to-br from-stone-500 to-stone-700 p-2 shadow-xl ring-4 ring-amber-200 sm:p-3">
          {/* çıkış kapısı */}
          <div className="absolute -right-3 z-10 flex w-5 items-center justify-center rounded-r-xl bg-emerald-500 text-xs font-bold text-white shadow sm:-right-4 sm:w-6" style={{ top: `calc(${((EXIT_ROW + 0.08) / N) * 100}% + 0.25rem)`, height: `${(0.84 / N) * 100}%` }} aria-label="Çıkış">
            ➜
          </div>
          <div
            ref={boardRef}
            className="relative aspect-square touch-none select-none overflow-visible rounded-xl bg-stone-300"
            style={{ backgroundImage: 'linear-gradient(#a8a29e 1px, transparent 1px), linear-gradient(90deg, #a8a29e 1px, transparent 1px)', backgroundSize: `${100 / N}% ${100 / N}%` }}
            data-board
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
          >
            {/* yol çizgisi */}
            <div className="pointer-events-none absolute left-0 right-0 border-y-2 border-dashed border-amber-50/80" style={{ top: `${(EXIT_ROW / N) * 100}%`, height: `${100 / N}%` }} />
            {vs.map((v) => {
              const [color, icon, name] = lookOf(v);
              const pos = drag?.id === v.id ? drag.pos : v.h ? v.c : v.r;
              const x = v.h ? pos : v.c;
              const y = v.h ? v.r : pos;
              const out = leaving && v.id === 'x';
              return (
                <button
                  key={v.id}
                  data-vehicle={v.id}
                  onPointerDown={(e) => onDown(e, v)}
                  aria-label={`${name}, ${v.h ? 'yatay' : 'dikey'}`}
                  className={`absolute p-[1.2%] ${drag?.id === v.id ? 'z-20' : 'transition-[left,top] duration-200'} ${out ? '!transition-[left] !duration-700' : ''}`}
                  style={{ left: `${((out ? N + 1 : x) / N) * 100}%`, top: `${(y / N) * 100}%`, width: `${((v.h ? v.len : 1) / N) * 100}%`, height: `${((v.h ? 1 : v.len) / N) * 100}%` }}
                >
                  <span
                    className={`relative flex h-full w-full items-center justify-center rounded-xl border-b-4 text-[min(7vw,2.2rem)] shadow-md ${glow === v.id ? 'ring-4 ring-yellow-300' : ''} ${v.id === 'x' ? 'ring-2 ring-white' : ''}`}
                    style={{ background: color, borderColor: 'rgb(0 0 0 / 0.25)' }}
                  >
                    {/* camlar */}
                    <span className={`absolute rounded bg-sky-100/70 ${v.h ? 'inset-y-[22%] right-[10%] w-[14%]' : 'inset-x-[22%] top-[10%] h-[14%]'}`} />
                    <span className="drop-shadow">{icon}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        <button onClick={undo} disabled={!history.length || solved} className="btn-secondary !py-2 !text-base">
          <Undo2 size={20} /> Geri al
        </button>
        <button onClick={hint} disabled={hints <= 0 || solved} className="btn-secondary !py-2 !text-base" data-hint>
          <Lightbulb size={20} className="text-amber-500" /> İpucu ({hints})
        </button>
        <button onClick={reset} disabled={solved} className="btn-secondary !py-2 !text-base">
          <RotateCcw size={20} /> Baştan
        </button>
      </div>

      {won && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-red-950/40 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Sokak bitti">
          <div className="w-full max-w-sm animate-bounce-in space-y-3 rounded-[2rem] bg-white p-6 text-center shadow-2xl ring-8 ring-red-200">
            <p className="text-6xl">🥯🛒💨</p>
            <p className="text-3xl font-bold text-red-700">Yol açıldı!</p>
            <p className="text-4xl">{[1, 2, 3].map((s) => (s <= won.stars ? '⭐' : '☆')).join('')}</p>
            <p className="text-slate-600">
              {moves} hamlede çıktın. En az hamle: {L.min}.
            </p>
            {won.gain > 0 && <p className="mx-auto w-fit rounded-full bg-amber-100 px-5 py-2 text-2xl font-bold text-amber-700">⭐ +{won.gain}</p>}
            <div className="flex justify-center gap-2">
              <button onClick={onMap} className="btn-secondary">
                <MapIcon /> Sokaklar
              </button>
              {level < LEVEL_COUNT && (
                <button onClick={onNext} className="btn-primary !bg-red-600 !shadow-[0_5px_0_#7f1d1d]" data-next>
                  Sonraki ▶
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
