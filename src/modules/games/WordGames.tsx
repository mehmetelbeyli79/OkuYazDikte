import { ArrowRight, RotateCcw, Volume2 } from 'lucide-react';
import { useCallback, useMemo, useRef, useState } from 'react';
import { SyllableText } from '../../components/SyllableText';
import { useApp } from '../../context/AppContext';
import type { WordItem } from '../../data/mebCurriculum';
import { celebrate } from '../../lib/celebrate';
import { sfx } from '../../lib/sfx';
import { speak } from '../../lib/speech';
import { pick, shuffle, trLower } from '../../lib/turkish';

/**
 * OKUMA YAZMA OYUNLARI (yalnızca öğrenilen harflerle):
 * - Kelime Bulmacası: harf tablosunda saklı kelimeleri bul (soldan sağa ve yukarıdan aşağı)
 * - Oku ve Bul: yazılı kelimeyi oku, resmini seç (ses yok → gerçek okuma)
 * - Kelime Hafızası: kelime kartını resim kartıyla eşleştir
 */

/** Resimli ve aynı resmi başka kelimeyle paylaşmayan kelimeler */
function pictureWords(words: WordItem[]) {
  const seen = new Map<string, number>();
  for (const w of words) if (w.emoji) seen.set(w.emoji, (seen.get(w.emoji) ?? 0) + 1);
  return words.filter((w) => w.emoji && seen.get(w.emoji) === 1);
}

// ================================================================ KELİME BULMACASI

type Placed = { word: WordItem; cells: number[] };
function makeSearch(words: WordItem[], letters: string[]): { size: number; grid: string[]; placed: Placed[] } {
  const pool = shuffle(words.filter((w) => [...trLower(w.text)].length >= 3 && [...trLower(w.text)].length <= 6 && !w.text.includes(' ')));
  const want = pool.length >= 5 ? 4 : Math.min(3, pool.length);
  const longest = Math.max(...pool.slice(0, 8).map((w) => [...w.text].length), 4);
  const size = Math.min(6, Math.max(5, longest));
  for (let attempt = 0; attempt < 60; attempt++) {
    const grid: (string | null)[] = Array(size * size).fill(null);
    const placed: Placed[] = [];
    for (const w of shuffle(pool)) {
      if (placed.length >= want) break;
      const ch = [...trLower(w.text)];
      if (ch.length > size || placed.some((p) => p.word.text === w.text)) continue;
      for (let t = 0; t < 40; t++) {
        const vertical = Math.random() < 0.5;
        const r0 = Math.floor(Math.random() * (vertical ? size - ch.length + 1 : size));
        const c0 = Math.floor(Math.random() * (vertical ? size : size - ch.length + 1));
        const cells = ch.map((_, k) => (vertical ? (r0 + k) * size + c0 : r0 * size + c0 + k));
        if (cells.every((c, k) => grid[c] === null || grid[c] === ch[k])) {
          cells.forEach((c, k) => (grid[c] = ch[k]));
          placed.push({ word: w, cells });
          break;
        }
      }
    }
    if (placed.length < want) continue;
    const filled = grid.map((g) => g ?? pick(letters)!);
    // bir kelime tabloda başka bir yerde de çıkmasın (yanlışlıkla iki çözüm)
    const lines: string[] = [];
    for (let r = 0; r < size; r++) lines.push(filled.slice(r * size, r * size + size).join(''));
    for (let c = 0; c < size; c++) lines.push(Array.from({ length: size }, (_, r) => filled[r * size + c]).join(''));
    const dup = placed.some((p) => lines.join('|').split(trLower(p.word.text)).length - 1 > 1);
    if (dup) continue;
    return { size, grid: filled, placed };
  }
  return { size: 5, grid: [], placed: [] };
}

export function KelimeBulmacasi({ words, letters }: { words: WordItem[]; letters: string[] }) {
  const { award, noteWordGame } = useApp();
  const [round, setRound] = useState(() => makeSearch(words, letters));
  const [found, setFound] = useState<string[]>([]);
  const [start, setStart] = useState<number | null>(null);
  const [flash, setFlash] = useState<number[]>([]);
  const gridRef = useRef<HTMLDivElement>(null);
  const { size, grid, placed } = round;
  const done = placed.length > 0 && found.length === placed.length;
  const foundCells = new Set(placed.filter((p) => found.includes(p.word.text)).flatMap((p) => p.cells));

  const attempt = (a: number, b: number) => {
    const [ra, ca, rb, cb] = [Math.floor(a / size), a % size, Math.floor(b / size), b % size];
    let cells: number[] = [];
    if (ra === rb) cells = Array.from({ length: Math.abs(cb - ca) + 1 }, (_, k) => ra * size + Math.min(ca, cb) + k);
    else if (ca === cb) cells = Array.from({ length: Math.abs(rb - ra) + 1 }, (_, k) => (Math.min(ra, rb) + k) * size + ca);
    const hit = placed.find((p) => !found.includes(p.word.text) && p.cells.length === cells.length && p.cells.every((c, k) => c === cells[k]));
    setStart(null);
    if (hit) {
      const next = [...found, hit.word.text];
      setFound(next);
      sfx.correct();
      void speak(hit.word.text, { rateFactor: 0.85 });
      if (next.length === placed.length) {
        award(2, 'games');
        noteWordGame(0);
        setTimeout(() => celebrate('Bütün kelimeleri buldun!'), 600);
      }
    } else {
      sfx.wrong();
      setFlash(cells.length ? cells : [a, b]);
      setTimeout(() => setFlash([]), 450);
    }
  };

  const cellAt = (x: number, y: number) => {
    const el = document.elementFromPoint(x, y) as HTMLElement | null;
    const v = el?.closest('[data-ws-cell]')?.getAttribute('data-ws-cell');
    return v == null ? null : Number(v);
  };

  if (!placed.length) return <p className="card text-center text-xl font-bold text-slate-600">Bu oyun için biraz daha harf öğrenelim.</p>;

  return (
    <section className="card flex flex-col items-center gap-4 py-6" data-wordsearch>
      <p className="text-center text-xl font-bold text-slate-600">Tablodaki kelimeleri bul! İlk harfe, sonra son harfe dokun.</p>
      <div className="flex flex-wrap justify-center gap-2" data-ws-list>
        {placed.map((p) => {
          const ok = found.includes(p.word.text);
          return (
            <span
              key={p.word.text}
              className={`flex items-center gap-1 rounded-2xl px-3 py-1 text-2xl font-bold ${ok ? 'bg-green-100 text-green-700 line-through' : 'bg-amber-50 text-slate-700 ring-2 ring-amber-200'}`}
            >
              {p.word.emoji && <span>{p.word.emoji}</span>}
              {p.word.text}
            </span>
          );
        })}
      </div>
      <div
        ref={gridRef}
        className="grid w-full max-w-[min(92vw,26rem)] touch-none select-none gap-1 rounded-3xl bg-amber-100 p-2 ring-4 ring-amber-300"
        style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
        onPointerUp={(e) => {
          if (start === null) return;
          const c = cellAt(e.clientX, e.clientY);
          if (c !== null && c !== start) attempt(start, c);
        }}
      >
        {grid.map((ch, i) => (
          <button
            key={i}
            data-ws-cell={i}
            onPointerDown={(e) => {
              (e.target as HTMLElement).releasePointerCapture?.(e.pointerId);
              if (done) return;
              if (start === null || start === i) setStart(i);
              else attempt(start, i);
            }}
            className={`grid aspect-square place-items-center rounded-xl text-[clamp(1.4rem,7vw,2.2rem)] font-bold transition ${
              flash.includes(i)
                ? 'animate-wiggle bg-rose-200 text-rose-700'
                : foundCells.has(i)
                  ? 'bg-green-300 text-green-900'
                  : start === i
                    ? 'bg-sky-300 text-sky-900 ring-4 ring-sky-500'
                    : 'bg-white text-slate-800'
            }`}
          >
            {ch}
          </button>
        ))}
      </div>
      {done && (
        <button
          onClick={() => {
            setRound(makeSearch(words, letters));
            setFound([]);
            setStart(null);
          }}
          className="btn-primary"
          data-next
        >
          Yeni bulmaca <ArrowRight />
        </button>
      )}
    </section>
  );
}

// ================================================================ OKU VE BUL

export function OkuVeBul({ words }: { words: WordItem[] }) {
  const { award, recordPractice, noteWordGame, settings } = useApp();
  const pics = useMemo(() => pictureWords(words), [words]);
  const make = useCallback(() => {
    const answer = pick(pics)!;
    const others = shuffle(pics.filter((w) => w.text !== answer.text)).slice(0, pics.length >= 4 ? 3 : 2);
    return { answer, options: shuffle([answer, ...others]) };
  }, [pics]);
  const [round, setRound] = useState(make);
  const [wrong, setWrong] = useState<string[]>([]);
  const [done, setDone] = useState(false);

  if (pics.length < 3) return <p className="card text-center text-xl font-bold text-slate-600">Bu oyun için biraz daha harf öğrenelim.</p>;

  const choose = (w: WordItem) => {
    if (done || wrong.includes(w.text)) return;
    if (w.text === round.answer.text) {
      setDone(true);
      award(wrong.length ? 1 : 2, 'games');
      recordPractice(w.text, wrong.length === 0);
      noteWordGame(1);
      sfx.correct();
      celebrate(`Evet, ${w.text}!`);
    } else {
      sfx.wrong();
      setWrong((x) => [...x, w.text]);
      void speak('Bir daha oku. Hecelere dokunabilirsin.');
    }
  };

  return (
    <section className="card flex flex-col items-center gap-6 py-8" data-okubul>
      <p className="text-xl font-bold text-slate-600">Kelimeyi oku, resmini bul!</p>
      <div className="rounded-3xl bg-gradient-to-b from-sky-50 to-white px-8 py-5 text-6xl ring-4 ring-sky-200" data-okubul-word>
        <SyllableText text={round.answer.text} colored={settings.syllableColors} />
      </div>
      <div className="grid w-full max-w-xl grid-cols-2 gap-4">
        {round.options.map((w) => {
          const isWrong = wrong.includes(w.text);
          const isRight = done && w.text === round.answer.text;
          return (
            <button
              key={w.text}
              onClick={() => choose(w)}
              disabled={isWrong}
              className={`grid aspect-[4/3] place-items-center rounded-3xl border-4 text-7xl transition active:scale-95 ${
                isRight ? 'border-green-500 bg-green-50' : isWrong ? 'animate-wiggle border-rose-200 bg-rose-50 opacity-40' : 'border-slate-200 bg-white'
              }`}
              aria-label={done ? w.text : `resim ${round.options.indexOf(w) + 1}`}
              data-pic={w.text}
            >
              {w.emoji}
            </button>
          );
        })}
      </div>
      {done && (
        <button
          onClick={() => {
            setRound(make());
            setWrong([]);
            setDone(false);
          }}
          className="btn-primary"
          data-next
        >
          Sıradaki <ArrowRight />
        </button>
      )}
    </section>
  );
}

// ================================================================ KELİME HAFIZASI

type MemCard = { id: number; word: string; face: 'text' | 'pic'; emoji: string };
function makeMemory(pics: WordItem[], pairs: number): MemCard[] {
  const chosen = shuffle(pics).slice(0, pairs);
  return shuffle(
    chosen.flatMap((w, i) => [
      { id: i * 2, word: w.text, face: 'text' as const, emoji: w.emoji! },
      { id: i * 2 + 1, word: w.text, face: 'pic' as const, emoji: w.emoji! },
    ]),
  );
}

export function KelimeHafizasi({ words }: { words: WordItem[] }) {
  const { award, noteWordGame } = useApp();
  const pics = useMemo(() => pictureWords(words), [words]);
  const [pairs, setPairs] = useState<number | null>(null);
  const [cards, setCards] = useState<MemCard[]>([]);
  const [open, setOpen] = useState<number[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const [tries, setTries] = useState(0);
  const busy = useRef(false);
  const levels = [3, 4, 6].filter((n) => n <= pics.length);
  const done = pairs !== null && matched.length === pairs;

  if (levels.length === 0) return <p className="card text-center text-xl font-bold text-slate-600">Bu oyun için biraz daha harf öğrenelim.</p>;

  const startGame = (n: number) => {
    setPairs(n);
    setCards(makeMemory(pics, n));
    setOpen([]);
    setMatched([]);
    setTries(0);
    sfx.click();
  };

  const flip = (c: MemCard) => {
    if (busy.current || open.includes(c.id) || matched.includes(c.word) || done) return;
    sfx.click();
    const next = [...open, c.id];
    setOpen(next);
    if (next.length < 2) return;
    setTries((t) => t + 1);
    const [a, b] = next.map((id) => cards.find((x) => x.id === id)!);
    if (a.word === b.word) {
      const m = [...matched, a.word];
      setMatched(m);
      setOpen([]);
      sfx.correct();
      void speak(a.word, { rateFactor: 0.85 });
      if (m.length === pairs) {
        const good = tries + 1 <= pairs * 2;
        award(good ? 2 : 1, 'games');
        noteWordGame(2);
        setTimeout(() => celebrate('Bütün eşleri buldun!'), 600);
      }
    } else {
      busy.current = true;
      setTimeout(() => {
        setOpen([]);
        busy.current = false;
      }, 1000);
    }
  };

  if (pairs === null)
    return (
      <section className="card flex flex-col items-center gap-5 py-8" data-kelimehafiza-menu>
        <p className="text-center text-xl font-bold text-slate-600">Kelime kartını resim kartıyla eşleştir. Kaç çift olsun?</p>
        <div className="flex flex-wrap justify-center gap-3">
          {levels.map((n) => (
            <button key={n} onClick={() => startGame(n)} className="btn-primary !bg-fuchsia-600 !shadow-[0_5px_0_#86198f]" data-pairs={n}>
              🃏 {n} çift
            </button>
          ))}
        </div>
      </section>
    );

  const cols = cards.length <= 6 ? 3 : 4;
  return (
    <section className="card flex flex-col items-center gap-4 py-6" data-kelimehafiza>
      <p className="text-lg font-bold text-slate-600">
        Bulunan: {matched.length}/{pairs} · Deneme: {tries}
      </p>
      <div className="grid w-full max-w-xl gap-2 sm:gap-3" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
        {cards.map((c) => {
          const up = open.includes(c.id) || matched.includes(c.word);
          return (
            <button
              key={c.id}
              onClick={() => flip(c)}
              className={`grid aspect-[4/5] place-items-center rounded-2xl border-4 p-1 font-bold shadow transition active:scale-95 ${
                matched.includes(c.word)
                  ? 'border-green-400 bg-green-50'
                  : up
                    ? 'border-fuchsia-300 bg-white'
                    : 'border-fuchsia-700 bg-gradient-to-br from-fuchsia-500 to-violet-600'
              }`}
              aria-label={up ? (c.face === 'text' ? c.word : `resim: ${c.word}`) : 'kapalı kart'}
              data-card={c.id}
              data-word={c.word}
              data-face={c.face}
            >
              {up ? (
                c.face === 'text' ? (
                  <span className="break-all text-center text-[clamp(1.2rem,5.5vw,2rem)] leading-tight text-slate-800">{c.word}</span>
                ) : (
                  <span className="text-5xl sm:text-6xl">{c.emoji}</span>
                )
              ) : (
                <span className="text-4xl text-white/80">?</span>
              )}
            </button>
          );
        })}
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {done && (
          <button onClick={() => startGame(pairs)} className="btn-primary" data-next>
            <RotateCcw /> Yeniden
          </button>
        )}
        <button onClick={() => setPairs(null)} className="btn-secondary !py-2 !text-base">
          Çift sayısını değiştir
        </button>
        <button onClick={() => void speak('Kelime kartını, aynı şeyin resmiyle eşleştir.')} className="btn-secondary !py-2 !text-base" aria-label="Yönergeyi dinle">
          <Volume2 size={20} />
        </button>
      </div>
    </section>
  );
}
