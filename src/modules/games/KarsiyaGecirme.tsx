import confetti from 'canvas-confetti';
import { ArrowLeft, Lightbulb, Map as MapIcon, RotateCcw, Undo2, Volume2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { LEVELS, LEVEL_COUNT, cross, fits, isDone, solve, startState, type RiverLevel, type RiverState } from '../../lib/riverPuzzle';
import { sfx } from '../../lib/sfx';
import { speak } from '../../lib/speech';

/**
 * KARŞIYA GEÇİRME — nehir geçme mantık bulmacası (8–10 yaş).
 * Salın bulunduğu kıyıdaki karakterlere dokun, sala binsinler; "Karşıya geç" ile sal karşıya gider.
 * Bir kural bozulacaksa sal kalkmaz ve nedeni söylenir. Herkes karşıya geçince bölüm biter.
 */

const INTRO =
  'Karşıya Geçirme. Herkesi nehrin karşı kıyısına geçir. Salın olduğu kıyıdaki birine dokun, sala binsin. Sonra karşıya geç düğmesine bas. Kuralları iyi dinle, bir kural bozulursa sal kalkmaz!';
const HINTS = 3;

export function KarsiyaGecirme({ onExit }: { onExit: () => void }) {
  const { progress } = useApp();
  const [level, setLevel] = useState<number | null>(null);
  const results = progress.extra.nehir;
  const done = results.filter((v) => v > 0).length;
  const firstOpen = results.findIndex((v) => !v) + 1 || results.length + 1;
  const mins = useMemo(() => LEVELS.map((lv) => solve(lv)?.length ?? 0), []);

  useEffect(() => {
    const t = setTimeout(() => void speak(INTRO), 400);
    return () => clearTimeout(t);
  }, []);

  if (level) return <River key={level} level={level} min={mins[level - 1]} onMap={() => setLevel(null)} onNext={() => setLevel(level < LEVEL_COUNT ? level + 1 : null)} />;

  return (
    <div className="space-y-4" data-nehir-map>
      <div className="flex flex-wrap items-center gap-3">
        <button onClick={onExit} className="btn-secondary !px-3 !py-2 !text-base">
          <ArrowLeft size={20} /> Oyunlar
        </button>
        <h2 className="flex-1 text-2xl font-bold text-sky-900">🛶 Karşıya Geçirme</h2>
        <span className="rounded-full bg-white px-3 py-1 font-bold text-sky-800 shadow">
          🏁 {done}/{LEVEL_COUNT}
        </span>
        <button onClick={() => void speak(INTRO)} className="grid h-11 w-11 place-items-center rounded-full bg-sky-700 text-white shadow" aria-label="Nasıl oynanır">
          <Volume2 />
        </button>
      </div>
      <p className="rounded-2xl bg-white/80 px-4 py-2 text-center text-slate-600">
        Herkesi karşı kıyıya geçir, ama <b>kurallara</b> dikkat! Her yeni bulmaca <b>+2 ⭐</b>, ipucusuz ve hatasız bitirirsen <b>+1 ⭐</b> daha. Son bulmaca ünlü{' '}
        <b>Japon bilmecesi</b>!
      </p>
      <div className="grid grid-cols-2 gap-3 rounded-[2rem] bg-gradient-to-b from-sky-100 via-cyan-50 to-emerald-100 p-4 shadow-inner ring-2 ring-sky-200 sm:grid-cols-4">
        {LEVELS.map((lv, i) => {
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
              className={`relative flex min-h-32 flex-col items-center justify-center gap-1 rounded-3xl p-2 text-center font-bold transition active:scale-95 ${
                r
                  ? 'bg-gradient-to-b from-sky-400 to-sky-700 text-white shadow-[0_5px_0_#0c4a6e]'
                  : open
                    ? 'animate-pulse bg-gradient-to-b from-amber-300 to-orange-500 text-white shadow-[0_5px_0_#9a3412] ring-4 ring-white'
                    : 'bg-white/80 text-slate-400'
              }`}
              aria-label={`${l}. bulmaca: ${lv.title}${r ? ', bitti' : open ? '' : ', kilitli'}`}
            >
              {r >= 2 && <span className="absolute right-2 top-1 text-sm">🧠</span>}
              <span className="text-3xl">
                {open
                  ? lv.chars
                      .slice(0, 3)
                      .map((c) => c.emoji)
                      .join('')
                  : '🔒'}
              </span>
              <span className="text-sm leading-tight">
                {l}. {lv.title}
              </span>
              <span className={`text-xs ${r || open ? 'text-white/90' : ''}`}>en az {mins[i]} geçiş</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function River({ level, min, onMap, onNext }: { level: number; min: number; onMap: () => void; onNext: () => void }) {
  const { completeNehir } = useApp();
  const lv: RiverLevel = LEVELS[level - 1];
  const [st, setSt] = useState<RiverState>(() => startState(lv));
  const [past, setPast] = useState<RiverState[]>([]);
  const [raft, setRaft] = useState<string[]>([]);
  const [msg, setMsg] = useState<{ text: string; bad: boolean } | null>(null);
  const [moving, setMoving] = useState(false);
  const [hints, setHints] = useState(HINTS);
  const [hintIds, setHintIds] = useState<string[]>([]);
  const [usedHint, setUsedHint] = useState(false);
  const [mistakes, setMistakes] = useState(0);
  const [won, setWon] = useState<{ gain: number; moves: number } | null>(null);
  const boatSide = st.boat;
  const shownBoat = moving ? 1 - boatSide : boatSide;

  const tellRules = () => void speak(`${lv.story} Kurallar: ${lv.rules.join(' ')}`);
  useEffect(() => {
    const t = setTimeout(tellRules, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const char = (id: string) => lv.chars.find((c) => c.id === id)!;

  const tapChar = (id: string) => {
    if (moving || won) return;
    if (raft.includes(id)) {
      setRaft((r) => r.filter((x) => x !== id));
      sfx.click();
      return;
    }
    if (st.side[id] !== boatSide) {
      void speak('Sal öbür kıyıda. Önce salı getir.');
      return;
    }
    const next = [...raft, id];
    if (!fits(lv, next)) {
      sfx.wrong();
      setMsg({ text: lv.weight ? 'Sal bu kadar ağırlığı taşıyamaz!' : 'Salda yer kalmadı!', bad: true });
      void speak(lv.weight ? 'Sal bu kadar ağırlığı taşıyamaz.' : 'Salda yer kalmadı.');
      return;
    }
    setRaft(next);
    setMsg(null);
    sfx.drop();
  };

  const go = () => {
    if (moving || won) return;
    const r = cross(lv, st, raft);
    if (!r.ok) {
      sfx.wrong();
      setMistakes((m) => m + 1);
      setMsg({ text: r.why, bad: true });
      void speak(`Dur! ${r.why}`);
      return;
    }
    sfx.launch();
    setMoving(true);
    setMsg(null);
    setHintIds([]);
    setTimeout(() => {
      setPast((p) => [...p, st]);
      setSt(r.st);
      setRaft([]);
      setMoving(false);
      if (isDone(lv, r.st)) {
        const moves = past.length + 1;
        const clean = !usedHint && mistakes === 0;
        const gain = completeNehir(level, clean);
        setWon({ gain, moves });
        sfx.fanfare();
        void confetti({ particleCount: 120, spread: 100, origin: { y: 0.5 }, zIndex: 70 });
        void speak(`Harika! Herkes karşıya geçti. ${moves} geçişte bitirdin.${gain ? ` ${gain} yıldız kazandın!` : ''}`);
      }
    }, 750);
  };

  const undo = () => {
    if (!past.length || moving || won) return;
    setSt(past[past.length - 1]);
    setPast((p) => p.slice(0, -1));
    setRaft([]);
    setMsg(null);
    setHintIds([]);
  };

  const restart = () => {
    if (moving) return;
    setSt(startState(lv));
    setPast([]);
    setRaft([]);
    setMsg(null);
    setHintIds([]);
  };

  const hint = () => {
    if (hints <= 0 || moving || won) return;
    const path = solve(lv, st);
    if (!path || !path.length) return;
    const mv = path[0];
    setHints((h) => h - 1);
    setUsedHint(true);
    setRaft([]);
    setHintIds(mv);
    const names = mv.map((id) => char(id).name);
    const text = `İpucu: sala ${names.join(' ile ')} binsin ve karşıya geçsin.`;
    setMsg({ text, bad: false });
    void speak(text);
  };

  const load = lv.weight ? raft.reduce((a, id) => a + (char(id).w ?? 1), 0) : raft.length;

  const Bank = ({ side }: { side: 0 | 1 }) => (
    <div
      className={`flex min-h-56 flex-wrap content-center items-center justify-center gap-1 p-1 sm:gap-1.5 sm:p-2 ${side === 0 ? 'bg-gradient-to-b from-lime-200 to-emerald-300' : 'bg-gradient-to-b from-emerald-200 to-lime-300'}`}
      data-bank={side}
    >
      {lv.chars
        .filter((c) => st.side[c.id] === side && !raft.includes(c.id))
        .map((c) => {
          const usable = side === boatSide && !moving;
          return (
            <button
              key={c.id}
              onClick={() => tapChar(c.id)}
              className={`relative flex h-14 w-12 flex-col items-center justify-center rounded-2xl text-3xl leading-none shadow transition active:scale-90 sm:h-20 sm:w-16 sm:text-4xl ${usable ? 'bg-white/90' : 'bg-white/40 opacity-70'} ${hintIds.includes(c.id) ? 'animate-pulse ring-4 ring-amber-400' : ''}`}
              aria-label={c.name}
              data-char={c.id}
            >
              {c.emoji}
              <span className="mt-0.5 max-w-full truncate text-[10px] font-bold text-slate-700 sm:text-xs">{c.name}</span>
              {c.rows && <span className="absolute -left-1 -top-1 text-base">🛶</span>}
              {lv.weight && <span className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-amber-500 text-xs font-bold text-white">{c.w ?? 1}</span>}
            </button>
          );
        })}
    </div>
  );

  return (
    <div className="space-y-3" data-nehir-level={level}>
      <div className="flex flex-wrap items-center gap-2">
        <button onClick={onMap} className="btn-secondary !px-3 !py-2 !text-base">
          <MapIcon size={20} /> Bulmacalar
        </button>
        <span className="ml-auto rounded-full bg-white px-3 py-1 font-bold text-sky-800 shadow sm:order-last" data-moves>
          ⛵ {past.length} geçiş
        </span>
        <h2 className="w-full text-xl font-bold text-sky-900 sm:w-auto sm:flex-1 sm:text-2xl">
          🛶 {level}. {lv.title}
        </h2>
      </div>

      <div className="mx-auto max-w-3xl rounded-3xl bg-white/90 p-3 shadow ring-1 ring-sky-100">
        <div className="flex items-start gap-2">
          <p className="flex-1 text-slate-700">{lv.story}</p>
          <button onClick={tellRules} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-sky-600 text-white shadow" aria-label="Kuralları dinle">
            <Volume2 size={20} />
          </button>
        </div>
        <ul className="mt-2 space-y-1 text-sm font-bold text-sky-900 sm:text-base" data-rules>
          {lv.rules.map((r) => (
            <li key={r} className="flex gap-2">
              <span>📌</span>
              {r}
            </li>
          ))}
        </ul>
      </div>

      <div className="mx-auto grid max-w-3xl grid-cols-[minmax(0,1fr)_minmax(8.5rem,1.3fr)_minmax(0,1fr)] overflow-hidden rounded-[2rem] shadow-xl ring-4 ring-sky-200" data-river>
        <Bank side={0} />
        <div className="relative min-h-56 bg-gradient-to-b from-sky-300 via-sky-500 to-blue-600">
          <div className="pointer-events-none absolute inset-0 opacity-40 [background:repeating-linear-gradient(170deg,transparent_0_14px,rgba(255,255,255,.5)_14px_16px)]" />
          <div
            className="absolute top-1/2 grid w-[5.5rem] -translate-y-1/2 grid-cols-2 place-items-center gap-0.5 rounded-xl border-b-[6px] border-amber-900 bg-amber-600 p-1 shadow-lg transition-all duration-700 ease-in-out"
            style={{ left: shownBoat === 0 ? '4px' : 'calc(100% - 4px - 5.5rem)' }}
            data-raft={shownBoat}
          >
            {Array.from({ length: Math.max(2, lv.weight ? raft.length : lv.cap) }, (_, i) => {
              const id = raft[i];
              return id ? (
                <button
                  key={id}
                  onClick={() => tapChar(id)}
                  className="grid h-10 w-10 place-items-center rounded-lg bg-white/90 text-3xl"
                  aria-label={`${char(id).name} salda`}
                  data-onraft={id}
                >
                  {char(id).emoji}
                </button>
              ) : (
                <span key={`e${i}`} className="h-10 w-10 rounded-lg border-2 border-dashed border-amber-200/70" />
              );
            })}
          </div>
          <span className="absolute bottom-1 left-1/2 -translate-x-1/2 rounded-full bg-white/80 px-2 text-xs font-bold text-sky-900">
            {lv.weight ? `yük ${load}/${lv.cap}` : `${load}/${lv.cap} kişi`}
          </span>
        </div>
        <Bank side={1} />
      </div>
      <div className="mx-auto flex max-w-3xl justify-between px-2 text-sm font-bold text-slate-500">
        <span>🏠 Başlangıç</span>
        <span>Karşı kıyı 🏁</span>
      </div>

      <p className={`min-h-[1.75rem] text-center text-lg font-bold ${msg?.bad ? 'animate-wiggle text-rose-600' : 'text-sky-800'}`} aria-live="polite" data-msg>
        {msg?.text ?? (raft.length ? 'Hazır olunca karşıya geç!' : 'Sala binecekleri seç.')}
      </p>

      <div className="flex flex-wrap justify-center gap-2">
        <button onClick={go} disabled={moving || !!won} className="btn-primary !bg-sky-600 !shadow-[0_5px_0_#075985]" data-go>
          ⛵ Karşıya geç
        </button>
        <button onClick={hint} disabled={hints <= 0 || moving || !!won} className="btn-secondary !py-2 !text-base" data-hint>
          <Lightbulb size={20} className="text-amber-500" /> İpucu ({hints})
        </button>
        <button onClick={undo} disabled={!past.length || moving || !!won} className="btn-secondary !py-2 !text-base" data-undo>
          <Undo2 size={20} /> Geri al
        </button>
        <button onClick={restart} disabled={moving || !!won} className="btn-secondary !py-2 !text-base">
          <RotateCcw size={20} /> Baştan
        </button>
      </div>
      <p className="text-center text-sm text-slate-500">🛶 işareti olanlar kürek çekebilir.{lv.weight ? ' Sarı sayı ağırlığı gösterir.' : ''}</p>

      {won && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-sky-950/40 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Bulmaca bitti">
          <div className="w-full max-w-sm animate-bounce-in space-y-3 rounded-[2rem] bg-white p-6 text-center shadow-2xl ring-8 ring-sky-200">
            <p className="text-6xl">🏞️</p>
            <p className="text-3xl font-bold text-sky-800">Herkes karşıda!</p>
            <p className="text-slate-600">
              {won.moves} geçişte bitirdin. En az {min} geçişte yapılabilir.
              {!usedHint && mistakes === 0 ? ' Hiç ipucu almadan, kural bozmadan! 🧠' : ''}
            </p>
            {won.gain > 0 && <p className="mx-auto w-fit rounded-full bg-amber-100 px-5 py-2 text-2xl font-bold text-amber-700">⭐ +{won.gain}</p>}
            <div className="flex justify-center gap-2">
              <button onClick={onMap} className="btn-secondary">
                <MapIcon /> Bulmacalar
              </button>
              {level < LEVEL_COUNT && (
                <button onClick={onNext} className="btn-primary !bg-sky-600 !shadow-[0_5px_0_#075985]" data-next>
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
