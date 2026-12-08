import confetti from 'canvas-confetti';
import { ArrowLeft, Map as MapIcon, RotateCcw, Volume2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { HeroAvatar } from '../../components/HeroAvatar';
import { levelConfig, makeDeck, SAKLAMBAC_LEVELS, starsFor, type Card } from '../../lib/memoryGame';
import { sfx } from '../../lib/sfx';
import { speak } from '../../lib/speech';

/**
 * ÇINAR SOKAĞI SAKLAMBAÇ — kelimeden bağımsız hafıza oyunu (8–10 yaş ilgisine uygun).
 * Tayfa mahalledeki evlerin kapılarının ardına saklanmış! Ebe saydıktan sonra iki kapı aç;
 * aynı arkadaşı ya da oyuncağı bulursan eşi açık kalır. Süre yok, can yok.
 */

const INTRO =
  'Çınar Sokağı Saklambaç! Tayfa mahalledeki evlerin kapılarının arkasına saklandı. Ebe sayarken iyi bak, sonra iki kapı aç ve aynı arkadaşları bul!';
const WALLS = ['#fecaca', '#fde68a', '#bbf7d0', '#bae6fd', '#ddd6fe', '#fbcfe8', '#fed7aa', '#a7f3d0'];
const DOORS = ['#b45309', '#1e3a8a', '#0f766e', '#9f1239', '#6d28d9', '#a16207'];

export function Saklambac({ onExit }: { onExit: () => void }) {
  const { progress } = useApp();
  const [level, setLevel] = useState<number | null>(null);
  const best = progress.extra.saklambac;
  const done = best.filter((v) => v > 0).length;

  useEffect(() => {
    const t = setTimeout(() => void speak(INTRO), 400);
    return () => clearTimeout(t);
  }, []);

  if (level)
    return (
      <Street key={level} level={level} onMap={() => setLevel(null)} onNext={() => setLevel(level < SAKLAMBAC_LEVELS ? level + 1 : null)} />
    );

  return (
    <div className="space-y-4" data-saklambac-map>
      <div className="flex flex-wrap items-center gap-3">
        <button onClick={onExit} className="btn-secondary !px-3 !py-2 !text-base">
          <ArrowLeft size={20} /> Oyunlar
        </button>
        <h2 className="flex-1 text-2xl font-bold text-orange-800">🙈 Çınar Sokağı Saklambaç</h2>
        <span className="rounded-full bg-white px-3 py-1 font-bold text-orange-700 shadow">
          🏠 {done}/{SAKLAMBAC_LEVELS}
        </span>
        <button onClick={() => void speak(INTRO)} className="grid h-11 w-11 place-items-center rounded-full bg-orange-500 text-white shadow" aria-label="Nasıl oynanır">
          <Volume2 />
        </button>
      </div>
      <p className="rounded-2xl bg-white/80 px-4 py-2 text-center text-slate-600">
        Tayfa kapıların arkasına saklandı! İki kapı aç, aynılarını bul. Az hamlede bitirirsen 3 yıldız. Her yeni sokak <b>+2 ⭐</b>.
      </p>
      <div className="grid grid-cols-4 gap-3 rounded-[2rem] bg-gradient-to-b from-sky-200 via-amber-50 to-orange-100 p-4 shadow-inner ring-2 ring-orange-200 sm:grid-cols-5 lg:grid-cols-10">
        {Array.from({ length: SAKLAMBAC_LEVELS }, (_, i) => i + 1).map((l) => {
          const st = best[l - 1] ?? 0;
          const open = l === 1 || (best[l - 2] ?? 0) > 0;
          const next = open && st === 0;
          return (
            <button
              key={l}
              data-level={l}
              disabled={!open}
              onClick={() => {
                sfx.click();
                setLevel(l);
              }}
              className={`relative flex aspect-[4/5] flex-col items-center justify-end overflow-hidden rounded-t-[2rem] rounded-b-xl pb-1 font-bold transition active:scale-95 ${
                open ? 'shadow-[0_5px_0_rgb(0_0_0/0.15)]' : 'opacity-50 grayscale'
              } ${next ? 'ring-4 ring-amber-400' : ''}`}
              style={{ background: WALLS[l % WALLS.length] }}
              aria-label={`Sokak ${l}${st ? `, ${st} yıldız` : open ? '' : ', kilitli'}`}
            >
              {/* çatı */}
              <span className="absolute inset-x-0 top-0 h-[22%] bg-[#b91c1c]" style={{ clipPath: 'polygon(0 100%, 50% 0, 100% 100%)' }} />
              <span className="text-2xl sm:text-3xl">{open ? (st ? '🏠' : '🚪') : '🔒'}</span>
              <span className="text-lg leading-none text-slate-800">{l}</span>
              <span className="text-xs text-amber-600">{st ? '★'.repeat(st) + '☆'.repeat(3 - st) : `${levelConfig(l).pairs} çift`}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Street({ level, onMap, onNext }: { level: number; onMap: () => void; onNext: () => void }) {
  const { completeSaklambac } = useApp();
  const cfg = levelConfig(level);
  const [deck, setDeck] = useState<Card[]>(() => makeDeck(level));
  const [open, setOpen] = useState<number[]>([]);
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const [moves, setMoves] = useState(0);
  const [peek, setPeek] = useState(cfg.peekMs > 0);
  const [won, setWon] = useState<{ stars: number; gain: number } | null>(null);
  const timers = useRef<number[]>([]);
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // ebe sayıyor: başta bütün kapılar açık, sonra kapanır
  const startRound = (d: Card[]) => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setDeck(d);
    setOpen([]);
    setMatched(new Set());
    setMoves(0);
    setWon(null);
    if (cfg.peekMs > 0) {
      setPeek(true);
      void speak('Ebe sayıyor! Saklananlara iyi bak.');
      later(() => {
        setPeek(false);
        sfx.whistle();
        void speak('Önüm arkam sağım solum sobe! Haydi bul!');
      }, cfg.peekMs + 900);
    } else {
      setPeek(false);
      void speak('Bu sokakta ebe bakmaya izin vermiyor. Hafızana güven!');
    }
  };
  useEffect(() => {
    startRound(deck);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const tap = (i: number) => {
    const c = deck[i];
    if (peek || won || matched.has(c.face.id) || open.includes(i) || open.length >= 2) return;
    sfx.click();
    const next = [...open, i];
    setOpen(next);
    if (next.length < 2) return;
    const nMoves = moves + 1;
    setMoves(nMoves);
    const [a, b] = next.map((k) => deck[k]);
    if (a.face.id === b.face.id) {
      later(() => {
        const m = new Set(matched).add(a.face.id);
        setMatched(m);
        setOpen([]);
        sfx.couple();
        void speak(a.face.kind === 'hero' ? `Sobe! ${a.face.name} bulundu!` : `${a.face.name} bulundu!`);
        if (m.size === cfg.pairs) {
          const stars = starsFor(nMoves, cfg.pairs);
          const friends = deck.filter((d) => d.face.kind === 'hero').map((d) => d.face.id);
          later(() => {
            const gain = completeSaklambac(level, stars, [...new Set(friends)]);
            setWon({ stars, gain });
            sfx.fanfare();
            void confetti({ particleCount: 110, spread: 110, startVelocity: 30, origin: { y: 0.55 }, zIndex: 70 });
            void speak(`Bütün tayfayı buldun! ${stars} yıldız!`, { pitch: 1.1 });
          }, 700);
        }
      }, 450);
    } else {
      later(() => {
        setOpen([]);
        sfx.rotate();
      }, 1000);
    }
  };

  const remaining = cfg.pairs - matched.size;

  return (
    <div className="space-y-3" data-saklambac-level={level}>
      <div className="flex flex-wrap items-center gap-2">
        <button onClick={onMap} className="btn-secondary !px-3 !py-2 !text-base">
          <MapIcon size={20} /> Sokaklar
        </button>
        <h2 className="flex-1 text-2xl font-bold text-orange-800">🙈 Sokak {level}</h2>
        <span className="rounded-full bg-white px-3 py-1 font-bold text-orange-700 shadow" aria-label="Kalan çift">
          🔎 {remaining}
        </span>
        <span className="rounded-full bg-white px-3 py-1 font-bold text-slate-600 shadow">👣 {moves}</span>
      </div>

      {peek && (
        <p className="animate-pulse rounded-2xl bg-amber-100 py-2 text-center text-xl font-bold text-amber-800" data-peek>
          👀 Ebe sayıyor… saklananlara iyi bak!
        </p>
      )}

      <div
        className="mx-auto grid w-full max-w-[min(94vw,640px)] gap-2 rounded-[1.75rem] bg-gradient-to-b from-sky-300 via-sky-100 to-stone-300 p-3 shadow-xl ring-4 ring-orange-200 sm:gap-3"
        style={{ gridTemplateColumns: `repeat(${cfg.cols}, minmax(0, 1fr))` }}
        data-board
      >
        {deck.map((c, i) => {
          const isOpen = peek || open.includes(i) || matched.has(c.face.id);
          const isMatched = matched.has(c.face.id);
          return (
            <button
              key={c.key}
              onClick={() => tap(i)}
              className="flip aspect-[3/4] w-full"
              data-card={c.face.id}
              data-open={isOpen ? '1' : '0'}
              aria-label={isOpen ? c.face.name : `Kapı ${i + 1}`}
            >
              <span className={`flip-inner block ${isOpen ? 'is-open' : ''}`}>
                <span className="flip-face block">
                  <Door index={i} />
                </span>
                <span
                  className={`flip-face flip-back flex flex-col items-center justify-center gap-0.5 overflow-hidden rounded-2xl p-1 shadow-md ${isMatched ? 'ring-4 ring-emerald-400' : 'ring-2 ring-white'}`}
                  style={{ background: c.face.kind === 'item' ? c.face.color : '#fff7ed' }}
                >
                  {c.face.kind === 'hero' ? (
                    <HeroAvatar kind={c.face.avatar} size={120} className="h-auto w-[86%]" />
                  ) : (
                    <span className="text-[min(11vw,4rem)] leading-none drop-shadow">{c.face.emoji}</span>
                  )}
                  <span className="w-full truncate text-center text-[11px] font-bold leading-tight text-slate-700 sm:text-sm">{c.face.name}</span>
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex justify-center">
        <button onClick={() => startRound(makeDeck(level))} className="btn-secondary !py-2 !text-base" disabled={peek}>
          <RotateCcw size={20} /> Yeniden saklan
        </button>
      </div>

      {won && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-orange-950/40 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Sokak tamamlandı">
          <div className="w-full max-w-sm animate-bounce-in space-y-3 rounded-[2rem] bg-white p-6 text-center shadow-2xl ring-8 ring-orange-200">
            <p className="text-5xl">🙈🏠🎉</p>
            <p className="text-3xl font-bold text-orange-700">Sobe! Hepsini buldun!</p>
            <p className="text-4xl text-amber-400" aria-label={`${won.stars} yıldız`}>
              {'★'.repeat(won.stars)}
              <span className="text-slate-200">{'★'.repeat(3 - won.stars)}</span>
            </p>
            <p className="text-slate-600">{moves} hamle</p>
            {won.gain > 0 && <p className="mx-auto w-fit rounded-full bg-amber-100 px-5 py-2 text-2xl font-bold text-amber-700">⭐ +{won.gain}</p>}
            <div className="flex flex-wrap justify-center gap-2">
              <button onClick={() => startRound(makeDeck(level))} className="btn-secondary">
                <RotateCcw /> Tekrar
              </button>
              {level < SAKLAMBAC_LEVELS ? (
                <button onClick={onNext} className="btn-primary !bg-orange-500 !shadow-[0_5px_0_#c2410c]" data-next>
                  Sonraki sokak ▶
                </button>
              ) : (
                <button onClick={onMap} className="btn-primary">
                  <MapIcon /> Sokaklar
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/** Kapalı kart: mahalle evinin kapısı (renkli duvar, kemerli ahşap kapı, saksıda lale, kapı numarası) */
function Door({ index }: { index: number }) {
  const wall = WALLS[index % WALLS.length];
  const door = DOORS[index % DOORS.length];
  return (
    <svg viewBox="0 0 60 80" className="h-full w-full overflow-hidden rounded-2xl shadow-md" aria-hidden>
      <rect width="60" height="80" fill={wall} />
      <rect width="60" height="6" fill="#00000014" />
      {/* pencere ve saksı */}
      <rect x="8" y="9" width="14" height="12" rx="2" fill="#e0f2fe" stroke="#fff" strokeWidth="2" />
      <path d="M15 9 V21 M8 15 H22" stroke="#fff" strokeWidth="1.5" />
      <rect x="9" y="21" width="12" height="3" rx="1" fill="#b45309" />
      <circle cx="12" cy="20" r="1.8" fill="#e11d48" />
      <circle cx="18" cy="20" r="1.8" fill="#f59e0b" />
      {/* kapı */}
      <path d="M30 76 V34 A13 13 0 0 1 56 34 V76 Z" transform="translate(-13 0)" fill={door} stroke="#00000033" strokeWidth="1.5" />
      <path d="M22 44 H38 M22 56 H38 M30 30 V76" stroke="#ffffff33" strokeWidth="1.2" />
      <circle cx="36" cy="56" r="1.8" fill="#fde68a" />
      <rect x="25" y="25" width="10" height="5" rx="1" fill="#1e3a8a" />
      <text x="30" y="29" textAnchor="middle" fontSize="4" fontWeight="bold" fill="#fff">
        {index + 1}
      </text>
      {/* basamak */}
      <rect x="13" y="76" width="34" height="4" fill="#a8a29e" />
      {/* soru işareti: içeride kim var? */}
      <circle cx="49" cy="14" r="6" fill="#fff" opacity="0.85" />
      <text x="49" y="17.5" textAnchor="middle" fontSize="9" fontWeight="bold" fill={door}>
        ?
      </text>
    </svg>
  );
}
