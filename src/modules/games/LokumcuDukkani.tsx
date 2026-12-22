import confetti from 'canvas-confetti';
import { ArrowLeft, Lightbulb, Map as MapIcon, RotateCcw, Undo2, Volume2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  CAPACITY,
  FLAVORS,
  LEVEL_COUNT,
  MASTER_FROM,
  MYSTERY_FROM,
  applyMove,
  configFor,
  hintFor,
  isComplete,
  isWon,
  makeLevel,
  moveCount,
  type Jars,
} from '../../lib/lokumPuzzle';
import { sfx } from '../../lib/sfx';
import { speak } from '../../lib/speech';

/**
 * LOKUMCU DÜKKÂNI — kelimeden bağımsız, aşamalı renk ayırma bulmacası (8–10 yaş).
 * Kavanoza dokun, sonra lokumu koyacağın kavanoza dokun. Aynı çeşit lokumlar aynı kavanoza!
 * Süre yok, can yok. Sınırsız geri alma; her seviyede 3 ipucu. 21. seviyeden sonra gizemli kutular.
 */

const INTRO =
  'Lokumcu Dükkânı. Lokumlar karışmış! Bir kavanoza dokun, sonra lokumu koyacağın kavanoza dokun. Lokum, yalnızca boş kavanoza ya da aynı çeşit lokumun üstüne gider. Her kavanozda tek çeşit lokum olsun.';
const HINTS_PER_LEVEL = 3;
const CONFETTI = ['#f9a8d4', '#86efac', '#fde047', '#fdba74', '#d8b4fe', '#ffffff'];

interface Snap {
  jars: Jars;
  /** her lokum için: gizemli kutuda mı? (jars ile aynı şekil) */
  hidden: boolean[][];
}

export function LokumcuDukkani({ onExit }: { onExit: () => void }) {
  const { progress } = useApp();
  const [level, setLevel] = useState<number | null>(null);
  const results = progress.extra.lokum;
  const done = results.filter((v) => v > 0).length;
  const firstOpen = results.findIndex((v) => !v) + 1 || results.length + 1;

  useEffect(() => {
    const t = setTimeout(() => void speak(INTRO), 400);
    return () => clearTimeout(t);
  }, []);

  if (level) return <Shop key={level} level={level} onMap={() => setLevel(null)} onNext={() => setLevel(level < LEVEL_COUNT ? level + 1 : null)} />;

  return (
    <div className="space-y-4" data-lokum-map>
      <div className="flex flex-wrap items-center gap-3">
        <button onClick={onExit} className="btn-secondary !px-3 !py-2 !text-base">
          <ArrowLeft size={20} /> Oyunlar
        </button>
        <h2 className="flex-1 text-2xl font-bold text-rose-800">🍬 Lokumcu Dükkânı</h2>
        <span className="rounded-full bg-white px-3 py-1 font-bold text-rose-700 shadow">
          🫙 {done}/{LEVEL_COUNT}
        </span>
        <button onClick={() => void speak(INTRO)} className="grid h-11 w-11 place-items-center rounded-full bg-rose-500 text-white shadow" aria-label="Nasıl oynanır">
          <Volume2 />
        </button>
      </div>
      <Awning />
      <p className="rounded-2xl bg-white/80 px-4 py-2 text-center text-slate-600">
        Karışan lokumları çeşit çeşit kavanozlara diz. Her yeni seviye <b>+2 ⭐</b>, ipucusuz bitirirsen <b>+1 ⭐</b> daha. {MYSTERY_FROM}. seviyeden sonra <b>gizemli kutular</b>{' '}
        seni bekliyor!
      </p>
      {(
        [
          [1, MASTER_FROM - 1],
          [MASTER_FROM, LEVEL_COUNT],
        ] as const
      ).map(([from, to]) => (
        <section key={from} className="space-y-2" data-lokum-section={from}>
          {from === MASTER_FROM && (
            <div className="rounded-2xl bg-gradient-to-r from-rose-700 to-amber-600 px-4 py-2 text-white shadow">
              <h3 className="text-xl font-bold">🏆 Usta Dükkân</h3>
              <p className="text-sm font-bold text-white/90">Burada yalnızca bir boş kavanoz var. Her hamleyi önceden düşün; sıkışırsan geri al!</p>
            </div>
          )}
          <div
            className={`grid grid-cols-3 gap-3 rounded-[2rem] p-4 shadow-inner ring-2 sm:grid-cols-5 lg:grid-cols-6 ${from === MASTER_FROM ? 'bg-gradient-to-b from-amber-100 via-rose-100 to-amber-200 ring-amber-300' : 'bg-gradient-to-b from-rose-100 via-amber-50 to-pink-100 ring-rose-200'}`}
          >
            {Array.from({ length: to - from + 1 }, (_, i) => from + i).map((l) => {
              const r = results[l - 1] ?? 0;
              const open = l <= firstOpen || r > 0;
              const next = !r && open;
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
                      ? 'bg-gradient-to-b from-pink-300 to-rose-500 text-white shadow-[0_5px_0_#9f1239]'
                      : next
                        ? 'animate-pulse bg-gradient-to-b from-amber-300 to-orange-500 text-white shadow-[0_5px_0_#9a3412] ring-4 ring-white'
                        : 'bg-white/70 text-slate-400'
                  }`}
                  aria-label={`Seviye ${l}${r ? ', bitti' : open ? '' : ', kilitli'}`}
                >
                  {r >= 2 && (
                    <span className="absolute right-2 top-1 text-sm" aria-label="ipucusuz">
                      🧠
                    </span>
                  )}
                  <span className="text-3xl sm:text-4xl">{r ? '🍬' : open ? (cfg.mystery ? '🎁' : '🫙') : '🔒'}</span>
                  <span className="text-lg leading-none">{l}</span>
                  <span className={`text-xs ${r || next ? 'text-white/85' : ''}`}>
                    {cfg.colors} çeşit{cfg.empty === 1 ? ' · 1 boş' : ''}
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

function Shop({ level, onMap, onNext }: { level: number; onMap: () => void; onNext: () => void }) {
  const { completeLokum } = useApp();
  const lv = useMemo(() => makeLevel(level), [level]);
  const initial = useMemo<Snap>(() => ({ jars: lv.jars, hidden: lv.jars.map((j) => j.map((_, i) => i < Math.min(lv.hiddenDepth, j.length - 1))) }), [lv]);
  const [snap, setSnap] = useState<Snap>(initial);
  const [history, setHistory] = useState<Snap[]>([]);
  const [sel, setSel] = useState<number | null>(null);
  const [shake, setShake] = useState<number | null>(null);
  const [glow, setGlow] = useState<[number, number] | null>(null);
  const [hints, setHints] = useState(HINTS_PER_LEVEL);
  const [usedHint, setUsedHint] = useState(false);
  const [moves, setMoves] = useState(0);
  const [note, setNote] = useState('');
  const [won, setWon] = useState<{ stars: number; clean: boolean } | null>(null);

  const { jars, hidden } = snap;
  const solved = isWon(jars);
  const stuck = useMemo(() => !solved && !jars.some((_, a) => jars.some((__, b) => moveCount(jars, a, b) > 0)), [jars, solved]);
  const doneJars = jars.filter(isComplete).length;

  useEffect(() => {
    if (!solved || won) return;
    const t = setTimeout(() => {
      sfx.bloom();
      void confetti({ particleCount: 110, spread: 110, startVelocity: 28, gravity: 0.7, scalar: 1.2, colors: CONFETTI, origin: { y: 0.55 }, zIndex: 70 });
      const clean = !usedHint;
      const stars = completeLokum(level, clean);
      setWon({ stars, clean });
      void speak(stars ? `Afiyet olsun! Bütün kavanozlar hazır. ${stars} yıldız kazandın!` : 'Afiyet olsun! Bütün kavanozlar yine hazır.', { pitch: 1.1 });
    }, 500);
    return () => clearTimeout(t);
  }, [solved, won, completeLokum, level, usedHint]);

  useEffect(() => {
    if (stuck) setNote('Hamle kalmadı! Geri al ya da baştan başla.');
  }, [stuck]);

  const doMove = (a: number, b: number) => {
    const n = moveCount(jars, a, b);
    if (!n) return false;
    const nj = applyMove(jars, a, b);
    const nh = hidden.map((h) => h.slice());
    const moved = nh[a].splice(nh[a].length - n, n).map(() => false);
    nh[b].push(...moved);
    // üste çıkan gizemli kutu açılır
    for (const h of nh) if (h.length) h[h.length - 1] = false;
    setHistory((hs) => [...hs, snap]);
    setSnap({ jars: nj, hidden: nh });
    setMoves((m) => m + 1);
    setNote('');
    if (isComplete(nj[b])) {
      sfx.link();
      const name = FLAVORS[nj[b][0]].name;
      setNote(`${FLAVORS[nj[b][0]].emoji} ${name[0].toLocaleUpperCase('tr')}${name.slice(1)} lokumları hazır!`);
    } else sfx.drop();
    return true;
  };

  const tap = (i: number) => {
    if (solved) return;
    if (sel === null) {
      if (!jars[i].length || isComplete(jars[i])) {
        setShake(i);
        setTimeout(() => setShake(null), 400);
        return;
      }
      sfx.rotate();
      setSel(i);
      return;
    }
    if (sel === i) {
      setSel(null);
      return;
    }
    if (doMove(sel, i)) {
      setSel(null);
      setGlow(null);
      return;
    }
    // olmadıysa: dolu kavanoza dokunduysa seçimi oraya geçir
    if (jars[i].length && !isComplete(jars[i])) {
      sfx.rotate();
      setSel(i);
      return;
    }
    sfx.wrong();
    setShake(i);
    setNote('Lokum yalnızca boş kavanoza ya da aynı çeşidin üstüne gider.');
    setTimeout(() => setShake(null), 400);
  };

  const undo = () => {
    if (!history.length || solved) return;
    setSnap(history[history.length - 1]);
    setHistory((hs) => hs.slice(0, -1));
    setSel(null);
    setNote('');
    sfx.rotate();
  };

  const reset = () => {
    if (solved) return;
    setSnap(initial);
    setHistory([]);
    setSel(null);
    setMoves(0);
    setNote('');
    sfx.rotate();
  };

  const hint = () => {
    if (hints <= 0 || solved) return;
    const h = hintFor(jars);
    if (!h) {
      setNote('Bu durumdan çıkış zor görünüyor. Birkaç hamle geri al!');
      sfx.wrong();
      return;
    }
    setHints((n) => n - 1);
    setUsedHint(true);
    setSel(h[0]);
    setGlow(h);
    sfx.power();
    setNote('Parlayan kavanozdaki lokumu, yeşil parlayan kavanoza taşı.');
  };

  return (
    <div className="space-y-3" data-lokum-level={level}>
      <div className="flex flex-wrap items-center gap-2">
        <button onClick={onMap} className="btn-secondary !px-3 !py-2 !text-base">
          <MapIcon size={20} /> Seviyeler
        </button>
        <h2 className="flex-1 whitespace-nowrap text-2xl font-bold text-rose-800">🍬 Seviye {level}</h2>
        <span className="rounded-full bg-white px-3 py-1 font-bold text-rose-700 shadow" aria-label="Hazır kavanoz">
          🫙 {doneJars}/{lv.colors}
        </span>
        <span className="rounded-full bg-white px-3 py-1 font-bold text-slate-600 shadow">👆 {moves}</span>
      </div>

      <div className="rounded-[2rem] bg-gradient-to-b from-amber-800 to-amber-950 p-3 shadow-xl ring-4 ring-amber-300 sm:p-4" data-board>
        <Awning small />
        <div className="mt-3 flex flex-wrap justify-center gap-x-2 gap-y-4 sm:gap-x-4">
          {jars.map((j, i) => (
            <Jar key={i} index={i} pieces={j} hidden={hidden[i]} selected={sel === i} target={glow?.[1] === i} shake={shake === i} onTap={() => tap(i)} />
          ))}
        </div>
      </div>

      <p className="min-h-[1.75rem] text-center text-lg font-bold text-rose-800" aria-live="polite" data-note>
        {note}
      </p>

      <div className="flex flex-wrap justify-center gap-2">
        <button onClick={undo} disabled={!history.length || solved} className="btn-secondary !py-2 !text-base" data-undo>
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
        <div className="fixed inset-0 z-50 grid place-items-center bg-rose-950/40 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Seviye bitti">
          <div className="w-full max-w-sm animate-bounce-in space-y-3 rounded-[2rem] bg-white p-6 text-center shadow-2xl ring-8 ring-rose-200">
            <p className="text-6xl">🫙🍬🫙</p>
            <p className="text-3xl font-bold text-rose-700">Afiyet olsun!</p>
            <p className="text-slate-600">
              {moves} hamlede {lv.colors} kavanoz hazırlandı.{won.clean && ' Hiç ipucu almadın! 🧠'}
            </p>
            {won.stars > 0 && <p className="mx-auto w-fit rounded-full bg-amber-100 px-5 py-2 text-2xl font-bold text-amber-700">⭐ +{won.stars}</p>}
            <div className="flex justify-center gap-2">
              <button onClick={onMap} className="btn-secondary">
                <MapIcon /> Seviyeler
              </button>
              {level < LEVEL_COUNT && (
                <button onClick={onNext} className="btn-primary !bg-rose-600 !shadow-[0_5px_0_#9f1239]" data-next>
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

/** Dükkân tentesi: kırmızı-beyaz çizgili */
function Awning({ small = false }: { small?: boolean }) {
  return (
    <div className={`relative overflow-hidden rounded-2xl ${small ? 'h-6' : 'h-10'}`} aria-hidden>
      <div className="absolute inset-0" style={{ background: 'repeating-linear-gradient(90deg,#e30a17 0 28px,#fff7ed 28px 56px)' }} />
      <div className="absolute inset-x-0 bottom-0 h-3" style={{ background: 'radial-gradient(circle at 14px 0,transparent 9px,#fff7ed 10px) 0 0/28px 12px repeat-x' }} />
    </div>
  );
}

function Jar({
  index,
  pieces,
  hidden,
  selected,
  target,
  shake,
  onTap,
}: {
  index: number;
  pieces: number[];
  hidden: boolean[];
  selected: boolean;
  target: boolean;
  shake: boolean;
  onTap: () => void;
}) {
  const complete = isComplete(pieces);
  const label = pieces.length
    ? `Kavanoz ${index + 1}: ${pieces.map((c, k) => (hidden[k] ? 'gizemli kutu' : FLAVORS[c].name)).join(', ')}${complete ? ', hazır' : ''}`
    : `Kavanoz ${index + 1}: boş`;
  return (
    <button
      onClick={onTap}
      data-jar={index}
      data-count={pieces.length}
      data-complete={complete ? '1' : '0'}
      aria-label={label}
      aria-pressed={selected}
      className={`relative flex w-[3.6rem] flex-col items-center transition-transform duration-200 sm:w-20 ${selected ? '-translate-y-3' : ''} ${shake ? 'animate-wiggle' : ''}`}
    >
      {/* kapak */}
      <div
        className={`z-10 h-3 rounded-t-lg transition-all duration-500 sm:h-4 ${complete ? 'w-[110%] bg-gradient-to-b from-amber-400 to-amber-600 shadow' : 'w-[70%] bg-transparent'}`}
        aria-hidden
      />
      <div
        className={`relative flex h-[14.5rem] w-full flex-col-reverse items-center gap-1 rounded-b-[1.4rem] rounded-t-md border-[3px] px-1 pb-1.5 pt-2 sm:h-[19rem] ${
          selected ? 'border-yellow-300 bg-white/40 shadow-[0_0_18px_#fde047]' : target ? 'border-lime-300 bg-white/35 shadow-[0_0_18px_#bef264]' : 'border-white/70 bg-white/25'
        }`}
        style={{ backdropFilter: 'blur(2px)' }}
      >
        {pieces.map((c, k) => (
          <Piece key={k} flavor={c} hidden={hidden[k]} lifted={selected && k === pieces.length - 1} />
        ))}
        {/* cam parıltısı */}
        <span className="pointer-events-none absolute left-1.5 top-3 h-[70%] w-1.5 rounded-full bg-white/50" aria-hidden />
        {complete && (
          <span className="pointer-events-none absolute -top-2 right-0 animate-bounce text-xl" aria-hidden>
            ✨
          </span>
        )}
      </div>
      {/* raf */}
      <div className="mt-1 h-2 w-[120%] rounded-full bg-amber-500/80" aria-hidden />
      <span className="sr-only">{CAPACITY - pieces.length} boş yer</span>
    </button>
  );
}

function Piece({ flavor, hidden, lifted }: { flavor: number; hidden: boolean; lifted: boolean }) {
  const f = FLAVORS[flavor];
  if (hidden)
    return (
      <div
        className="grid aspect-square w-full place-items-center rounded-xl border-2 border-amber-300 bg-gradient-to-br from-indigo-700 to-violet-900 text-xl font-bold text-amber-300 shadow-inner sm:text-3xl"
        data-piece="?"
      >
        ?
      </div>
    );
  return (
    <div
      className={`relative grid aspect-square w-full place-items-center rounded-xl text-lg shadow-[inset_0_-5px_0_rgba(0,0,0,0.15)] transition-transform duration-200 sm:text-2xl ${lifted ? '-translate-y-2 scale-105' : ''}`}
      style={{
        background: `radial-gradient(circle at 30% 25%, #fff 0 6%, transparent 7%), linear-gradient(160deg, ${f.colors[0]}, ${f.colors[1]})`,
        border: `2px solid ${f.colors[1]}`,
      }}
      data-piece={flavor}
      title={f.name}
    >
      {/* pudra şekeri */}
      <span
        className="pointer-events-none absolute inset-0 rounded-xl opacity-60"
        style={{ backgroundImage: 'radial-gradient(#fff 1px, transparent 1.4px)', backgroundSize: '7px 7px' }}
        aria-hidden
      />
      <span className="relative drop-shadow">{f.emoji}</span>
    </div>
  );
}
