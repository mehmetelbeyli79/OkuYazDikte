import confetti from 'canvas-confetti';
import { ArrowLeft, Flag, Lightbulb, RotateCcw, Undo2 } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ChessBoard, PieceSvg, type SquareMark } from '../components/ChessBoard';
import { useApp } from '../context/AppContext';
import { B, LEVELS, N, Q, R, bestMove, inCheck, kingSq, legalMoves, makeMove, moveIds, outcome, pieceName, posKey, startIds, startPos, toPieces, type Move, type Outcome, type Pos } from '../lib/chessPlay';
import { sfx } from '../lib/sfx';
import { speak } from '../lib/speech';

/**
 * BİLGİSAYARLA OYNA — Satranç Okulu'nda öğrenilenleri gerçek bir oyunda dene.
 * Çocuk beyazla oynar. Taşa dokun, gidebileceği kareler noktayla görünür. Piyon son sıraya ulaşınca çocuk vezir, kale, fil ya da at seçer.
 */

interface Snap {
  pos: Pos;
  ids: (string | null)[];
  last: Move | null;
  keys: string[];
}

const RESULT_TEXT: Record<string, string> = {
  pat: 'Pat! Sırası gelen tarafın hiç hamlesi yok ama şahı tehdit altında değil. Oyun berabere.',
  yetersiz: 'Tahtada mat yapacak kadar taş kalmadı. Oyun berabere.',
  elli: '50 hamledir hiç taş alınmadı, piyon da oynamadı. Oyun berabere.',
  tekrar: 'Aynı konum üç kez tekrarlandı. Oyun berabere.',
};

const PROMO_NAME: Record<number, string> = { [Q]: 'vezir', [R]: 'kale', [B]: 'fil', [N]: 'at' };
const PROMO_TYPE: Record<number, 'vezir' | 'kale' | 'fil' | 'at'> = { [Q]: 'vezir', [R]: 'kale', [B]: 'fil', [N]: 'at' };

export function ChessPlay({ onExit }: { onExit: () => void }) {
  const { progress } = useApp();
  const [level, setLevel] = useState<number | null>(null);
  const stats = progress.extra.chessPlay;
  if (level !== null) return <Game key={level} level={level} onExit={() => setLevel(null)} />;
  return (
    <div className="space-y-4" data-chess-play>
      <div className="flex flex-wrap items-center gap-3">
        <button onClick={onExit} className="btn-secondary !px-3 !py-2 !text-base">
          <ArrowLeft size={20} /> Dersler
        </button>
        <h2 className="flex-1 text-2xl font-bold text-teal-900">🎮 Bilgisayarla Oyna</h2>
      </div>
      <p className="rounded-2xl bg-white/80 px-4 py-3 text-lg text-slate-700">
        Sen <b>beyaz</b> taşlarla oynarsın, bilgisayar siyahlarla. Taşa dokun, gidebileceği kareler noktayla görünür. Bir rakip seç!
      </p>
      <div className="grid gap-3 sm:grid-cols-3">
        {LEVELS.map((l, i) => (
          <button
            key={l.name}
            onClick={() => {
              sfx.click();
              setLevel(i);
            }}
            data-play-level={i}
            className={`flex flex-col items-center gap-1 rounded-[1.75rem] bg-gradient-to-br p-4 text-center text-white shadow-lg transition active:scale-95 ${['from-emerald-500 to-teal-700', 'from-amber-500 to-orange-700', 'from-indigo-500 to-purple-800'][i]}`}
          >
            <span className="text-5xl">{l.emoji}</span>
            <span className="text-2xl font-bold">{l.name}</span>
            <span className="text-sm font-bold text-white/90">{l.desc}</span>
            <span className="mt-1 rounded-full bg-white/25 px-3 py-0.5 text-sm font-bold">
              🏆 {stats.wins[i] ?? 0} galibiyet · ⭐ +{[3, 6, 10][i]}
            </span>
          </button>
        ))}
      </div>
      <p className="text-center text-sm text-slate-500">
        Galibiyet: Çırak +3 ⭐, Kalfa +6 ⭐, Usta +10 ⭐. Beraberlik +1 ⭐. Toplam: {stats.wins.reduce((a, b) => a + b, 0)} galibiyet, {stats.draws} beraberlik, {stats.losses} yenilgi.
      </p>
    </div>
  );
}

function Game({ level, onExit }: { level: number; onExit: () => void }) {
  const { finishChessGame } = useApp();
  const first = useMemo<Snap>(() => {
    const pos = startPos();
    return { pos, ids: startIds(pos), last: null, keys: [posKey(pos)] };
  }, []);
  const [snap, setSnap] = useState<Snap>(first);
  const [past, setPast] = useState<Snap[]>([]);
  const [sel, setSel] = useState<number | null>(null);
  const [hintMove, setHintMove] = useState<Move | null>(null);
  /** terfi bekleyen hamleler: çocuk taşı seçince oynanır */
  const [promoAsk, setPromoAsk] = useState<Move[] | null>(null);
  const [thinking, setThinking] = useState(false);
  const [end, setEnd] = useState<{ o: Exclude<Outcome, null> | { kind: 'pes' }; gain: number } | null>(null);
  const done = useRef(false);
  const { pos } = snap;
  const myTurn = pos.turn === 1 && !thinking && !end;
  const moves = useMemo(() => (pos.turn === 1 ? legalMoves(pos) : []), [pos]);
  const captured = useMemo(() => {
    const start = [8, 2, 2, 2, 1];
    const count = (side: 1 | -1) => [1, 2, 3, 4, 5].map((t, k) => start[k] - pos.b.filter((v) => v === side * t).length);
    return { byMe: count(-1), byPc: count(1) };
  }, [pos]);

  const finish = (o: Exclude<Outcome, null> | { kind: 'pes' }) => {
    if (done.current) return;
    done.current = true;
    const result = o.kind === 'mat' ? (o.winner === 1 ? 'win' : 'loss') : o.kind === 'pes' ? 'loss' : 'draw';
    const gain = finishChessGame(level, result);
    setEnd({ o, gain });
    if (result === 'win') {
      sfx.fanfare();
      void confetti({ particleCount: 140, spread: 120, origin: { y: 0.5 }, zIndex: 70 });
      void speak(`Şah mat! Kazandın! ${gain} yıldız.`, { pitch: 1.15 });
    } else if (result === 'loss') void speak(o.kind === 'pes' ? 'Bir dahaki oyunda yine dene!' : 'Şah mat. Bu sefer bilgisayar kazandı. Tekrar deneyelim mi?');
    else void speak('Oyun berabere.');
  };

  const apply = (s: Snap, m: Move): Snap => {
    const p = makeMove(s.pos, m);
    return { pos: p, ids: moveIds(s.ids, m), last: m, keys: [...s.keys, posKey(p)] };
  };

  // bilgisayarın sırası
  useEffect(() => {
    if (pos.turn !== -1 || end) return;
    setThinking(true);
    const t = setTimeout(() => {
      const m = bestMove(pos, level);
      setThinking(false);
      if (!m) return;
      const next = apply(snap, m);
      setSnap(next);
      if (m.cap >= 0) sfx.pop();
      else sfx.drop();
      const o = outcome(next.pos, next.keys);
      if (o) finish(o);
      else if (inCheck(next.pos)) void speak('Şah! Şahını kurtar.');
    }, 550);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [snap]);

  const play = (m: Move) => {
    const next = apply(snap, m);
    setPast((p) => [...p, snap]);
    setSnap(next);
    setSel(null);
    setHintMove(null);
    setPromoAsk(null);
    if (m.cap >= 0) sfx.pop();
    else sfx.drop();
    if (m.rook) void speak('Rok yaptın!');
    else if (m.promo) void speak(`Piyonun ${PROMO_NAME[m.promo]} oldu!`);
    const o = outcome(next.pos, next.keys);
    if (o) finish(o);
  };

  const tap = (s: number) => {
    if (!myTurn || promoAsk) return;
    const own = pos.b[s] > 0;
    if (sel !== null) {
      const cands = moves.filter((x) => x.from === sel && x.to === s);
      if (cands.length > 1) {
        setPromoAsk(cands);
        sfx.click();
        void speak('Piyonun son sıraya ulaştı! Hangi taş olsun?');
        return;
      }
      if (cands.length) {
        play(cands[0]);
        return;
      }
    }
    if (own) {
      const has = moves.some((x) => x.from === s);
      setSel(has ? s : null);
      if (has) sfx.click();
      else void speak(`Bu ${pieceName(pos.b[s]) === 'sah' ? 'şahın' : 'taşın'} şu an gidebileceği bir kare yok.`);
    } else setSel(null);
  };

  const undo = () => {
    if (!past.length || thinking || end) return;
    setSnap(past[past.length - 1]);
    setPast((p) => p.slice(0, -1));
    setPromoAsk(null);
    setSel(null);
    setHintMove(null);
  };

  const hint = () => {
    if (!myTurn) return;
    const m = bestMove(pos, 1);
    if (!m) return;
    setHintMove(m);
    setSel(null);
    sfx.power();
    void speak('İpucu: parlayan taşı parlayan kareye oynayabilirsin.');
  };

  const marks: Record<number, SquareMark> = {};
  if (snap.last) {
    marks[snap.last.from] = 'last';
    marks[snap.last.to] = 'last';
  }
  if (inCheck(pos)) marks[kingSq(pos.b, pos.turn)] = 'target';
  if (hintMove) {
    marks[hintMove.from] = 'demo';
    marks[hintMove.to] = 'demo';
  }
  if (sel !== null) {
    marks[sel] = 'select';
    for (const m of moves) if (m.from === sel) marks[m.to] = pos.b[m.to] || m.cap >= 0 ? 'target' : 'dot';
  }

  const status = end
    ? ''
    : thinking
      ? `${LEVELS[level].emoji} ${LEVELS[level].name} düşünüyor…`
      : inCheck(pos)
        ? '⚠️ Şah! Şahını kurtar.'
        : sel !== null
          ? 'Noktalı karelerden birine dokun.'
          : 'Sıra sende: bir beyaz taşa dokun.';

  const Captured = ({ list, c }: { list: number[]; c: 'w' | 'b' }) => (
    <span className="flex min-h-7 flex-wrap items-center gap-0.5">
      {list.flatMap((n, k) => Array.from({ length: Math.max(0, n) }, (_, j) => <PieceSvg key={`${k}-${j}`} t={(['piyon', 'at', 'fil', 'kale', 'vezir'] as const)[k]} c={c} className="h-6 w-6" />))}
    </span>
  );

  return (
    <div className="space-y-3" data-chess-game={level}>
      <div className="flex flex-wrap items-center gap-2">
        <button onClick={onExit} className="btn-secondary !px-3 !py-2 !text-base">
          <ArrowLeft size={20} /> Rakipler
        </button>
        <h2 className="flex-1 text-2xl font-bold text-teal-900">
          {LEVELS[level].emoji} {LEVELS[level].name} ile oyun
        </h2>
      </div>
      <div className="mx-auto flex max-w-[min(94vw,30rem)] items-center justify-between gap-2 rounded-2xl bg-white/80 px-3 py-1 text-sm font-bold text-slate-600">
        <span>Bilgisayarın aldıkları:</span>
        <Captured list={captured.byPc} c="w" />
      </div>
      <ChessBoard pieces={toPieces(pos, snap.ids)} marks={marks} onSquare={tap} label="Oyun tahtası" />
      <div className="mx-auto flex max-w-[min(94vw,30rem)] items-center justify-between gap-2 rounded-2xl bg-white/80 px-3 py-1 text-sm font-bold text-slate-600">
        <span>Senin aldıkların:</span>
        <Captured list={captured.byMe} c="b" />
      </div>
      <p className={`min-h-[1.75rem] text-center text-lg font-bold ${inCheck(pos) && !end ? 'text-rose-600' : 'text-teal-800'}`} aria-live="polite" data-status>
        {status}
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        <button onClick={hint} disabled={!myTurn} className="btn-secondary !py-2 !text-base" data-hint>
          <Lightbulb size={20} className="text-amber-500" /> İpucu
        </button>
        <button onClick={undo} disabled={!past.length || thinking || !!end} className="btn-secondary !py-2 !text-base" data-undo>
          <Undo2 size={20} /> Geri al
        </button>
        <button onClick={() => finish({ kind: 'pes' })} disabled={!!end || !past.length} className="btn-secondary !py-2 !text-base" data-resign>
          <Flag size={20} /> Pes et
        </button>
      </div>
      <p className="text-center text-sm text-slate-500">Piyonun son sıraya ulaşınca vezir, kale, fil ya da at olabilir. Şah ve kale yerinden oynamadıysa rok yapabilirsin: şahı iki kare yana götür.</p>

      {promoAsk && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-teal-950/40 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Terfi: taş seç" data-promo>
          <div className="w-full max-w-sm animate-bounce-in space-y-3 rounded-[2rem] bg-white p-5 text-center shadow-2xl ring-8 ring-amber-200">
            <p className="text-2xl font-bold text-teal-800">Piyonun hangi taş olsun?</p>
            <p className="text-sm text-slate-600">Vezir en güçlü taştır, ama bazen at daha iyi olabilir!</p>
            <div className="grid grid-cols-4 gap-2">
              {promoAsk.map((m) => (
                <button
                  key={m.promo}
                  onClick={() => play(m)}
                  className="flex flex-col items-center gap-1 rounded-2xl bg-amber-50 p-2 font-bold text-teal-900 ring-2 ring-amber-300 transition hover:bg-amber-100 active:scale-95"
                  data-promo-pick={PROMO_NAME[m.promo!]}
                  aria-label={PROMO_NAME[m.promo!]}
                >
                  <PieceSvg t={PROMO_TYPE[m.promo!]} c="w" className="h-14 w-14" />
                  <span className="text-sm capitalize">{PROMO_NAME[m.promo!]}</span>
                </button>
              ))}
            </div>
            <button
              onClick={() => {
                setPromoAsk(null);
                setSel(null);
              }}
              className="btn-secondary !py-2 !text-base"
            >
              Vazgeç
            </button>
          </div>
        </div>
      )}

      {end && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-teal-950/40 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Oyun bitti" data-chess-end={end.o.kind}>
          <div className="w-full max-w-sm animate-bounce-in space-y-3 rounded-[2rem] bg-white p-6 text-center shadow-2xl ring-8 ring-teal-200">
            <p className="text-6xl">{end.o.kind === 'mat' ? (end.o.winner === 1 ? '🏆' : '🤖') : end.o.kind === 'pes' ? '🏳️' : '🤝'}</p>
            <p className="text-3xl font-bold text-teal-800">
              {end.o.kind === 'mat' ? (end.o.winner === 1 ? 'Şah mat! Kazandın!' : 'Şah mat!') : end.o.kind === 'pes' ? 'Pes ettin' : 'Berabere'}
            </p>
            <p className="text-slate-600">
              {end.o.kind === 'mat'
                ? end.o.winner === 1
                  ? `${LEVELS[level].name} seviyesindeki bilgisayarı yendin!`
                  : 'Bu sefer bilgisayar kazandı. Her oyun yeni bir derstir!'
                : end.o.kind === 'pes'
                  ? 'Bir dahaki oyunda yine dene!'
                  : RESULT_TEXT[end.o.kind]}
            </p>
            {end.gain > 0 && <p className="mx-auto w-fit rounded-full bg-amber-100 px-5 py-2 text-2xl font-bold text-amber-700">⭐ +{end.gain}</p>}
            <div className="flex justify-center gap-2">
              <button onClick={onExit} className="btn-secondary">
                <ArrowLeft /> Rakipler
              </button>
              <button
                onClick={() => {
                  done.current = false;
                  setSnap(first);
                  setPast([]);
                  setSel(null);
                  setHintMove(null);
                  setEnd(null);
                }}
                className="btn-primary !bg-teal-600 !shadow-[0_5px_0_#115e59]"
                data-again
              >
                <RotateCcw /> Yeni oyun
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
