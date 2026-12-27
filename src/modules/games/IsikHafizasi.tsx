import confetti from 'canvas-confetti';
import { ArrowLeft, Play, Volume2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { sfx } from '../../lib/sfx';
import { speak } from '../../lib/speech';

/**
 * IŞIK HAFIZASI — görsel sıra hafızası (BİLSEM'deki dikkat–hafıza çalışmalarına benzer).
 * Kareler sırayla yanar; çocuk aynı sırayla (ya da tersten) dokunur. Doğru tekrar → dizi bir uzar.
 * Aynı uzunlukta iki kez yanılınca oyun biter; en uzun doğru dizi rekor olur.
 */

const INTRO =
  'Işık Hafızası. Kareler sırayla yanacak. İyi bak ve aklında tut. Sonra aynı sırayla karelere dokun. Doğru yaparsan dizi bir uzar. Tersten modunda son yanandan başlayarak dokun!';
const TONES = [262, 294, 330, 349, 392, 440, 494, 523, 587, 659, 698, 784, 880, 988, 1047, 1175];
const MAX = 12;
type Phase = 'ready' | 'show' | 'input' | 'ok' | 'fail' | 'over';

export function IsikHafizasi({ onExit }: { onExit: () => void }) {
  const { progress, finishIsik } = useApp();
  const [mode, setMode] = useState<0 | 1 | null>(null);
  const best = progress.extra.isik;

  useEffect(() => {
    const t = setTimeout(() => void speak(INTRO), 400);
    return () => clearTimeout(t);
  }, []);

  if (mode !== null) return <Game key={mode} mode={mode} best={best[mode] ?? 0} onExit={() => setMode(null)} onFinish={(span) => finishIsik(mode, span)} />;

  return (
    <div className="space-y-4" data-isik-menu>
      <div className="flex flex-wrap items-center gap-3">
        <button onClick={onExit} className="btn-secondary !px-3 !py-2 !text-base">
          <ArrowLeft size={20} /> Oyunlar
        </button>
        <h2 className="flex-1 text-2xl font-bold text-indigo-900">💡 Işık Hafızası</h2>
        <button onClick={() => void speak(INTRO)} className="grid h-11 w-11 place-items-center rounded-full bg-indigo-700 text-white shadow" aria-label="Nasıl oynanır">
          <Volume2 />
        </button>
      </div>
      <p className="rounded-2xl bg-white/80 px-4 py-2 text-center text-slate-600">
        Yanan kareleri <b>sırayla</b> aklında tut ve aynı sırayla dokun. Rekorunu geçtiğin her adım <b>+1 ⭐</b> (bir oyunda en çok 5).
      </p>
      <div className="mx-auto grid max-w-2xl gap-4 sm:grid-cols-2">
        {(
          [
            [0, '➡️ Sırayla', 'Yanan sırayla dokun.', 'from-indigo-500 to-sky-500'],
            [1, '⬅️ Tersten', 'Son yanandan başlayarak geriye doğru dokun. Daha zor!', 'from-fuchsia-500 to-rose-500'],
          ] as const
        ).map(([m, t, d, bg]) => (
          <button
            key={m}
            onClick={() => {
              sfx.click();
              setMode(m);
            }}
            className={`flex flex-col items-center gap-2 rounded-3xl bg-gradient-to-br ${bg} p-6 text-white shadow-[0_6px_0_rgb(0_0_0/0.2)] active:translate-y-1 active:shadow-none`}
            data-isik-mode={m}
          >
            <span className="text-3xl font-bold">{t}</span>
            <span className="text-white/90">{d}</span>
            <span className="rounded-full bg-white/90 px-3 py-1 font-bold text-indigo-800">🏆 Rekor: {best[m] ?? 0}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function Game({ mode, best: savedBest, onExit, onFinish }: { mode: 0 | 1; best: number; onExit: () => void; onFinish: (span: number) => number }) {
  // oyun başındaki rekor (kayıt güncellenince değişmesin)
  const [best, setBest] = useState(savedBest);
  const [span, setSpan] = useState(2);
  const [seq, setSeq] = useState<number[]>([]);
  const [phase, setPhase] = useState<Phase>('ready');
  const [lit, setLit] = useState<number | null>(null);
  const [taps, setTaps] = useState<number[]>([]);
  const [fails, setFails] = useState(0);
  const [record, setRecord] = useState(0);
  const [over, setOver] = useState<{ gain: number; span: number } | null>(null);
  const timers = useRef<number[]>([]);
  const size = span >= 6 ? 4 : 3;
  const cells = size * size;

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));

  const play = (len: number) => {
    const n = len >= 6 ? 16 : 9;
    const s: number[] = [];
    while (s.length < len) {
      const c = Math.floor(Math.random() * n);
      if (c !== s[s.length - 1]) s.push(c);
    }
    setSeq(s);
    setTaps([]);
    setPhase('show');
    const on = len >= 7 ? 520 : 650;
    s.forEach((c, i) => {
      later(
        () => {
          setLit(c);
          sfx.calmNote(TONES[c]);
        },
        500 + i * (on + 250),
      );
      later(() => setLit(null), 500 + i * (on + 250) + on);
    });
    later(
      () => {
        setPhase('input');
        void speak(mode === 0 ? 'Şimdi sen dokun.' : 'Şimdi tersten dokun.');
      },
      500 + len * (on + 250),
    );
  };

  const end = (reached: number) => {
    const gain = onFinish(reached);
    setOver({ gain, span: reached });
    setPhase('over');
    if (reached > best) {
      sfx.fanfare();
      void confetti({ particleCount: 110, spread: 100, origin: { y: 0.5 }, zIndex: 70 });
      void speak(`Yeni rekor! ${reached} ışıklık diziyi hatırladın.${gain ? ` ${gain} yıldız kazandın!` : ''}`);
    } else void speak(`Oyun bitti. ${reached} ışıklık diziyi hatırladın.`);
  };

  const tap = (c: number) => {
    if (phase !== 'input') return;
    const want = mode === 0 ? seq : [...seq].reverse();
    const i = taps.length;
    setLit(c);
    later(() => setLit((x) => (x === c ? null : x)), 220);
    if (c !== want[i]) {
      sfx.wrong();
      const f = fails + 1;
      setFails(f);
      setPhase('fail');
      if (f >= 2) later(() => end(record), 900);
      else {
        void speak('Olmadı. Aynı uzunlukta bir daha deneyelim.');
        later(() => play(span), 1800);
      }
      return;
    }
    sfx.calmNote(TONES[c]);
    const next = [...taps, c];
    setTaps(next);
    if (next.length === want.length) {
      setRecord(span);
      setPhase('ok');
      sfx.correct();
      if (span >= MAX) {
        later(() => end(span), 700);
        return;
      }
      later(() => {
        setSpan(span + 1);
        setFails(0);
        play(span + 1);
      }, 1100);
    }
  };

  const status =
    phase === 'ready'
      ? 'Hazır olunca başla!'
      : phase === 'show'
        ? '👀 İyi bak…'
        : phase === 'input'
          ? `${mode === 0 ? 'Sırayla' : 'Tersten'} dokun: ${taps.length}/${seq.length}`
          : phase === 'ok'
            ? '✅ Harika! Dizi uzuyor…'
            : phase === 'fail'
              ? '❌ Olmadı!'
              : '';

  return (
    <div className="space-y-3" data-isik-game={mode}>
      <div className="flex flex-wrap items-center gap-2">
        <button onClick={onExit} className="btn-secondary !px-3 !py-2 !text-base">
          <ArrowLeft size={20} /> Geri
        </button>
        <h2 className="flex-1 text-2xl font-bold text-indigo-900">💡 {mode === 0 ? 'Sırayla' : 'Tersten'}</h2>
        <span className="rounded-full bg-white px-3 py-1 font-bold text-indigo-800 shadow" data-span>
          🔢 {span} ışık
        </span>
        <span className="rounded-full bg-white px-3 py-1 font-bold text-amber-600 shadow">🏆 {Math.max(best, record)}</span>
      </div>
      <div
        className="mx-auto grid w-full max-w-[min(90vw,24rem)] gap-2 rounded-[2rem] bg-gradient-to-br from-slate-800 to-indigo-950 p-3 shadow-xl ring-4 ring-indigo-300"
        style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
        data-isik-grid={size}
      >
        {Array.from({ length: cells }, (_, c) => (
          <button
            key={c}
            onClick={() => tap(c)}
            disabled={phase !== 'input'}
            className={`aspect-square rounded-2xl transition-all duration-150 ${lit === c ? 'scale-95 bg-amber-300 shadow-[0_0_24px_6px_rgba(252,211,77,0.8)]' : 'bg-indigo-700/70 ring-1 ring-white/10'}`}
            aria-label={`Kare ${c + 1}`}
            data-cell={c}
          />
        ))}
      </div>
      <p className="min-h-[1.75rem] text-center text-xl font-bold text-indigo-800" aria-live="polite" data-status>
        {status}
      </p>
      {phase === 'ready' && (
        <div className="flex justify-center">
          <button onClick={() => play(2)} className="btn-primary !bg-indigo-600 !shadow-[0_5px_0_#312e81]" data-start>
            <Play /> Başla
          </button>
        </div>
      )}
      {over && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-indigo-950/40 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Oyun bitti"
          data-isik-over={over.span}
        >
          <div className="w-full max-w-sm animate-bounce-in space-y-3 rounded-[2rem] bg-white p-6 text-center shadow-2xl ring-8 ring-indigo-200">
            <p className="text-6xl">{over.span > best ? '🏆' : '💡'}</p>
            <p className="text-3xl font-bold text-indigo-800">{over.span > best ? 'Yeni rekor!' : 'Oyun bitti'}</p>
            <p className="text-slate-600">{over.span} ışıklık diziyi doğru hatırladın.</p>
            {over.gain > 0 && <p className="mx-auto w-fit rounded-full bg-amber-100 px-5 py-2 text-2xl font-bold text-amber-700">⭐ +{over.gain}</p>}
            <div className="flex justify-center gap-2">
              <button onClick={onExit} className="btn-secondary">
                <ArrowLeft /> Geri
              </button>
              <button
                onClick={() => {
                  setBest((b) => Math.max(b, over.span));
                  setOver(null);
                  setSpan(2);
                  setFails(0);
                  setRecord(0);
                  play(2);
                }}
                className="btn-primary !bg-indigo-600 !shadow-[0_5px_0_#312e81]"
                data-again
              >
                <Play /> Yeniden
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
