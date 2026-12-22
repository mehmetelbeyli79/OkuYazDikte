import confetti from 'canvas-confetti';
import { ArrowLeft, Lightbulb, Map as MapIcon, Paintbrush, RotateCcw, Volume2, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { LEVEL_COUNT, PICTURES, isSolved, lineDone, makeLevel, type Mark } from '../../lib/ciniPuzzle';
import { sfx } from '../../lib/sfx';
import { speak } from '../../lib/speech';

/**
 * GİZLİ ÇİNİ — resimli mantık bulmacası (8–10 yaş).
 * Satır ve sütun sayıları, yan yana kaç kare boyanacağını söyler. Doğru boyayınca gizli resim renklenir.
 */

const INTRO =
  'Gizli Çini. Satırın yanındaki ve sütunun üstündeki sayılar, o çizgide yan yana kaç kareyi boyayacağını söyler. İki sayı varsa, aralarında en az bir boş kare olur. Emin olduğun boş karelere çarpı koy. Hepsini doğru boyayınca gizli resim ortaya çıkar!';
const HINTS = 3;
const SECTIONS: [number, number, string][] = [
  [1, 8, '5×5 Minik Çiniler'],
  [9, 16, '7×7 Usta Çiniler'],
  [17, LEVEL_COUNT, '8×8 Büyük Çiniler'],
];
const TILE_BG = 'repeating-conic-gradient(from 45deg,#e0f2fe 0 25%,#fff 0 50%) 0 0/28px 28px';

export function GizliCini({ onExit }: { onExit: () => void }) {
  const { progress } = useApp();
  const [level, setLevel] = useState<number | null>(null);
  const results = progress.extra.cini;
  const done = results.filter((v) => v > 0).length;
  const firstOpen = results.findIndex((v) => !v) + 1 || results.length + 1;

  useEffect(() => {
    const t = setTimeout(() => void speak(INTRO), 400);
    return () => clearTimeout(t);
  }, []);

  if (level) return <Board key={level} level={level} onMap={() => setLevel(null)} onNext={() => setLevel(level < LEVEL_COUNT ? level + 1 : null)} />;

  return (
    <div className="space-y-4" data-cini-map>
      <div className="flex flex-wrap items-center gap-3">
        <button onClick={onExit} className="btn-secondary !px-3 !py-2 !text-base">
          <ArrowLeft size={20} /> Oyunlar
        </button>
        <h2 className="flex-1 text-2xl font-bold text-sky-900">🖼️ Gizli Çini</h2>
        <span className="rounded-full bg-white px-3 py-1 font-bold text-sky-800 shadow">
          🖼️ {done}/{LEVEL_COUNT}
        </span>
        <button onClick={() => void speak(INTRO)} className="grid h-11 w-11 place-items-center rounded-full bg-sky-700 text-white shadow" aria-label="Nasıl oynanır">
          <Volume2 />
        </button>
      </div>
      <HowTo />
      <p className="rounded-2xl bg-white/80 px-4 py-2 text-center text-slate-600">
        Her yeni çini <b>+2 ⭐</b>, ipucusuz bitirirsen <b>+1 ⭐</b> daha. Bitirdiğin çinilerin resmini burada görürsün.
      </p>
      {SECTIONS.map(([from, to, title]) => (
        <section key={from} className="space-y-2" data-cini-section={from}>
          <h3 className="text-xl font-bold text-sky-900">{title}</h3>
          <div className="grid grid-cols-3 gap-3 rounded-[2rem] p-4 shadow-inner ring-4 ring-sky-200 sm:grid-cols-4 lg:grid-cols-8" style={{ background: TILE_BG }}>
            {Array.from({ length: to - from + 1 }, (_, i) => from + i).map((l) => {
              const r = results[l - 1] ?? 0;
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
                  className={`relative flex aspect-square flex-col items-center justify-center gap-1 rounded-3xl p-2 text-center font-bold transition active:scale-95 ${
                    r ? 'bg-white text-sky-900 shadow-[0_5px_0_#0c4a6e] ring-2 ring-sky-300' : open ? 'animate-pulse bg-gradient-to-b from-sky-400 to-blue-600 text-white shadow-[0_5px_0_#1e3a8a] ring-4 ring-white' : 'bg-white/80 text-slate-400'
                  }`}
                  aria-label={`Çini ${l}${r ? `, bitti: ${PICTURES[l - 1].name}` : open ? '' : ', kilitli'}`}
                >
                  {r >= 2 && <span className="absolute right-2 top-1 text-sm">🧠</span>}
                  {r ? <Thumb level={l} /> : <span className="text-3xl">{open ? '❓' : '🔒'}</span>}
                  <span className="text-sm leading-none">{r ? PICTURES[l - 1].name : l}</span>
                </button>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}

/** Küçük örnek: "2 1" nasıl okunur */
function HowTo() {
  const row = [1, 1, 0, 1, 0];
  return (
    <div className="flex flex-wrap items-center justify-center gap-3 rounded-2xl bg-sky-50 px-4 py-3 ring-2 ring-sky-200">
      <span className="rounded-lg bg-white px-2 py-1 text-lg font-bold text-sky-900 shadow">2 1</span>
      <span className="text-2xl">→</span>
      <span className="flex gap-1" aria-label="2 dolu, 1 boş, 1 dolu, 1 boş">
        {row.map((v, i) => (
          <span key={i} className={`h-8 w-8 rounded-md ring-2 ring-sky-300 ${v ? 'bg-sky-700' : 'bg-white'}`} />
        ))}
      </span>
      <span className="text-slate-600">önce 2 kare, araya boşluk, sonra 1 kare</span>
    </div>
  );
}

/** Bitmiş çininin küçük renkli resmi */
function Thumb({ level, className = 'h-3/5 w-3/5' }: { level: number; className?: string }) {
  const lv = useMemo(() => makeLevel(level), [level]);
  return (
    <svg viewBox={`0 0 ${lv.size} ${lv.size}`} className={className} aria-hidden>
      {lv.colors.map((c, i) => (c ? <rect key={i} x={i % lv.size} y={Math.floor(i / lv.size)} width="1.02" height="1.02" fill={c} /> : null))}
    </svg>
  );
}

function Board({ level, onMap, onNext }: { level: number; onMap: () => void; onNext: () => void }) {
  const { completeCini } = useApp();
  const lv = useMemo(() => makeLevel(level), [level]);
  const n = lv.size;
  const [marks, setMarks] = useState<Mark[]>(() => Array(n * n).fill(0));
  const [tool, setTool] = useState<1 | 2>(1);
  const [hints, setHints] = useState(HINTS);
  const [usedHint, setUsedHint] = useState(false);
  const [flash, setFlash] = useState<number | null>(null);
  const [won, setWon] = useState<{ gain: number } | null>(null);
  /** sürükleme: hangi değeri yazıyoruz, hangi satır/sütunda kalıyoruz */
  const drag = useRef<{ value: Mark; start: number; axis: 'r' | 'c' | null } | null>(null);
  const solved = isSolved(lv, marks);

  useEffect(() => {
    if (!solved || won) return;
    const t = setTimeout(() => {
      const gain = completeCini(level, !usedHint);
      setWon({ gain });
      sfx.bloom();
      void confetti({ particleCount: 110, spread: 110, origin: { y: 0.55 }, zIndex: 70, colors: [...new Set(lv.colors.filter(Boolean))] });
      void speak(gain ? `Harika! Gizli resim: ${lv.name}. ${gain} yıldız kazandın.` : `Gizli resim: ${lv.name}!`, { pitch: 1.1 });
    }, 700);
    return () => clearTimeout(t);
  }, [solved, won, completeCini, level, usedHint, lv]);

  const cellFrom = (e: React.PointerEvent) => {
    const el = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
    const v = el?.closest<HTMLElement>('[data-cell]')?.dataset.cell;
    return v === undefined ? -1 : Number(v);
  };
  const paint = (i: number, value: Mark) =>
    setMarks((m) => {
      if (m[i] === value) return m;
      const next = m.slice();
      next[i] = value;
      return next;
    });

  const onDown = (e: React.PointerEvent) => {
    if (solved) return;
    const i = cellFrom(e);
    if (i < 0) return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    const value: Mark = marks[i] === tool ? 0 : tool;
    drag.current = { value, start: i, axis: null };
    paint(i, value);
    if (value === 1) sfx.drop();
    else sfx.click();
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const i = cellFrom(e);
    if (i < 0 || i === d.start) return;
    // sürüklerken ilk yöne kilitlen: yalnız aynı satır ya da sütun
    const sameRow = Math.floor(i / n) === Math.floor(d.start / n);
    const sameCol = i % n === d.start % n;
    if (!d.axis) d.axis = sameRow ? 'r' : sameCol ? 'c' : null;
    if (!d.axis) return;
    const r0 = Math.floor(d.start / n);
    const c0 = d.start % n;
    const target = d.axis === 'r' ? r0 * n + (i % n) : Math.floor(i / n) * n + c0;
    // başlangıçtan hedefe kadar aradaki kareleri de doldur
    const step = d.axis === 'r' ? Math.sign((target % n) - c0) : Math.sign(Math.floor(target / n) - r0) * n;
    setMarks((m) => {
      const next = m.slice();
      for (let k = d.start; ; k += step) {
        next[k] = d.value;
        if (k === target) break;
      }
      return next;
    });
  };
  const onUp = () => {
    drag.current = null;
  };

  const hint = () => {
    if (hints <= 0 || solved) return;
    // önce yanlış boyanmış kare, yoksa boyanması gereken bir kare
    const wrong = marks.map((m, i) => (m === 1 && !lv.solution[i] ? i : -1)).filter((i) => i >= 0);
    const missing = marks.map((m, i) => (m !== 1 && lv.solution[i] ? i : -1)).filter((i) => i >= 0);
    const pool = wrong.length ? wrong : missing;
    if (!pool.length) return;
    const i = pool[Math.floor(Math.random() * pool.length)];
    paint(i, lv.solution[i] ? 1 : 2);
    setFlash(i);
    setTimeout(() => setFlash(null), 1400);
    setHints((h) => h - 1);
    setUsedHint(true);
    sfx.power();
    void speak(wrong.length ? 'Bu kare boş kalmalı.' : 'Bu kare boyanmalı.');
  };

  const rowOk = (r: number) => lineDone(lv.rowClues[r], marks.slice(r * n, r * n + n));
  const colOk = (c: number) =>
    lineDone(
      lv.colClues[c],
      Array.from({ length: n }, (_, r) => marks[r * n + c]),
    );
  const clueText = (c: number[]) => (c.length ? c : [0]);
  const fontSize = n <= 5 ? 'text-lg sm:text-2xl' : n <= 7 ? 'text-base sm:text-xl' : 'text-sm sm:text-lg';

  return (
    <div className="space-y-3" data-cini-level={level}>
      <div className="flex flex-wrap items-center gap-2">
        <button onClick={onMap} className="btn-secondary !px-3 !py-2 !text-base">
          <MapIcon size={20} /> Çiniler
        </button>
        <h2 className="flex-1 text-2xl font-bold text-sky-900">🖼️ Çini {level}</h2>
        <span className="rounded-full bg-white px-3 py-1 font-bold text-sky-800 shadow" data-painted>
          🖌️ {marks.filter((m) => m === 1).length}
        </span>
      </div>

      <div className="mx-auto w-full max-w-[min(94vw,32rem)] rounded-[1.5rem] bg-gradient-to-br from-sky-800 to-blue-950 p-2 shadow-xl ring-4 ring-sky-300 sm:p-3">
        <div
          className={`grid touch-none select-none gap-px rounded-xl bg-sky-100 p-1 font-bold ${fontSize}`}
          style={{ gridTemplateColumns: `auto repeat(${n}, minmax(0, 1fr))` }}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          data-board
          data-size={n}
        >
          <div />
          {Array.from({ length: n }, (_, c) => (
            <div key={`c${c}`} className={`flex flex-col items-center justify-end pb-1 leading-tight ${colOk(c) ? 'text-emerald-600' : 'text-sky-950'}`} data-col-clue={c}>
              {clueText(lv.colClues[c]).map((v, k) => (
                <span key={k}>{v}</span>
              ))}
            </div>
          ))}
          {Array.from({ length: n }, (_, r) => [
            <div key={`r${r}`} className={`flex items-center justify-end gap-1.5 pr-1.5 ${rowOk(r) ? 'text-emerald-600' : 'text-sky-950'}`} data-row-clue={r}>
              {clueText(lv.rowClues[r]).map((v, k) => (
                <span key={k}>{v}</span>
              ))}
            </div>,
            ...Array.from({ length: n }, (_, c) => {
              const i = r * n + c;
              const m = marks[i];
              const color = won ? lv.colors[i] || '#fff' : m === 1 ? '#0c4a6e' : '#fff';
              // 8×8 tahtada ortadan geçen kalın çizgi saymayı kolaylaştırır
              const thick = n === 8 ? 4 : -1;
              return (
                <div
                  key={i}
                  data-cell={i}
                  data-mark={m}
                  className={`relative aspect-square transition-colors duration-500 ${flash === i ? 'animate-pulse ring-4 ring-amber-400' : ''}`}
                  style={{
                    background: color,
                    boxShadow: `${c === thick ? 'inset 2px 0 0 #0c4a6e,' : ''}${r === thick ? 'inset 0 2px 0 #0c4a6e,' : ''} 0 0 0 0 transparent`,
                  }}
                >
                  {m === 2 && !won && <X className="absolute inset-[15%] h-[70%] w-[70%] text-slate-400" strokeWidth={3} />}
                </div>
              );
            }),
          ])}
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        <div className="flex rounded-full bg-white p-1 shadow ring-2 ring-sky-200" role="radiogroup" aria-label="Kalem">
          {(
            [
              [1, 'Boya', <Paintbrush key="b" size={20} />],
              [2, 'Çarpı', <X key="x" size={20} />],
            ] as const
          ).map(([v, label, icon]) => (
            <button
              key={v}
              role="radio"
              aria-checked={tool === v}
              onClick={() => setTool(v)}
              className={`flex items-center gap-1 rounded-full px-4 py-2 text-base font-bold ${tool === v ? 'bg-sky-700 text-white' : 'text-sky-800'}`}
              data-tool={v}
            >
              {icon} {label}
            </button>
          ))}
        </div>
        <button onClick={hint} disabled={hints <= 0 || solved} className="btn-secondary !py-2 !text-base" data-hint>
          <Lightbulb size={20} className="text-amber-500" /> İpucu ({hints})
        </button>
        <button onClick={() => setMarks(Array(n * n).fill(0))} disabled={solved} className="btn-secondary !py-2 !text-base">
          <RotateCcw size={20} /> Baştan
        </button>
      </div>
      <p className="text-center text-sm text-slate-500">Parmağını sürükleyerek bir satırı ya da sütunu tek seferde boyayabilirsin. Tutan sayılar yeşile döner.</p>

      {won && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-sky-950/40 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Çini bitti">
          <div className="w-full max-w-sm animate-bounce-in space-y-3 rounded-[2rem] bg-white p-6 text-center shadow-2xl ring-8 ring-sky-200">
            <Thumb level={level} className="mx-auto h-28 w-28" />
            <p className="text-3xl font-bold text-sky-800">{lv.name}!</p>
            <p className="text-slate-600">{usedHint ? 'Gizli resmi buldun.' : 'Hiç ipucu almadan buldun! 🧠'}</p>
            {won.gain > 0 && <p className="mx-auto w-fit rounded-full bg-amber-100 px-5 py-2 text-2xl font-bold text-amber-700">⭐ +{won.gain}</p>}
            <div className="flex justify-center gap-2">
              <button onClick={onMap} className="btn-secondary">
                <MapIcon /> Çiniler
              </button>
              {level < LEVEL_COUNT && (
                <button onClick={onNext} className="btn-primary !bg-sky-700 !shadow-[0_5px_0_#0c4a6e]" data-next>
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
