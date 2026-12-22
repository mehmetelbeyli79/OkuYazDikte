import confetti from 'canvas-confetti';
import { ArrowLeft, Lightbulb, Map as MapIcon, RotateCcw, Volume2 } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { LEVEL_COUNT, MASTER_FROM, YARN, adjacent, configFor, isComplete, isWon, makeLevel, type Paths } from '../../lib/kilimPuzzle';
import { sfx } from '../../lib/sfx';
import { speak } from '../../lib/speech';

/**
 * KİLİM ATÖLYESİ — iplik birleştirme bulmacası (8–10 yaş).
 * Aynı renkteki iki yumağı parmağınla iple birleştir; ipler kesişmesin, bütün kilim dolsun.
 */

const INTRO = 'Kilim Atölyesi. Aynı renkteki iki yumağı parmağınla iple birleştir. İpler birbirini kesemez. Bütün kareler dolunca kilimin dokunmuş olur!';
const HINTS = 3;
/** Haritadaki bölümler: [ilk, son, başlık, not] */
const SECTIONS: [number, number, string, string][] = [
  [1, MASTER_FROM - 1, '', ''],
  [MASTER_FROM, LEVEL_COUNT, '🏆 Usta Kilimleri', 'Büyük tezgâh, uzun ve dolambaçlı ipler. Her kilimde 2 ipucu var.'],
];
const hintsFor = (level: number) => (level >= MASTER_FROM ? 2 : HINTS);

export function KilimAtolyesi({ onExit }: { onExit: () => void }) {
  const { progress } = useApp();
  const [level, setLevel] = useState<number | null>(null);
  const results = progress.extra.kilim;
  const done = results.filter((v) => v > 0).length;
  const firstOpen = results.findIndex((v) => !v) + 1 || results.length + 1;

  useEffect(() => {
    const t = setTimeout(() => void speak(INTRO), 400);
    return () => clearTimeout(t);
  }, []);

  if (level) return <Loom key={level} level={level} onMap={() => setLevel(null)} onNext={() => setLevel(level < LEVEL_COUNT ? level + 1 : null)} />;

  return (
    <div className="space-y-4" data-kilim-map>
      <div className="flex flex-wrap items-center gap-3">
        <button onClick={onExit} className="btn-secondary !px-3 !py-2 !text-base">
          <ArrowLeft size={20} /> Oyunlar
        </button>
        <h2 className="flex-1 text-2xl font-bold text-rose-900">🧶 Kilim Atölyesi</h2>
        <span className="rounded-full bg-white px-3 py-1 font-bold text-rose-800 shadow">
          🟥 {done}/{LEVEL_COUNT}
        </span>
        <button onClick={() => void speak(INTRO)} className="grid h-11 w-11 place-items-center rounded-full bg-rose-700 text-white shadow" aria-label="Nasıl oynanır">
          <Volume2 />
        </button>
      </div>
      <p className="rounded-2xl bg-white/80 px-4 py-2 text-center text-slate-600">
        Aynı renk yumakları birleştir, kilimde boş kare kalmasın. Her yeni kilim <b>+2 ⭐</b>, ipucusuz bitirirsen <b>+1 ⭐</b> daha.
      </p>
      {SECTIONS.map(([from, to, title, note]) => (
        <section key={from} className="space-y-2" data-kilim-section={from}>
          {title && (
            <div className="rounded-2xl bg-gradient-to-r from-rose-800 to-amber-700 px-4 py-2 text-white shadow">
              <h3 className="text-xl font-bold">{title}</h3>
              <p className="text-sm font-bold text-white/90">{note}</p>
            </div>
          )}
          <div
            className="grid grid-cols-3 gap-3 rounded-[2rem] p-4 shadow-inner ring-4 ring-rose-300 sm:grid-cols-5 lg:grid-cols-6"
            style={{
              background:
                from >= MASTER_FROM ? 'repeating-linear-gradient(45deg,#fef3c7 0 14px,#fecaca 14px 28px)' : 'repeating-linear-gradient(45deg,#fff7ed 0 14px,#ffe4e6 14px 28px)',
            }}
          >
            {Array.from({ length: to - from + 1 }, (_, i) => from + i).map((l) => {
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
                      ? 'bg-gradient-to-b from-rose-500 to-rose-800 text-white shadow-[0_5px_0_#4c0519]'
                      : open
                        ? 'animate-pulse bg-gradient-to-b from-amber-300 to-orange-500 text-white shadow-[0_5px_0_#9a3412] ring-4 ring-white'
                        : 'bg-white/80 text-slate-400'
                  }`}
                  aria-label={`Kilim ${l}${r ? ', bitti' : open ? '' : ', kilitli'}`}
                >
                  {r >= 2 && <span className="absolute right-2 top-1 text-sm">🧠</span>}
                  <span className="text-3xl sm:text-4xl">{r ? '🟥' : open ? '🧶' : '🔒'}</span>
                  <span className="text-lg leading-none">{l}</span>
                  <span className={`text-xs ${r || open ? 'text-white/90' : ''}`}>
                    {cfg.size}×{cfg.size} · {cfg.colors} renk
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}

function Loom({ level, onMap, onNext }: { level: number; onMap: () => void; onNext: () => void }) {
  const { completeKilim } = useApp();
  const lv = useMemo(() => makeLevel(level), [level]);
  const n = lv.size;
  const empty = useMemo<Paths>(() => lv.ends.map(() => []), [lv]);
  const [paths, setPaths] = useState<Paths>(empty);
  const [active, setActive] = useState<number | null>(null);
  const [hints, setHints] = useState(hintsFor(level));
  const [usedHint, setUsedHint] = useState(false);
  const [won, setWon] = useState<{ gain: number } | null>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const endColor = useMemo(() => {
    const m = new Map<number, number>();
    lv.ends.forEach(([a, b], c) => {
      m.set(a, c);
      m.set(b, c);
    });
    return m;
  }, [lv]);
  const owner = useMemo(() => {
    const m = new Map<number, number>();
    paths.forEach((p, c) => p.forEach((s) => m.set(s, c)));
    return m;
  }, [paths]);
  const solved = isWon(lv, paths);
  const filled = new Set([...paths.flat(), ...endColor.keys()]).size;
  const connected = paths.filter((p, c) => isComplete(lv, p, c)).length;

  useEffect(() => {
    if (!solved || won) return;
    const t = setTimeout(() => {
      const gain = completeKilim(level, !usedHint);
      setWon({ gain });
      sfx.bloom();
      void confetti({
        particleCount: 110,
        spread: 110,
        origin: { y: 0.55 },
        zIndex: 70,
        colors: YARN,
      });
      void speak(gain ? `Kilim dokundu! ${gain} yıldız kazandın.` : 'Kilim yine çok güzel oldu!', { pitch: 1.1 });
    }, 400);
    return () => clearTimeout(t);
  }, [solved, won, completeKilim, level, usedHint]);

  const cellAt = (e: React.PointerEvent) => {
    const r = boardRef.current!.getBoundingClientRect();
    const col = Math.floor(((e.clientX - r.left) / r.width) * n);
    const row = Math.floor(((e.clientY - r.top) / r.height) * n);
    if (col < 0 || row < 0 || col >= n || row >= n) return -1;
    return row * n + col;
  };

  /** Etkin ipi bir kare uzat (ya da geri sar); kurallar burada */
  const extend = (ps: Paths, c: number, s: number): Paths => {
    const p = ps[c];
    const tail = p[p.length - 1];
    const at = p.indexOf(s);
    if (at >= 0) return ps.map((q, k) => (k === c ? q.slice(0, at + 1) : q)); // geri sar
    if (isComplete(lv, p, c) || !adjacent(tail, s, n)) return ps;
    const ec = endColor.get(s);
    if (ec !== undefined && ec !== c) return ps; // başka rengin yumağı
    // başka bir ipi kesiyorsa o ipi kesilen yerden kısalt
    const o = ps.findIndex((q) => q.includes(s));
    const next = ps.map((q, k) => (k === o && k !== c ? q.slice(0, q.indexOf(s)) : q));
    next[c] = [...p, s];
    return next;
  };

  const onDown = (e: React.PointerEvent) => {
    if (solved) return;
    const s = cellAt(e);
    if (s < 0) return;
    boardRef.current!.setPointerCapture(e.pointerId);
    const ec = endColor.get(s);
    if (ec !== undefined) {
      setActive(ec);
      setPaths((ps) => ps.map((q, k) => (k === ec ? [s] : q)));
      sfx.click();
      return;
    }
    const o = owner.get(s);
    if (o !== undefined) {
      setActive(o);
      setPaths((ps) => ps.map((q, k) => (k === o ? q.slice(0, q.indexOf(s) + 1) : q)));
    }
  };
  const onMove = (e: React.PointerEvent) => {
    if (active === null) return;
    const s = cellAt(e);
    if (s < 0) return;
    setPaths((ps) => {
      const p = ps[active];
      const tail = p[p.length - 1];
      if (s === tail) return ps;
      // hızlı sürüklemede aynı satır/sütundaki ara kareleri sırayla geç
      const tr = Math.floor(tail / n);
      const tc = tail % n;
      const sr = Math.floor(s / n);
      const sc = s % n;
      let out = ps;
      if (tr === sr || tc === sc) {
        const steps = Math.abs(sr - tr) + Math.abs(sc - tc);
        const dr = Math.sign(sr - tr);
        const dc = Math.sign(sc - tc);
        for (let k = 1; k <= steps; k++) {
          const before = out;
          out = extend(out, active, (tr + dr * k) * n + tc + dc * k);
          if (out === before) break;
        }
      } else out = extend(ps, active, s);
      if (out !== ps && isComplete(lv, out[active], active) && !isComplete(lv, p, active)) sfx.correct();
      else if (out !== ps) sfx.drop();
      return out;
    });
  };
  const onUp = () => setActive(null);

  const hint = () => {
    if (hints <= 0 || solved) return;
    const c = paths.findIndex((p, k) => !isComplete(lv, p, k) || p.join() !== lv.solution[k].join());
    if (c < 0) return;
    const sol = lv.solution[c];
    setPaths((ps) => {
      const cells = new Set(sol);
      return ps.map((q, k) => {
        if (k === c) return sol;
        const cut = q.findIndex((s) => cells.has(s));
        return cut >= 0 ? q.slice(0, cut) : q;
      });
    });
    setHints((h) => h - 1);
    setUsedHint(true);
    sfx.power();
  };

  const center = (s: number) => [((s % n) + 0.5) * (100 / n), (Math.floor(s / n) + 0.5) * (100 / n)];

  return (
    <div className="space-y-3" data-kilim-level={level}>
      <div className="flex flex-wrap items-center gap-2">
        <button onClick={onMap} className="btn-secondary !px-3 !py-2 !text-base">
          <MapIcon size={20} /> Kilimler
        </button>
        <h2 className="flex-1 whitespace-nowrap text-2xl font-bold text-rose-900">🧶 Kilim {level}</h2>
        <span className="rounded-full bg-white px-3 py-1 font-bold text-rose-800 shadow" data-connected>
          🔗 {connected}/{lv.ends.length}
        </span>
        <span className="rounded-full bg-white px-3 py-1 font-bold text-slate-600 shadow" data-filled>
          ▦ %{Math.round((filled / (n * n)) * 100)}
        </span>
      </div>

      <div className="mx-auto w-full max-w-[min(92vw,30rem)] rounded-[1.5rem] bg-gradient-to-br from-rose-900 to-amber-900 p-2 shadow-xl ring-4 ring-amber-300 sm:p-3">
        <div
          ref={boardRef}
          className="relative aspect-square touch-none select-none overflow-hidden rounded-xl bg-[#fff7ed]"
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          data-board
          data-size={n}
        >
          {/* doku zemini ve dolan kareler */}
          <div className="absolute inset-0 grid" style={{ gridTemplateColumns: `repeat(${n}, 1fr)` }}>
            {Array.from({ length: n * n }, (_, s) => {
              const o = owner.get(s);
              return (
                <div
                  key={s}
                  data-cell={s}
                  data-owner={o ?? ''}
                  className="border border-amber-200/70 transition-colors duration-200"
                  style={{
                    background: o !== undefined ? `${YARN[o]}38` : undefined,
                  }}
                />
              );
            })}
          </div>
          {/* ipler */}
          <svg viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
            {paths.map((p, c) =>
              p.length > 1 ? (
                <polyline
                  key={c}
                  points={p.map((s) => center(s).join(',')).join(' ')}
                  fill="none"
                  stroke={YARN[c]}
                  strokeWidth={(100 / n) * 0.36}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ) : null,
            )}
            {lv.ends.flatMap(([a, b], c) =>
              [a, b].map((s) => {
                const [x, y] = center(s);
                const r = (100 / n) * 0.36;
                return (
                  <g key={`${c}-${s}`}>
                    <circle cx={x} cy={y} r={r} fill={YARN[c]} stroke="#fff" strokeWidth={r * 0.18} />
                    <path
                      d={`M${x - r * 0.6} ${y - r * 0.2} Q${x} ${y - r * 0.9} ${x + r * 0.6} ${y - r * 0.2} M${x - r * 0.65} ${y + r * 0.25} Q${x} ${y - r * 0.4} ${x + r * 0.65} ${y + r * 0.25}`}
                      fill="none"
                      stroke="#ffffff99"
                      strokeWidth={r * 0.14}
                    />
                  </g>
                );
              }),
            )}
          </svg>
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        <button onClick={hint} disabled={hints <= 0 || solved} className="btn-secondary !py-2 !text-base" data-hint>
          <Lightbulb size={20} className="text-amber-500" /> İpucu ({hints})
        </button>
        <button onClick={() => setPaths(empty)} disabled={solved} className="btn-secondary !py-2 !text-base">
          <RotateCcw size={20} /> Baştan
        </button>
      </div>
      {connected === lv.ends.length && !solved && (
        <p className="text-center text-lg font-bold text-rose-700">Bütün yumaklar bağlandı ama boş kareler var. İpleri boş karelerden geçir!</p>
      )}

      {won && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-rose-950/40 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Kilim bitti">
          <div className="w-full max-w-sm animate-bounce-in space-y-3 rounded-[2rem] bg-white p-6 text-center shadow-2xl ring-8 ring-rose-200">
            <p className="text-6xl">🧶🟥🧶</p>
            <p className="text-3xl font-bold text-rose-800">Kilim dokundu!</p>
            <p className="text-slate-600">{usedHint ? 'Bütün ipler yerine oturdu.' : 'Hiç ipucu almadan dokudun! 🧠'}</p>
            {won.gain > 0 && <p className="mx-auto w-fit rounded-full bg-amber-100 px-5 py-2 text-2xl font-bold text-amber-700">⭐ +{won.gain}</p>}
            <div className="flex justify-center gap-2">
              <button onClick={onMap} className="btn-secondary">
                <MapIcon /> Kilimler
              </button>
              {level < LEVEL_COUNT && (
                <button onClick={onNext} className="btn-primary !bg-rose-700 !shadow-[0_5px_0_#4c0519]" data-next>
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
