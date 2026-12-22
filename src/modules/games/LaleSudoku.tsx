import confetti from 'canvas-confetti';
import { ArrowLeft, Eraser, Lightbulb, Map as MapIcon, RotateCcw, Volume2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { BIG_FROM, LEVEL_COUNT, SYMBOLS, configFor, conflicts, isSolved, makeLevel } from '../../lib/sudokuPuzzle';
import { sfx } from '../../lib/sfx';
import { speak } from '../../lib/speech';

/**
 * LALE SUDOKU — resimli sudoku (8–10 yaş). Her satırda, sütunda ve kalın çizgili bölmede her simge bir kez.
 * Bir kareye dokun, sonra alttan simge seç. Aynı simge çakışırsa kırmızı yanar.
 */

const INTRO =
  'Lale Sudoku. Her satırda, her sütunda ve kalın çizgiyle ayrılmış her bölmede, her çiçek yalnızca bir kez olmalı. Boş bir kareye dokun, sonra aşağıdan çiçeği seç. Aynı çiçek iki kez olursa kırmızı yanar.';
const HINTS = 3;

/** Simge çizimleri (viewBox 0–40) */
export function SudokuSymbol({ v, className = 'h-full w-full' }: { v: number; className?: string }) {
  const c = SYMBOLS[v].color;
  const body = [
    // lale
    <g key="0">
      <path d="M20 26 V37" stroke="#15803d" strokeWidth="3" strokeLinecap="round" />
      <path d="M20 34 C14 33 11 29 11 25 C15 26 18 29 20 34 Z" fill="#16a34a" />
      <path d="M20 27 C11 26 9 17 11 7 C14 12 17 13 20 13 C23 13 26 12 29 7 C31 17 29 26 20 27 Z" fill={c} />
      <path d="M20 26 C17 21 17 13 20 5 C23 13 23 21 20 26 Z" fill="#fda4af" />
    </g>,
    // damla
    <path key="1" d="M20 4 C26 13 32 19 32 26 A12 12 0 0 1 8 26 C8 19 14 13 20 4 Z" fill={c} />,
    // yıldız
    <path key="2" d="M20 3 L25 14.5 L37 15.5 L28 23.5 L31 36 L20 29.5 L9 36 L12 23.5 L3 15.5 L15 14.5 Z" fill={c} stroke="#a16207" strokeWidth="1.5" strokeLinejoin="round" />,
    // yaprak
    <g key="3">
      <path d="M8 33 C6 18 16 6 34 6 C34 24 24 34 8 33 Z" fill={c} />
      <path d="M8 33 C14 24 20 18 28 12" stroke="#bbf7d0" strokeWidth="2" fill="none" strokeLinecap="round" />
    </g>,
    // kalp
    <path key="4" d="M20 35 C8 26 3 19 3 13 A8 8 0 0 1 20 9 A8 8 0 0 1 37 13 C37 19 32 26 20 35 Z" fill={c} />,
    // güneş
    <g key="5">
      {Array.from({ length: 8 }, (_, k) => (
        <rect key={k} x="18.5" y="2" width="3" height="8" rx="1.5" fill={c} transform={`rotate(${k * 45} 20 20)`} />
      ))}
      <circle cx="20" cy="20" r="9" fill={c} />
      <circle cx="20" cy="20" r="5" fill="#fed7aa" />
    </g>,
  ][v];
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      {body}
    </svg>
  );
}

export function LaleSudoku({ onExit }: { onExit: () => void }) {
  const { progress } = useApp();
  const [level, setLevel] = useState<number | null>(null);
  const results = progress.extra.sudoku;
  const done = results.filter((v) => v > 0).length;
  const firstOpen = results.findIndex((v) => !v) + 1 || results.length + 1;

  useEffect(() => {
    const t = setTimeout(() => void speak(INTRO), 400);
    return () => clearTimeout(t);
  }, []);

  if (level) return <Garden key={level} level={level} onMap={() => setLevel(null)} onNext={() => setLevel(level < LEVEL_COUNT ? level + 1 : null)} />;

  return (
    <div className="space-y-4" data-sudoku-map>
      <div className="flex flex-wrap items-center gap-3">
        <button onClick={onExit} className="btn-secondary !px-3 !py-2 !text-base">
          <ArrowLeft size={20} /> Oyunlar
        </button>
        <h2 className="flex-1 text-2xl font-bold text-emerald-900">🌷 Lale Sudoku</h2>
        <span className="rounded-full bg-white px-3 py-1 font-bold text-emerald-800 shadow">
          🌷 {done}/{LEVEL_COUNT}
        </span>
        <button onClick={() => void speak(INTRO)} className="grid h-11 w-11 place-items-center rounded-full bg-emerald-700 text-white shadow" aria-label="Nasıl oynanır">
          <Volume2 />
        </button>
      </div>
      <p className="rounded-2xl bg-white/80 px-4 py-2 text-center text-slate-600">
        Her satırda, sütunda ve kalın çizgili bölmede her çiçek <b>bir kez</b> olsun. Her yeni bahçe <b>+2 ⭐</b>, ipucusuz bitirirsen <b>+1 ⭐</b> daha. {BIG_FROM}. bahçeden
        sonra 6 çiçekli büyük bahçeler!
      </p>
      <div className="grid grid-cols-3 gap-3 rounded-[2rem] bg-gradient-to-b from-emerald-100 via-lime-50 to-pink-100 p-4 shadow-inner ring-2 ring-emerald-200 sm:grid-cols-5 lg:grid-cols-6">
        {Array.from({ length: LEVEL_COUNT }, (_, i) => i + 1).map((l) => {
          const r = results[l - 1] ?? 0;
          const open = l <= firstOpen || r > 0;
          const cfg = configFor(l);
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
                  ? 'bg-gradient-to-b from-emerald-400 to-emerald-700 text-white shadow-[0_5px_0_#064e3b]'
                  : open
                    ? 'animate-pulse bg-gradient-to-b from-pink-400 to-rose-500 text-white shadow-[0_5px_0_#9f1239] ring-4 ring-white'
                    : 'bg-white/80 text-slate-400'
              }`}
              aria-label={`Bahçe ${l}${r ? ', bitti' : open ? '' : ', kilitli'}`}
            >
              {r >= 2 && <span className="absolute right-2 top-1 text-sm">🧠</span>}
              <span className="text-3xl sm:text-4xl">{r ? '🌷' : open ? '🌱' : '🔒'}</span>
              <span className="text-lg leading-none">{l}</span>
              <span className={`text-xs ${r || open ? 'text-white/90' : ''}`}>
                {cfg.size}×{cfg.size}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Garden({ level, onMap, onNext }: { level: number; onMap: () => void; onNext: () => void }) {
  const { completeSudoku } = useApp();
  const lv = useMemo(() => makeLevel(level), [level]);
  const { size, boxH, boxW } = lv;
  const [cells, setCells] = useState<number[]>(lv.givens);
  const [sel, setSel] = useState<number | null>(() => lv.givens.indexOf(-1));
  const [hints, setHints] = useState(HINTS);
  const [usedHint, setUsedHint] = useState(false);
  const [flash, setFlash] = useState<number | null>(null);
  const [won, setWon] = useState<{ gain: number } | null>(null);
  const bad = useMemo(() => conflicts(cells, size, boxH, boxW), [cells, size, boxH, boxW]);
  const solved = isSolved(lv, cells);
  const fixed = (i: number) => lv.givens[i] >= 0;
  const filled = cells.filter((v) => v >= 0).length;

  useEffect(() => {
    if (!solved || won) return;
    const t = setTimeout(() => {
      const gain = completeSudoku(level, !usedHint);
      setWon({ gain });
      sfx.bloom();
      void confetti({ particleCount: 110, spread: 110, origin: { y: 0.55 }, zIndex: 70, colors: SYMBOLS.map((s) => s.color) });
      void speak(gain ? `Bahçe çiçek açtı! ${gain} yıldız kazandın.` : 'Bahçe yine çiçek açtı!', { pitch: 1.1 });
    }, 500);
    return () => clearTimeout(t);
  }, [solved, won, completeSudoku, level, usedHint]);

  const put = (v: number) => {
    if (sel === null || sel < 0 || fixed(sel) || solved) return;
    const next = cells.slice();
    next[sel] = v;
    setCells(next);
    if (v >= 0 && conflicts(next, size, boxH, boxW).has(sel)) sfx.wrong();
    else if (v >= 0) sfx.drop();
    // sonraki boş kareye geç
    if (v >= 0) {
      const after = [...next.keys()].find((i) => i > sel && next[i] < 0) ?? next.indexOf(-1);
      if (after >= 0) setSel(after);
    }
  };

  const hint = () => {
    if (hints <= 0 || solved) return;
    const wrong = cells.map((v, i) => (v >= 0 && v !== lv.solution[i] ? i : -1)).filter((i) => i >= 0);
    // seçili boş kare varsa onu, yoksa yanlış ya da boş bir kare
    const pick = sel !== null && sel >= 0 && cells[sel] !== lv.solution[sel] ? sel : (wrong[0] ?? cells.indexOf(-1));
    if (pick < 0) return;
    const next = cells.slice();
    next[pick] = lv.solution[pick];
    setCells(next);
    setSel(pick);
    setFlash(pick);
    setTimeout(() => setFlash(null), 1400);
    setHints((h) => h - 1);
    setUsedHint(true);
    sfx.power();
  };

  return (
    <div className="space-y-3" data-sudoku-level={level}>
      <div className="flex flex-wrap items-center gap-2">
        <button onClick={onMap} className="btn-secondary !px-3 !py-2 !text-base">
          <MapIcon size={20} /> Bahçeler
        </button>
        <h2 className="flex-1 text-2xl font-bold text-emerald-900">🌷 Bahçe {level}</h2>
        <span className="rounded-full bg-white px-3 py-1 font-bold text-emerald-800 shadow" data-filled>
          🌱 {filled}/{size * size}
        </span>
      </div>

      <div className="mx-auto w-full max-w-[min(92vw,28rem)] rounded-[1.5rem] bg-gradient-to-br from-emerald-700 to-lime-800 p-2 shadow-xl ring-4 ring-lime-300 sm:p-3">
        <div className="grid aspect-square gap-0 overflow-hidden rounded-xl bg-emerald-900" style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }} data-board data-size={size} role="grid" aria-label="Sudoku bahçesi">
          {cells.map((v, i) => {
            const r = Math.floor(i / size);
            const c = i % size;
            const isSel = sel === i;
            const sameSym = sel !== null && sel >= 0 && cells[sel] >= 0 && v === cells[sel];
            return (
              <button
                key={i}
                data-cell={i}
                data-value={v}
                data-fixed={fixed(i) || undefined}
                onClick={() => {
                  sfx.click();
                  setSel(i);
                }}
                aria-label={`${r + 1}. satır ${c + 1}. sütun: ${v >= 0 ? SYMBOLS[v].name : 'boş'}${fixed(i) ? ', hazır' : ''}`}
                className={`relative grid place-items-center p-[12%] transition ${
                  bad.has(i) ? 'bg-rose-200' : isSel ? 'bg-amber-200' : fixed(i) ? 'bg-lime-100' : sameSym ? 'bg-emerald-100' : 'bg-white'
                } ${flash === i ? 'animate-pulse' : ''}`}
                style={{
                  borderRight: c < size - 1 ? `${(c + 1) % boxW === 0 ? 3 : 1}px solid ${(c + 1) % boxW === 0 ? '#064e3b' : '#a7f3d0'}` : undefined,
                  borderBottom: r < size - 1 ? `${(r + 1) % boxH === 0 ? 3 : 1}px solid ${(r + 1) % boxH === 0 ? '#064e3b' : '#a7f3d0'}` : undefined,
                }}
              >
                {isSel && <span className="pointer-events-none absolute inset-0 ring-4 ring-inset ring-amber-500" />}
                {v >= 0 && <SudokuSymbol v={v} className={`h-full w-full ${fixed(i) ? '' : 'drop-shadow-[0_2px_0_rgba(0,0,0,0.15)]'}`} />}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mx-auto flex max-w-[min(92vw,28rem)] flex-wrap justify-center gap-2" role="group" aria-label="Çiçekler">
        {Array.from({ length: size }, (_, v) => (
          <button
            key={v}
            onClick={() => put(v)}
            disabled={solved || sel === null || sel < 0 || fixed(sel)}
            className="h-14 w-14 rounded-2xl bg-white p-2 shadow-[0_4px_0_#a7f3d0] ring-2 ring-emerald-200 transition active:translate-y-1 active:shadow-none disabled:opacity-50 sm:h-16 sm:w-16"
            aria-label={SYMBOLS[v].name}
            data-symbol={v}
          >
            <SudokuSymbol v={v} />
          </button>
        ))}
        <button
          onClick={() => put(-1)}
          disabled={solved || sel === null || sel < 0 || fixed(sel)}
          className="grid h-14 w-14 place-items-center rounded-2xl bg-white text-slate-500 shadow-[0_4px_0_#e2e8f0] ring-2 ring-slate-200 active:translate-y-1 active:shadow-none disabled:opacity-50 sm:h-16 sm:w-16"
          aria-label="Sil"
          data-erase
        >
          <Eraser />
        </button>
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        <button onClick={hint} disabled={hints <= 0 || solved} className="btn-secondary !py-2 !text-base" data-hint>
          <Lightbulb size={20} className="text-amber-500" /> İpucu ({hints})
        </button>
        <button
          onClick={() => {
            setCells(lv.givens);
            setSel(lv.givens.indexOf(-1));
          }}
          disabled={solved}
          className="btn-secondary !py-2 !text-base"
        >
          <RotateCcw size={20} /> Baştan
        </button>
      </div>
      {bad.size > 0 && <p className="text-center text-lg font-bold text-rose-600">Kırmızı karelerde aynı çiçek iki kez var. Birini değiştir!</p>}

      {won && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-emerald-950/40 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Bahçe bitti">
          <div className="w-full max-w-sm animate-bounce-in space-y-3 rounded-[2rem] bg-white p-6 text-center shadow-2xl ring-8 ring-emerald-200">
            <p className="text-6xl">🌷🌼🌷</p>
            <p className="text-3xl font-bold text-emerald-800">Bahçe çiçek açtı!</p>
            <p className="text-slate-600">{usedHint ? 'Her çiçek yerini buldu.' : 'Hiç ipucu almadan bitirdin! 🧠'}</p>
            {won.gain > 0 && <p className="mx-auto w-fit rounded-full bg-amber-100 px-5 py-2 text-2xl font-bold text-amber-700">⭐ +{won.gain}</p>}
            <div className="flex justify-center gap-2">
              <button onClick={onMap} className="btn-secondary">
                <MapIcon /> Bahçeler
              </button>
              {level < LEVEL_COUNT && (
                <button onClick={onNext} className="btn-primary !bg-emerald-700 !shadow-[0_5px_0_#064e3b]" data-next>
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
