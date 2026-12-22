import confetti from 'canvas-confetti';
import { ArrowLeft, Lock, Play, Volume2 } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ChessBoard, PieceSvg, type SquareMark } from '../components/ChessBoard';
import { ChessPlay } from './ChessPlay';
import { TopBar } from '../components/TopBar';
import { useApp } from '../context/AppContext';
import { CHESS_LESSONS, type ChessEx, type ChessLesson } from '../data/chessLessons';
import { useSpeakOnMount } from '../hooks/useSpeakOnMount';
import { inCheck, isMate, legalMoves, minStarMoves, move, parse, PIECE_NAMES, sq, type Piece } from '../lib/chess';
import { sfx } from '../lib/sfx';
import { speak, speakSequence, stopSpeaking } from '../lib/speech';

/**
 * SATRANÇ OKULU — sıfırdan satranç: tahta, taşlar ve hamleleri, diziliş, şah çekme, mat.
 * Her ders: kısa sesli anlatım + hamle gösterimi + 4–6 alıştırma. Dersler sırayla açılır.
 */

const INTRO = 'Satranç Okulu. Satrancı sıfırdan öğreniyoruz! Önce tahtayı tanıyacağız, sonra her taşın nasıl gittiğini öğreneceğiz. Bir derse dokun ve başla.';

export function ChessSchool() {
  const [lesson, setLesson] = useState<ChessLesson | null>(null);
  const [play, setPlay] = useState(false);
  useSpeakOnMount(INTRO);
  return (
    <>
      <TopBar title="Satranç Okulu" emoji="♟️" instruction={INTRO} color="#0f766e" />
      <div className="page space-y-4" data-chess>
        {play ? (
          <ChessPlay onExit={() => setPlay(false)} />
        ) : lesson ? (
          <LessonView key={lesson.id} lesson={lesson} onExit={() => setLesson(null)} onNext={(l) => setLesson(l)} />
        ) : (
          <LessonMap onPick={setLesson} onPlay={() => setPlay(true)} />
        )}
      </div>
    </>
  );
}

// ------------------------------------------------------------------ DERS HARİTASI
function LessonMap({ onPick, onPlay }: { onPick: (l: ChessLesson) => void; onPlay: () => void }) {
  const { progress } = useApp();
  const done = progress.extra.chess;
  const wins = progress.extra.chessPlay.wins.reduce((a, b) => a + b, 0);
  const passed = CHESS_LESSONS.filter((l) => (done[l.id] ?? 0) > 0).length;
  return (
    <>
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-teal-700 via-emerald-700 to-amber-700 p-5 text-white shadow-xl sm:p-7" data-chess-hero>
        <div
          className="pointer-events-none absolute inset-0 opacity-15"
          style={{ backgroundImage: 'conic-gradient(#fff 25%, transparent 0 50%, #fff 0 75%, transparent 0)', backgroundSize: '48px 48px' }}
          aria-hidden
        />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex shrink-0 gap-1 rounded-[1.75rem] bg-white/20 p-3 ring-4 ring-white/30 backdrop-blur">
            <PieceSvg t="at" c="w" className="h-16 w-16" />
            <PieceSvg t="sah" c="b" className="h-16 w-16" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold tracking-widest text-white/80">SIFIRDAN SATRANÇ</p>
            <h2 className="text-3xl font-bold sm:text-4xl">Satranç Okulu</h2>
            <p className="mt-1 text-white/90">Taşları tanı, hamleleri öğren, ilk matını yap!</p>
            <div className="mt-3 h-4 overflow-hidden rounded-full bg-white/20 ring-1 ring-white/40" role="progressbar" aria-valuemin={0} aria-valuemax={CHESS_LESSONS.length} aria-valuenow={passed} aria-label="Biten ders">
              <div className="h-full rounded-full bg-gradient-to-r from-amber-300 to-yellow-200 transition-[width] duration-700" style={{ width: `${Math.max(3, (passed / CHESS_LESSONS.length) * 100)}%` }} />
            </div>
            <p className="mt-1 text-sm font-bold text-white/85">
              {passed}/{CHESS_LESSONS.length} ders tamamlandı
            </p>
          </div>
        </div>
      </section>

      <button
        onClick={() => {
          sfx.click();
          onPlay();
        }}
        data-chess-play-entry
        className="flex w-full items-center gap-4 rounded-[1.75rem] bg-gradient-to-br from-amber-500 to-orange-700 p-4 text-left text-white shadow-lg transition active:scale-[0.98]"
      >
        <span className="flex shrink-0 gap-0.5 rounded-2xl bg-white/20 p-2 ring-2 ring-white/40">
          <PieceSvg t="vezir" c="w" className="h-12 w-12" />
          <PieceSvg t="vezir" c="b" className="h-12 w-12" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-2xl font-bold">🎮 Bilgisayarla Oyna</span>
          <span className="block text-sm font-bold text-white/90">Öğrendiklerini gerçek bir oyunda dene: Çırak, Kalfa ve Usta rakipler.</span>
          <span className="mt-1 inline-block rounded-full bg-white/25 px-2 py-0.5 text-xs font-bold">🏆 {wins} galibiyet</span>
        </span>
        <Play className="shrink-0" size={30} />
      </button>

      <ol className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {CHESS_LESSONS.map((l, i) => {
          const stars = done[l.id] ?? 0;
          const open = i === 0 || (done[CHESS_LESSONS[i - 1].id] ?? 0) > 0 || stars > 0;
          return (
            <li key={l.id}>
              <button
                data-lesson={l.id}
                disabled={!open}
                onClick={() => {
                  sfx.click();
                  onPick(l);
                }}
                className={`relative flex h-full w-full flex-col items-center gap-1 rounded-3xl p-3 text-center shadow-md transition active:scale-95 ${
                  open ? (stars ? 'bg-white ring-4 ring-amber-300' : 'bg-white ring-2 ring-teal-300') : 'bg-slate-100 text-slate-400'
                }`}
              >
                <span className="absolute left-2 top-2 grid h-7 w-7 place-items-center rounded-full bg-teal-600 text-sm font-bold text-white">{i + 1}</span>
                <span className={`grid h-20 w-20 place-items-center rounded-2xl ${open ? 'bg-gradient-to-br from-[#fdf3dc] to-[#f3dfb0]' : 'bg-slate-200'}`}>
                  {!open ? <Lock /> : l.piece ? <PieceSvg t={l.piece} c="w" className="h-16 w-16" /> : <span className="text-5xl">{l.emoji}</span>}
                </span>
                <span className="text-lg font-bold leading-tight text-slate-800">{l.title}</span>
                <span className="text-xl" aria-label={`${stars} yıldız`}>
                  {[1, 2, 3].map((s) => (
                    <span key={s} className={s <= stars ? '' : 'opacity-25 grayscale'}>
                      ⭐
                    </span>
                  ))}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      <p className="text-center text-sm text-slate-500">Her ders bitince rozet kazanırsın. İlk bitirişte +3 ⭐, hiç hata yapmadan bitirirsen +2 ⭐ daha!</p>
    </>
  );
}

// ------------------------------------------------------------------ DERS
function LessonView({ lesson, onExit, onNext }: { lesson: ChessLesson; onExit: () => void; onNext: (l: ChessLesson) => void }) {
  const [phase, setPhase] = useState<'intro' | number | 'done'>('intro');
  const [scores, setScores] = useState<number[]>([]);
  const idx = CHESS_LESSONS.findIndex((l) => l.id === lesson.id);
  const next = CHESS_LESSONS[idx + 1];

  return (
    <div className="space-y-3" data-lesson-view={lesson.id}>
      <div className="flex flex-wrap items-center gap-2">
        <button onClick={onExit} className="btn-secondary !px-3 !py-2 !text-base">
          <ArrowLeft size={20} /> Dersler
        </button>
        <h2 className="flex flex-1 items-center gap-2 text-2xl font-bold text-teal-900">
          {lesson.piece ? <PieceSvg t={lesson.piece} c="w" className="h-9 w-9" /> : <span>{lesson.emoji}</span>}
          {idx + 1}. {lesson.title}
        </h2>
        {typeof phase === 'number' && (
          <span className="rounded-full bg-white px-3 py-1 font-bold text-teal-700 shadow" data-ex-progress>
            {phase + 1}/{lesson.exercises.length}
          </span>
        )}
      </div>
      {typeof phase === 'number' && (
        <div className="flex gap-1" aria-hidden>
          {lesson.exercises.map((_, k) => (
            <span key={k} className={`h-2 flex-1 rounded-full ${k < phase ? 'bg-emerald-400' : k === phase ? 'bg-amber-400' : 'bg-slate-200'}`} />
          ))}
        </div>
      )}

      {phase === 'intro' && <Intro lesson={lesson} onStart={() => setPhase(0)} />}
      {typeof phase === 'number' && (
        <Exercise
          key={phase}
          ex={lesson.exercises[phase]}
          onDone={(s) => {
            const all = [...scores, s];
            setScores(all);
            setPhase(phase + 1 < lesson.exercises.length ? phase + 1 : 'done');
          }}
        />
      )}
      {phase === 'done' && (
        <LessonDone
          lesson={lesson}
          scores={scores}
          onRetry={() => {
            setScores([]);
            setPhase(0);
          }}
          onExit={onExit}
          onNext={next ? () => onNext(next) : undefined}
        />
      )}
    </div>
  );
}

function Intro({ lesson, onStart }: { lesson: ChessLesson; onStart: () => void }) {
  const pieces = useMemo(() => (lesson.demo ? parse(lesson.demo.pos) : lesson.id === 'dizilis' ? parse(DIZILIS) : []), [lesson]);
  const targets = useMemo(() => {
    if (!lesson.demo) return [];
    const h = pieces.find((p) => p.sq === sq(lesson.demo!.hero));
    return h ? legalMoves(pieces, h) : [];
  }, [lesson, pieces]);
  const [shown, setShown] = useState(0);

  useEffect(() => {
    void speakSequence(lesson.intro, 600, {});
    return () => stopSpeaking();
  }, [lesson]);

  // hamle gösterimi: kareler sırayla parlar, sonra yeniden başlar
  useEffect(() => {
    if (!targets.length) return;
    const t = setInterval(() => setShown((n) => (n >= targets.length + 3 ? 0 : n + 1)), 450);
    return () => clearInterval(t);
  }, [targets]);

  const marks: Record<number, SquareMark> = {};
  targets.slice(0, shown).forEach((s) => (marks[s] = 'demo'));
  if (lesson.demo) marks[sq(lesson.demo.hero)] = 'select';

  return (
    <section className="card space-y-4 !p-4 sm:!p-6" data-intro>
      <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
        <div className="grid h-32 w-32 shrink-0 place-items-center rounded-[2rem] bg-gradient-to-br from-[#fdf3dc] to-[#f3dfb0] shadow-inner ring-4 ring-amber-200">
          {lesson.piece ? <PieceSvg t={lesson.piece} c="w" className="h-28 w-28" /> : <span className="text-7xl">{lesson.emoji}</span>}
        </div>
        <div className="flex-1 space-y-2">
          {lesson.intro.map((p, i) => (
            <p key={i} className="text-lg leading-relaxed text-slate-700 sm:text-xl">
              {i === 0 ? '👉 ' : '• '}
              {p}
            </p>
          ))}
          <button onClick={() => void speakSequence(lesson.intro, 600, {})} className="btn-secondary !py-2 !text-base">
            <Volume2 size={20} /> Tekrar dinle
          </button>
        </div>
      </div>
      <ChessBoard pieces={pieces} marks={marks} label={`${lesson.title} gösterimi`} />
      {lesson.demo && <p className="text-center font-bold text-sky-700">Mavi parlayan kareler: {PIECE_NAMES[lesson.piece!].toLocaleLowerCase('tr')} buralara gidebilir.</p>}
      <div className="flex justify-center">
        <button onClick={onStart} className="btn-primary !bg-teal-600 !shadow-[0_5px_0_#115e59]" data-start>
          <Play /> Alıştırmalara başla
        </button>
      </div>
    </section>
  );
}

const DIZILIS =
  'Rw:a1 Nw:b1 Bw:c1 Qw:d1 Kw:e1 Bw:f1 Nw:g1 Rw:h1 Pw:a2 Pw:b2 Pw:c2 Pw:d2 Pw:e2 Pw:f2 Pw:g2 Pw:h2 Rb:a8 Nb:b8 Bb:c8 Qb:d8 Kb:e8 Bb:f8 Nb:g8 Rb:h8 Pb:a7 Pb:b7 Pb:c7 Pb:d7 Pb:e7 Pb:f7 Pb:g7 Pb:h7';

const PRAISE = ['Harika!', 'Aferin!', 'Süpersin!', 'Çok güzel!', 'Bravo!'];
const praise = () => PRAISE[Math.floor(Math.random() * PRAISE.length)];

// ------------------------------------------------------------------ ALIŞTIRMA
function Exercise({ ex, onDone }: { ex: ChessEx; onDone: (stars: number) => void }) {
  const initial = useMemo(() => ('pos' in ex && ex.pos ? parse(ex.pos) : []), [ex]);
  const [pieces, setPieces] = useState<Piece[]>(initial);
  const [found, setFound] = useState<number[]>([]);
  const [wrong, setWrong] = useState<number | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);
  const [collected, setCollected] = useState<number[]>([]);
  const [last, setLast] = useState<number | null>(null);
  const [solved, setSolved] = useState(false);
  const [note, setNote] = useState('');
  const busy = useRef(false);

  const heroSq = ex.k === 'moves' || ex.k === 'stars' ? sq(ex.hero) : null;
  const heroId = useMemo(() => (heroSq !== null ? initial.find((p) => p.sq === heroSq)?.id : undefined), [initial, heroSq]);
  const hero = pieces.find((p) => p.id === heroId);
  const starSqs = useMemo(() => (ex.k === 'stars' ? ex.stars.map(sq) : []), [ex]);
  const minMoves = useMemo(() => (ex.k === 'stars' && heroId ? minStarMoves(initial, heroId, starSqs) : 0), [ex, initial, heroId, starSqs]);
  const goal = useMemo(() => {
    if (ex.k === 'moves' && hero) return legalMoves(pieces, hero);
    if (ex.k === 'find') return ex.targets.map(sq);
    return [];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ex]);

  useEffect(() => {
    const t = setTimeout(() => void speak(ex.prompt), 250);
    return () => {
      clearTimeout(t);
      stopSpeaking();
    };
  }, [ex]);

  const flashWrong = (s: number, msg: string) => {
    sfx.wrong();
    setMistakes((m) => m + 1);
    setWrong(s);
    setNote(msg);
    void speak(msg);
    setTimeout(() => setWrong(null), 500);
  };

  const win = (msg = praise()) => {
    setSolved(true);
    sfx.correct();
    setNote(msg);
    void speak(msg);
  };

  const exStars = () => {
    if (ex.k === 'stars') return moves <= minMoves ? 3 : moves <= minMoves + 2 ? 2 : 1;
    return mistakes === 0 ? 3 : mistakes === 1 ? 2 : 1;
  };

  const tap = (s: number) => {
    if (solved || busy.current) return;
    // ---- karelere dokun
    if (ex.k === 'moves' || ex.k === 'find') {
      if (s === heroSq || found.includes(s)) return;
      if (goal.includes(s)) {
        const f = [...found, s];
        setFound(f);
        sfx.click();
        if (f.length === goal.length) win(ex.k === 'moves' ? `${praise()} Bütün kareleri buldun!` : praise());
      } else flashWrong(s, ex.k === 'moves' && hero ? `${PIECE_NAMES[hero.t]} oraya gidemez.` : 'Bu kare değil, tekrar bak.');
      return;
    }
    // ---- yıldız topla
    if (ex.k === 'stars' && hero) {
      if (s === hero.sq) return;
      const ok = legalMoves(pieces, hero).includes(s) && !pieces.some((p) => p.sq === s);
      if (!ok) {
        flashWrong(s, `${PIECE_NAMES[hero.t]} oraya bir hamlede gidemez.`);
        return;
      }
      const np = move(pieces, hero.sq, s);
      setPieces(np);
      setLast(s);
      setMoves((m) => m + 1);
      sfx.drop();
      if (starSqs.includes(s) && !collected.includes(s)) {
        const c = [...collected, s];
        setCollected(c);
        sfx.correct();
        if (c.length === starSqs.length) {
          const promoted = np.find((p) => p.id === heroId)?.t !== hero.t;
          setTimeout(() => win(promoted ? 'Piyon son sıraya ulaştı ve vezir oldu! Harika!' : `${praise()} ${moves + 1} hamlede bütün yıldızları topladın.`), 300);
        }
      }
      return;
    }
    // ---- soru
    if (ex.k === 'quiz') return;
    // ---- taş seç, oyna (al / şah çek / kurtar / mat)
    const own = pieces.find((p) => p.sq === s && p.c === 'w');
    if (own) {
      setSelected(s);
      sfx.click();
      return;
    }
    if (selected === null) {
      setNote('Önce oynamak istediğin beyaz taşa dokun.');
      return;
    }
    const p = pieces.find((q) => q.sq === selected)!;
    if (!legalMoves(pieces, p).includes(s)) {
      flashWrong(s, ex.k === 'escape' && inCheck(pieces, 'w') ? 'Bu hamle şahını kurtarmıyor. Şah hâlâ tehlikede!' : `${PIECE_NAMES[p.t]} oraya gidemez.`);
      return;
    }
    const np = move(pieces, selected, s);
    const captured = pieces.some((q) => q.sq === s && q.c === 'b');
    const good = ex.k === 'capture' ? captured : ex.k === 'check' ? inCheck(np, 'b') : ex.k === 'mate' ? isMate(np, 'b') : true;
    setPieces(np);
    setLast(s);
    setSelected(null);
    if (good) {
      if (ex.k === 'mate') {
        void confetti({ particleCount: 90, spread: 90, origin: { y: 0.6 }, zIndex: 70 });
        win('MAT! Siyah şahın kaçacak yeri kalmadı. Harika!');
      } else if (ex.k === 'check') win('ŞAH! Siyah şahı tehdit ettin. Aferin!');
      else if (ex.k === 'escape') win('Şahın kurtuldu! Aferin!');
      else win(`${praise()} Taşı aldın!`);
      return;
    }
    // kurala uygun ama amaca uymayan hamle: göster, sonra geri al
    busy.current = true;
    sfx.wrong();
    setMistakes((m) => m + 1);
    const msg = ex.k === 'capture' ? 'Bu hamle taş almadı. Tekrar dene!' : ex.k === 'check' ? 'Bu hamle şah çekmiyor. Tekrar dene!' : inCheck(np, 'b') ? 'Şah çektin ama mat değil: şah kaçabiliyor. Tekrar dene!' : 'Bu hamle mat değil. Tekrar dene!';
    setNote(msg);
    void speak(msg);
    setTimeout(() => {
      setPieces(pieces);
      setLast(null);
      busy.current = false;
    }, 1100);
  };

  // işaretler
  const marks: Record<number, SquareMark> = {};
  if (last !== null) marks[last] = 'last';
  if (heroSq !== null && (ex.k === 'moves' || ex.k === 'stars') && hero) marks[hero.sq] = 'select';
  if (ex.k === 'moves' || ex.k === 'find') found.forEach((s) => (marks[s] = 'found'));
  if (ex.k === 'stars' && hero && mistakes >= 2 && !solved) legalMoves(pieces, hero).forEach((s) => !pieces.some((p) => p.sq === s) && (marks[s] = 'dot'));
  if (selected !== null) {
    marks[selected] = 'select';
    const p = pieces.find((q) => q.sq === selected);
    if (p) legalMoves(pieces, p).forEach((s) => (marks[s] = pieces.some((q) => q.sq === s) ? 'target' : 'dot'));
  }
  if (wrong !== null) marks[wrong] = 'wrong';

  return (
    <section className="card space-y-3 !p-4 sm:!p-6" data-exercise={ex.k}>
      <div className="flex items-start gap-3">
        <button onClick={() => void speak(ex.prompt)} className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-teal-600 text-white shadow-[0_4px_0_#115e59]" aria-label="Soruyu dinle">
          <Volume2 />
        </button>
        <p className="flex-1 text-xl font-bold leading-snug text-slate-800 sm:text-2xl" data-prompt>
          {ex.prompt}
        </p>
      </div>
      {ex.k === 'moves' || ex.k === 'find' ? (
        <p className="text-center font-bold text-teal-700" data-count>
          ✅ {found.length}/{goal.length} kare
        </p>
      ) : ex.k === 'stars' ? (
        <p className="text-center font-bold text-amber-700" data-count>
          ⭐ {collected.length}/{starSqs.length} · 👣 {moves} hamle {minMoves > 0 && <span className="text-slate-500">(en az {minMoves})</span>}
        </p>
      ) : null}

      {(ex.k !== 'quiz' || ex.pos !== undefined) && (
        <ChessBoard pieces={pieces} marks={marks} stars={starSqs.filter((s) => !collected.includes(s))} onSquare={tap} />
      )}

      {ex.k === 'quiz' && (
        <div className="grid gap-2 sm:grid-cols-2" role="group" aria-label="Seçenekler">
          {ex.options.map((o, k) => (
            <button
              key={k}
              data-option={k}
              disabled={solved}
              onClick={() => (k === ex.answer ? win() : flashWrong(-1, 'Olmadı, bir daha düşün.'))}
              className={`rounded-2xl p-4 text-left text-lg font-bold shadow-md ring-4 transition active:scale-95 ${solved && k === ex.answer ? 'bg-emerald-50 ring-emerald-400' : 'bg-white ring-transparent hover:ring-teal-200'}`}
            >
              {String.fromCharCode(65 + k)}) {o}
            </button>
          ))}
        </div>
      )}

      <p className={`min-h-[1.75rem] text-center text-lg font-bold ${solved ? 'text-emerald-700' : 'text-rose-600'}`} aria-live="polite" data-note>
        {note}
      </p>
      {solved && (
        <div className="flex justify-center">
          <button onClick={() => onDone(exStars())} className="btn-primary !bg-teal-600 !shadow-[0_5px_0_#115e59]" data-next autoFocus>
            Devam ▶
          </button>
        </div>
      )}
    </section>
  );
}

// ------------------------------------------------------------------ DERS SONU
function LessonDone({ lesson, scores, onRetry, onExit, onNext }: { lesson: ChessLesson; scores: number[]; onRetry: () => void; onExit: () => void; onNext?: () => void }) {
  const { completeChessLesson } = useApp();
  const stars = Math.max(1, Math.floor(scores.reduce((a, b) => a + b, 0) / scores.length));
  const [gain, setGain] = useState<number | null>(null);
  const saved = useRef(false);
  useEffect(() => {
    if (saved.current) return;
    saved.current = true;
    setGain(completeChessLesson(lesson.id, stars));
    sfx.win();
    void confetti({ particleCount: 120, spread: 110, origin: { y: 0.5 }, zIndex: 70, colors: ['#0f766e', '#f59e0b', '#fdf3dc', '#2f8f83'] });
    void speak(`Tebrikler! ${lesson.title} dersini bitirdin. ${stars} yıldız aldın!`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-teal-700 to-emerald-800 p-6 text-center text-white shadow-xl" data-lesson-done>
      <div className="mx-auto grid h-32 w-32 place-items-center rounded-full bg-white/15 ring-8 ring-white/25">
        {lesson.piece ? <PieceSvg t={lesson.piece} c="w" className="h-24 w-24" /> : <span className="text-6xl">{lesson.emoji}</span>}
      </div>
      <p className="mt-3 text-3xl font-bold">{lesson.title} dersi bitti!</p>
      <p className="mt-1 text-4xl" aria-label={`${stars} yıldız`}>
        {[1, 2, 3].map((s) => (
          <span key={s} className={s <= stars ? '' : 'opacity-30 grayscale'}>
            ⭐
          </span>
        ))}
      </p>
      {gain !== null && gain > 0 && <p className="mx-auto mt-2 w-fit rounded-full bg-amber-300 px-5 py-1.5 text-2xl font-bold text-amber-900">⭐ +{gain}</p>}
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        <button onClick={onRetry} className="btn-secondary">
          Tekrar yap
        </button>
        <button onClick={onExit} className="btn-secondary">
          Dersler
        </button>
        {onNext && (
          <button onClick={onNext} className="btn-primary !bg-amber-500 !shadow-[0_5px_0_#b45309]" data-next-lesson>
            Sonraki ders ▶
          </button>
        )}
      </div>
    </section>
  );
}
