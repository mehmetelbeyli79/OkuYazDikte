import confetti from 'canvas-confetti';
import { ArrowLeft, Lightbulb, Map as MapIcon, RotateCcw, Undo2, Volume2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { LEVELS, LEVEL_COUNT, canMove, isDone, minMoves, move, solve, top, type HanoiState } from '../../lib/hanoiPuzzle';
import { sfx } from '../../lib/sfx';
import { speak } from '../../lib/speech';

/**
 * HALKA KULESİ — üç direkli halka bulmacası. Direğe dokun: en üstteki halka kalkar.
 * Başka bir direğe dokun: halka oraya iner. Büyük halka küçüğün üstüne konamaz.
 * Bütün halkaları bayraklı direğe taşı.
 */

const INTRO =
  'Halka Kulesi. Bütün halkaları bayraklı direğe taşı. Bir direğe dokun, en üstteki halka kalkar. Sonra başka bir direğe dokun, halka oraya iner. Bir seferde bir halka taşınır ve büyük halka küçük halkanın üstüne konamaz.';
const HINTS = 3;
const RING = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#0ea5e9', '#8b5cf6'];

export function HalkaKulesi({ onExit }: { onExit: () => void }) {
  const { progress } = useApp();
  const [level, setLevel] = useState<number | null>(null);
  const results = progress.extra.hanoi;
  const done = results.filter((v) => v > 0).length;
  const firstOpen = results.findIndex((v) => !v) + 1 || results.length + 1;
  const mins = useMemo(() => LEVELS.map(minMoves), []);

  useEffect(() => {
    const t = setTimeout(() => void speak(INTRO), 400);
    return () => clearTimeout(t);
  }, []);

  if (level) return <Tower key={level} level={level} min={mins[level - 1]} onMap={() => setLevel(null)} onNext={() => setLevel(level < LEVEL_COUNT ? level + 1 : null)} />;

  return (
    <div className="space-y-4" data-hanoi-map>
      <div className="flex flex-wrap items-center gap-3">
        <button onClick={onExit} className="btn-secondary !px-3 !py-2 !text-base">
          <ArrowLeft size={20} /> Oyunlar
        </button>
        <h2 className="flex-1 text-2xl font-bold text-violet-900">🗼 Halka Kulesi</h2>
        <span className="rounded-full bg-white px-3 py-1 font-bold text-violet-800 shadow">
          🏁 {done}/{LEVEL_COUNT}
        </span>
        <button onClick={() => void speak(INTRO)} className="grid h-11 w-11 place-items-center rounded-full bg-violet-700 text-white shadow" aria-label="Nasıl oynanır">
          <Volume2 />
        </button>
      </div>
      <p className="rounded-2xl bg-white/80 px-4 py-2 text-center text-slate-600">
        Halkaları <b>bayraklı direğe</b> taşı. Büyük halka küçüğün üstüne konamaz! Her yeni kule <b>+2 ⭐</b>, en az hamleyle bitirirsen <b>+1 ⭐</b> daha. Bazı kuleler karışık
        başlar.
      </p>
      <div className="grid grid-cols-3 gap-3 rounded-[2rem] bg-gradient-to-b from-violet-100 via-fuchsia-50 to-amber-100 p-4 shadow-inner ring-2 ring-violet-200 sm:grid-cols-4 lg:grid-cols-6">
        {LEVELS.map((lv, i) => {
          const l = i + 1;
          const r = results[i] ?? 0;
          const open = l <= firstOpen || r > 0;
          const mixed = lv.start.some((p) => p !== lv.start[0]);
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
                  ? 'bg-gradient-to-b from-violet-400 to-violet-700 text-white shadow-[0_5px_0_#4c1d95]'
                  : open
                    ? 'animate-pulse bg-gradient-to-b from-amber-300 to-orange-500 text-white shadow-[0_5px_0_#9a3412] ring-4 ring-white'
                    : 'bg-white/80 text-slate-400'
              }`}
              aria-label={`Kule ${l}${r ? ', bitti' : open ? '' : ', kilitli'}`}
            >
              {r >= 2 && <span className="absolute right-2 top-1 text-sm">💍</span>}
              <span className="text-3xl">{r ? '🗼' : open ? '🔔' : '🔒'}</span>
              <span className="text-lg leading-none">{l}</span>
              <span className={`text-xs ${r || open ? 'text-white/90' : ''}`}>
                {lv.disks} halka{mixed ? ' · karışık' : ''}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Tower({ level, min, onMap, onNext }: { level: number; min: number; onMap: () => void; onNext: () => void }) {
  const { completeHanoi } = useApp();
  const lv = LEVELS[level - 1];
  const [st, setSt] = useState<HanoiState>(lv.start);
  const [past, setPast] = useState<HanoiState[]>([]);
  const [held, setHeld] = useState<number | null>(null);
  const [hints, setHints] = useState(HINTS);
  const [usedHint, setUsedHint] = useState(false);
  const [hintMove, setHintMove] = useState<[number, number] | null>(null);
  const [shake, setShake] = useState<number | null>(null);
  const [won, setWon] = useState<{ gain: number; moves: number } | null>(null);
  const moves = past.length;

  const tap = (peg: number) => {
    if (won) return;
    if (held === null) {
      if (top(st, peg) < 0) {
        void speak('Bu direkte halka yok.');
        return;
      }
      setHeld(peg);
      sfx.click();
      return;
    }
    if (held === peg) {
      setHeld(null);
      return;
    }
    if (!canMove(st, held, peg)) {
      sfx.wrong();
      setShake(peg);
      setTimeout(() => setShake(null), 450);
      void speak('Büyük halka küçük halkanın üstüne konamaz!');
      return;
    }
    const next = move(st, held, peg);
    setPast((p) => [...p, st]);
    setSt(next);
    setHeld(null);
    setHintMove(null);
    sfx.drop();
    if (isDone(lv, next)) {
      const n = moves + 1;
      const perfect = n === min && !usedHint;
      const gain = completeHanoi(level, perfect);
      setWon({ gain, moves: n });
      sfx.fanfare();
      void confetti({ particleCount: 120, spread: 100, origin: { y: 0.5 }, zIndex: 70 });
      void speak(`Kule tamam! ${n} hamlede bitirdin.${perfect ? ' En az hamleyle!' : ''}${gain ? ` ${gain} yıldız kazandın!` : ''}`);
    }
  };

  const hint = () => {
    if (hints <= 0 || won) return;
    const path = solve(lv, st);
    if (!path.length) return;
    setHints((h) => h - 1);
    setUsedHint(true);
    setHeld(null);
    setHintMove(path[0]);
    sfx.power();
    void speak(`İpucu: ${path[0][0] + 1}. direkteki en üst halkayı ${path[0][1] + 1}. direğe taşı.`);
  };

  const undo = () => {
    if (!past.length || won) return;
    setSt(past[past.length - 1]);
    setPast((p) => p.slice(0, -1));
    setHeld(null);
    setHintMove(null);
  };

  const n = lv.disks;
  return (
    <div className="space-y-3" data-hanoi-level={level}>
      <div className="flex flex-wrap items-center gap-2">
        <button onClick={onMap} className="btn-secondary !px-3 !py-2 !text-base">
          <MapIcon size={20} /> Kuleler
        </button>
        <h2 className="flex-1 whitespace-nowrap text-2xl font-bold text-violet-900">🗼 Kule {level}</h2>
        <span className="rounded-full bg-white px-3 py-1 font-bold text-violet-800 shadow" data-moves>
          👆 {moves} / en az {min}
        </span>
      </div>

      <div className="mx-auto grid max-w-2xl grid-cols-3 gap-1 rounded-[2rem] bg-gradient-to-b from-sky-100 to-violet-200 p-3 pb-0 shadow-xl ring-4 ring-violet-200" data-pegs>
        {[0, 1, 2].map((peg) => {
          const disks = st
            .map((p, d) => (p === peg ? d : -1))
            .filter((d) => d >= 0)
            .sort((a, b) => b - a); // alttan üste: büyükten küçüğe
          const isHint = hintMove && (hintMove[0] === peg || hintMove[1] === peg);
          return (
            <button
              key={peg}
              onClick={() => tap(peg)}
              className={`relative flex h-64 flex-col-reverse items-center rounded-t-2xl pb-2 transition sm:h-72 ${held === peg ? 'bg-white/60' : 'hover:bg-white/30'} ${isHint ? 'animate-pulse bg-amber-200/70' : ''} ${shake === peg ? 'animate-wiggle bg-rose-200/60' : ''}`}
              aria-label={`${peg + 1}. direk${peg === lv.target ? ', hedef' : ''}`}
              data-peg={peg}
            >
              <span className="absolute bottom-2 left-1/2 top-6 w-2.5 -translate-x-1/2 rounded-full bg-amber-800" />
              {peg === lv.target && <span className="absolute left-1/2 top-0 -translate-x-1/2 text-2xl">🏁</span>}
              <span className="relative z-10 mb-0 h-3 w-[96%] rounded-full bg-amber-900" />
              {disks.map((d, k) => {
                const lifted = held === peg && k === disks.length - 1;
                return (
                  <span
                    key={d}
                    className={`relative z-10 h-6 rounded-full border-2 border-black/20 shadow transition-transform sm:h-7 ${lifted ? '-translate-y-6' : ''}`}
                    style={{ width: `${30 + (d / Math.max(1, n - 1)) * 66}%`, background: RING[d % RING.length] }}
                    data-disk={d}
                  />
                );
              })}
            </button>
          );
        })}
      </div>
      <div className="mx-auto grid max-w-2xl grid-cols-3 text-center text-sm font-bold text-violet-800">
        <span>1. direk</span>
        <span>2. direk</span>
        <span>3. direk</span>
      </div>
      <p className="min-h-[1.75rem] text-center text-lg font-bold text-violet-800" aria-live="polite">
        {held !== null ? 'Halkayı hangi direğe koyalım?' : 'Bir direğe dokun, en üstteki halkayı kaldır.'}
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        <button onClick={hint} disabled={hints <= 0 || !!won} className="btn-secondary !py-2 !text-base" data-hint>
          <Lightbulb size={20} className="text-amber-500" /> İpucu ({hints})
        </button>
        <button onClick={undo} disabled={!past.length || !!won} className="btn-secondary !py-2 !text-base" data-undo>
          <Undo2 size={20} /> Geri al
        </button>
        <button
          onClick={() => {
            setSt(lv.start);
            setPast([]);
            setHeld(null);
            setHintMove(null);
          }}
          disabled={!!won}
          className="btn-secondary !py-2 !text-base"
        >
          <RotateCcw size={20} /> Baştan
        </button>
      </div>

      {won && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-violet-950/40 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Kule bitti">
          <div className="w-full max-w-sm animate-bounce-in space-y-3 rounded-[2rem] bg-white p-6 text-center shadow-2xl ring-8 ring-violet-200">
            <p className="text-6xl">🗼</p>
            <p className="text-3xl font-bold text-violet-800">Kule taşındı!</p>
            <p className="text-slate-600">
              {won.moves} hamle. En az {min} hamlede yapılabilir.{won.moves === min && !usedHint ? ' Kusursuz! 💍' : ''}
            </p>
            {won.gain > 0 && <p className="mx-auto w-fit rounded-full bg-amber-100 px-5 py-2 text-2xl font-bold text-amber-700">⭐ +{won.gain}</p>}
            <div className="flex justify-center gap-2">
              <button onClick={onMap} className="btn-secondary">
                <MapIcon /> Kuleler
              </button>
              {level < LEVEL_COUNT && (
                <button onClick={onNext} className="btn-primary !bg-violet-600 !shadow-[0_5px_0_#4c1d95]" data-next>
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
