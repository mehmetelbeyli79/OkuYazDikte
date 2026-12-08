import confetti from 'canvas-confetti';
import { ArrowLeft, Lightbulb, Map as MapIcon, Music, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { E, LEVEL_COUNT, N, S, W, hintFor, isLeaf, isSolved, makePuzzle, sizeFor, watered } from '../../lib/pipePuzzle';
import { sfx } from '../../lib/sfx';
import { speak } from '../../lib/speech';

/**
 * ÇEŞME YOLU — kelimeden bağımsız, tamamen rahatlatıcı aşamalı bulmaca (8–10 yaş ilgisine uygun).
 * Taş su kanallarına dokunup döndür; çeşmeden çıkan su bütün bahçeye ulaşınca laleler açar.
 * Süre yok, can yok, ceza yok. 30 bahçe: 3×3'ten 7×7'ye. Sakin müzik isteğe bağlı.
 */

const INTRO = 'Çeşme Yolu. Taş kanallara dokunup döndür. Çeşmedeki suyu bütün bahçeye ulaştır, laleler açsın. Acele yok, keyfini çıkar!';
const HINTS_PER_LEVEL = 3;
const MUSIC_KEY = 'okuyaz:cesme-muzik';
const TULIP_COLORS = ['#e11d48', '#db2777', '#f59e0b', '#9333ea', '#ea580c', '#e30a17'];
/** Pentatonik gam: hangi nota gelirse gelsin uyumlu ve sakin */
const PENTA = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33];

export function CesmeYolu({ onExit }: { onExit: () => void }) {
  const { progress } = useApp();
  const [level, setLevel] = useState<number | null>(null);
  const done = progress.extra.cesmeLevel;

  useEffect(() => {
    const t = setTimeout(() => void speak(INTRO), 400);
    return () => clearTimeout(t);
  }, []);

  if (level)
    return (
      <Garden
        key={level}
        level={level}
        onMap={() => setLevel(null)}
        onNext={() => setLevel(level < LEVEL_COUNT ? level + 1 : null)}
      />
    );

  return (
    <div className="space-y-4" data-cesme-map>
      <div className="flex flex-wrap items-center gap-3">
        <button onClick={onExit} className="btn-secondary !px-3 !py-2 !text-base">
          <ArrowLeft size={20} /> Oyunlar
        </button>
        <h2 className="flex-1 text-2xl font-bold text-teal-800">⛲ Çeşme Yolu</h2>
        <span className="rounded-full bg-white px-3 py-1 font-bold text-teal-700 shadow">
          🌷 {done}/{LEVEL_COUNT}
        </span>
        <button onClick={() => void speak(INTRO)} className="grid h-11 w-11 place-items-center rounded-full bg-teal-500 text-white shadow" aria-label="Nasıl oynanır">
          <Volume2 />
        </button>
      </div>
      <p className="rounded-2xl bg-white/80 px-4 py-2 text-center text-slate-600">
        Süre yok, can yok. Kanalları döndür, çeşmenin suyunu bütün bahçeye ulaştır. Her yeni bahçe <b>+2 ⭐</b>.
      </p>
      <div className="grid grid-cols-3 gap-3 rounded-[2rem] bg-gradient-to-b from-sky-100 via-emerald-50 to-lime-100 p-4 shadow-inner ring-2 ring-emerald-200 sm:grid-cols-5 lg:grid-cols-6">
        {Array.from({ length: LEVEL_COUNT }, (_, i) => i + 1).map((l) => {
          const cleared = l <= done;
          const open = l <= done + 1;
          const next = l === done + 1;
          const sz = sizeFor(l);
          return (
            <button
              key={l}
              data-level={l}
              disabled={!open}
              onClick={() => {
                sfx.drop();
                setLevel(l);
              }}
              className={`relative flex aspect-square flex-col items-center justify-center rounded-3xl text-center font-bold transition active:scale-95 ${
                cleared
                  ? 'bg-gradient-to-b from-emerald-300 to-emerald-500 text-white shadow-[0_5px_0_#047857]'
                  : next
                    ? 'animate-pulse bg-gradient-to-b from-sky-300 to-cyan-500 text-white shadow-[0_5px_0_#0e7490] ring-4 ring-white'
                    : 'bg-white/70 text-slate-400'
              }`}
              aria-label={`Bahçe ${l}${cleared ? ', sulandı' : open ? '' : ', kilitli'}`}
            >
              <span className="text-3xl sm:text-4xl">{cleared ? '🌷' : open ? '⛲' : '🔒'}</span>
              <span className="text-lg leading-none">{l}</span>
              <span className={`text-xs ${cleared || next ? 'text-white/85' : ''}`}>
                {sz}×{sz}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Garden({ level, onMap, onNext }: { level: number; onMap: () => void; onNext: () => void }) {
  const { completeCesme } = useApp();
  const puzzle = useMemo(() => makePuzzle(level), [level]);
  const { size, solution, source } = puzzle;
  const [rots, setRots] = useState<number[]>(puzzle.start);
  const [moves, setMoves] = useState(0);
  const [hints, setHints] = useState(HINTS_PER_LEVEL);
  const [glow, setGlow] = useState<number | null>(null);
  const [won, setWon] = useState<{ stars: number } | null>(null);
  const [music, setMusic] = useState(() => localStorage.getItem(MUSIC_KEY) !== '0');

  const water = useMemo(() => watered(solution, rots, size, source), [solution, rots, size, source]);
  const solved = useMemo(() => isSolved(solution, rots, size, source), [solution, rots, size, source]);
  const prevWater = useRef(water.size);

  // su yeni karelere ulaştıkça hafif "plip"
  useEffect(() => {
    if (water.size > prevWater.current) sfx.drop();
    prevWater.current = water.size;
  }, [water]);

  // kazanma
  useEffect(() => {
    if (!solved || won) return;
    const t = setTimeout(() => {
      sfx.bloom();
      void confetti({ particleCount: 90, spread: 100, startVelocity: 25, gravity: 0.6, scalar: 1.1, colors: TULIP_COLORS, origin: { y: 0.55 }, zIndex: 70 });
      const stars = completeCesme(level);
      setWon({ stars });
      void speak(stars ? `Harika! Bahçe çiçek açtı. İki yıldız kazandın!` : 'Harika! Bahçe yine çiçek açtı.', { pitch: 1.1 });
    }, 450);
    return () => clearTimeout(t);
  }, [solved, won, completeCesme, level]);

  // sakin müzik: pentatonik, seyrek ve yumuşak notalar
  useEffect(() => {
    localStorage.setItem(MUSIC_KEY, music ? '1' : '0');
    if (!music) return;
    let last = 3;
    const id = setInterval(() => {
      last = Math.min(PENTA.length - 1, Math.max(0, last + Math.floor(Math.random() * 5) - 2));
      sfx.calmNote(PENTA[last]);
    }, 1500);
    return () => clearInterval(id);
  }, [music]);

  const turn = (i: number) => {
    if (solved) return;
    sfx.rotate();
    setRots((r) => r.map((v, k) => (k === i ? v + 1 : v)));
    setMoves((m) => m + 1);
  };

  const hint = () => {
    if (hints <= 0 || solved) return;
    const h = hintFor(puzzle, rots);
    if (!h) return;
    setHints((n) => n - 1);
    setGlow(h.cell);
    setRots((r) => r.map((v, k) => (k === h.cell ? h.rot : v)));
    sfx.power();
    setTimeout(() => setGlow(null), 900);
  };

  const reset = () => {
    setRots(puzzle.start);
    setMoves(0);
    sfx.rotate();
  };

  return (
    <div className="space-y-3" data-cesme-level={level}>
      <div className="flex flex-wrap items-center gap-2">
        <button onClick={onMap} className="btn-secondary !px-3 !py-2 !text-base">
          <MapIcon size={20} /> Bahçeler
        </button>
        <h2 className="flex-1 text-2xl font-bold text-teal-800">⛲ Bahçe {level}</h2>
        <span className="rounded-full bg-white px-3 py-1 font-bold text-sky-700 shadow" aria-label="Sulanan kareler">
          💧 {water.size}/{solution.length}
        </span>
        <span className="rounded-full bg-white px-3 py-1 font-bold text-slate-600 shadow">🔄 {moves}</span>
      </div>

      <div
        className="mx-auto grid w-full max-w-[min(92vw,560px)] gap-1 rounded-[1.75rem] bg-gradient-to-br from-emerald-700 to-teal-800 p-2 shadow-xl ring-4 ring-amber-200"
        style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
        data-board
      >
        {solution.map((mask, i) => {
          const wet = water.has(i);
          const leaf = i !== source && isLeaf(mask);
          return (
            <button
              key={i}
              onClick={() => turn(i)}
              data-cell={i}
              data-wet={wet ? '1' : '0'}
              aria-label={`Kanal ${Math.floor(i / size) + 1}. satır ${(i % size) + 1}. sütun${wet ? ', sulandı' : ''}`}
              className={`relative aspect-square overflow-hidden rounded-xl transition-colors duration-500 ${wet ? 'bg-gradient-to-br from-lime-200 to-emerald-300' : 'bg-gradient-to-br from-amber-100 to-lime-100'} ${glow === i ? 'ring-4 ring-yellow-300' : ''}`}
            >
              <div className="absolute inset-0 transition-transform duration-200 ease-out" style={{ transform: `rotate(${rots[i] * 90}deg)` }}>
                <Channel mask={mask} wet={wet} />
              </div>
              {i === source && <Fountain />}
              {leaf && <Tulip open={wet} color={TULIP_COLORS[i % TULIP_COLORS.length]} />}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        <button onClick={hint} disabled={hints <= 0 || solved} className="btn-secondary !py-2 !text-base">
          <Lightbulb size={20} className="text-amber-500" /> İpucu ({hints})
        </button>
        <button onClick={reset} disabled={solved} className="btn-secondary !py-2 !text-base">
          <RotateCcw size={20} /> Baştan
        </button>
        <button onClick={() => setMusic((m) => !m)} className="btn-secondary !py-2 !text-base" aria-pressed={music}>
          {music ? <Music size={20} className="text-teal-600" /> : <VolumeX size={20} />} Sakin müzik {music ? 'açık' : 'kapalı'}
        </button>
      </div>

      {won && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-emerald-950/40 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Bahçe sulandı">
          <div className="w-full max-w-sm animate-bounce-in space-y-3 rounded-[2rem] bg-white p-6 text-center shadow-2xl ring-8 ring-emerald-200">
            <p className="text-6xl">🌷⛲🌷</p>
            <p className="text-3xl font-bold text-emerald-700">Bahçe çiçek açtı!</p>
            <p className="text-slate-600">{moves} hamlede bütün kanallara su ulaştı.</p>
            {won.stars > 0 && <p className="mx-auto w-fit rounded-full bg-amber-100 px-5 py-2 text-2xl font-bold text-amber-700">⭐ +{won.stars}</p>}
            <div className="flex justify-center gap-2">
              <button onClick={onMap} className="btn-secondary">
                <MapIcon /> Bahçeler
              </button>
              {level < LEVEL_COUNT && (
                <button onClick={onNext} className="btn-primary !bg-emerald-600 !shadow-[0_5px_0_#047857]" data-next>
                  Sonraki bahçe ▶
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/** Taş su kanalı: merkezden kenarlara kollar; sulanınca içi mavi akar */
function Channel({ mask, wet }: { mask: number; wet: boolean }) {
  const arms = [
    [N, 'M50 50 V0'],
    [E, 'M50 50 H100'],
    [S, 'M50 50 V100'],
    [W, 'M50 50 H0'],
  ] as const;
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden>
      {arms.map(([bit, d]) => (mask & bit ? <path key={bit} d={d} stroke="#a8a29e" strokeWidth="34" /> : null))}
      {arms.map(([bit, d]) => (mask & bit ? <path key={bit} d={d} stroke="#e7e5e4" strokeWidth="26" /> : null))}
      <circle cx="50" cy="50" r="17" fill="#e7e5e4" stroke="#a8a29e" strokeWidth="4" />
      {arms.map(([bit, d]) =>
        mask & bit ? (
          <path
            key={bit}
            d={d}
            stroke={wet ? '#38bdf8' : '#d6d3d1'}
            strokeWidth="13"
            strokeLinecap="round"
            className="transition-[stroke] duration-500"
            strokeDasharray={wet ? '10 6' : undefined}
            style={wet ? { animation: 'energy-flow 0.9s linear infinite' } : undefined}
          />
        ) : null,
      )}
      <circle cx="50" cy="50" r="9" fill={wet ? '#0ea5e9' : '#d6d3d1'} className="transition-[fill] duration-500" />
    </svg>
  );
}

/** Mermer çeşme (dönmez) */
function Fountain() {
  return (
    <svg viewBox="0 0 100 100" className="pointer-events-none absolute inset-[14%]" aria-hidden>
      <rect x="18" y="18" width="64" height="70" rx="6" fill="#f8fafc" stroke="#64748b" strokeWidth="3" />
      <path d="M32 82 V48 C32 34 50 26 50 26 C50 26 68 34 68 48 V82 Z" fill="#0e7490" opacity="0.9" />
      <path d="M38 82 V52 C38 42 50 36 50 36 C50 36 62 42 62 52 V82 Z" fill="#a5f3fc" />
      <rect x="44" y="50" width="12" height="6" rx="2" fill="#b45309" />
      <path d="M50 56 V72" stroke="#0ea5e9" strokeWidth="4" strokeLinecap="round" className="animate-pulse" />
      <rect x="12" y="84" width="76" height="10" rx="4" fill="#94a3b8" />
      <rect x="14" y="12" width="72" height="8" rx="3" fill="#cbd5e1" stroke="#64748b" strokeWidth="2" />
    </svg>
  );
}

/** Uçtaki lale: kuruyken tomurcuk, su gelince açar (dönmez) */
function Tulip({ open, color }: { open: boolean; color: string }) {
  return (
    <svg viewBox="0 0 100 100" className="pointer-events-none absolute inset-[18%]" aria-hidden>
      <path d="M50 92 V58" stroke="#15803d" strokeWidth="5" strokeLinecap="round" />
      <path d="M50 86 C38 84 30 76 28 66 C38 68 46 76 50 86 Z" fill="#22c55e" />
      <path d="M50 80 C62 78 70 70 72 60 C62 62 54 70 50 80 Z" fill="#16a34a" />
      <g
        style={{ transform: open ? 'scale(1)' : 'scale(0.6)', transformOrigin: '50px 58px', transition: 'transform 0.6s cubic-bezier(0.34,1.56,0.64,1)' }}
      >
        {open ? (
          <>
            <path d="M50 60 C34 58 28 42 32 20 C38 32 44 34 50 34 C56 34 62 32 68 20 C72 42 66 58 50 60 Z" fill={color} stroke="#fff" strokeWidth="2" />
            <path d="M50 58 C43 48 43 30 50 12 C57 30 57 48 50 58 Z" fill="#fff" fillOpacity="0.45" />
          </>
        ) : (
          <path d="M50 60 C40 58 38 44 42 30 C46 36 48 38 50 38 C52 38 54 36 58 30 C62 44 60 58 50 60 Z" fill="#84cc16" stroke="#4d7c0f" strokeWidth="2" />
        )}
      </g>
    </svg>
  );
}
