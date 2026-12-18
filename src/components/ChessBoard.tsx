import type { ReactNode } from 'react';
import { file, isLight, row, type Piece, type PieceType, type Side } from '../lib/chess';

/** Basit, çocuk dostu taş çizimleri (viewBox 45×45) */
export function PieceSvg({ t, c, className = 'h-full w-full' }: { t: PieceType; c: Side; className?: string }) {
  const fill = c === 'w' ? '#ffffff' : '#334155';
  const stroke = c === 'w' ? '#1e293b' : '#0f172a';
  const detail = c === 'w' ? '#1e293b' : '#e2e8f0';
  const base = <path d="M10 39 H35 V35 C35 33 33 32 31 32 H14 C12 32 10 33 10 35 Z" />;
  let body: ReactNode;
  switch (t) {
    case 'piyon':
      body = (
        <>
          <circle cx="22.5" cy="12.5" r="5.5" />
          <path d="M15.5 32 C15.5 25 18.5 20.5 22.5 19.5 C26.5 20.5 29.5 25 29.5 32 Z" />
          {base}
        </>
      );
      break;
    case 'kale':
      body = (
        <>
          <path d="M14.5 32 L15.5 21 H29.5 L30.5 32 Z" />
          <path d="M12.5 21 V11 H16.5 V14.5 H20.5 V11 H24.5 V14.5 H28.5 V11 H32.5 V21 Z" />
          {base}
          <path d="M15.5 21 H29.5" fill="none" stroke={detail} strokeWidth="1.2" />
        </>
      );
      break;
    case 'fil':
      body = (
        <>
          <circle cx="22.5" cy="7" r="2.6" />
          <path d="M22.5 9.5 C16.5 14 14.5 20 15.5 25.5 C16.5 29 28.5 29 29.5 25.5 C30.5 20 28.5 14 22.5 9.5 Z" />
          <path d="M15 32 C16 29.5 18 28.5 22.5 28.5 C27 28.5 29 29.5 30 32 Z" />
          {base}
          <path d="M25 14.5 L20 21" fill="none" stroke={detail} strokeWidth="1.8" strokeLinecap="round" />
        </>
      );
      break;
    case 'at':
      body = (
        <>
          <path d="M13 32 C13 26 16 23 19.5 21 C17 22 14 23.5 12 22.5 C10 21.5 10.5 19 12 17.5 C14 15.5 16 13 18 10.5 L17.5 6.5 L21 9 C26 8.5 31.5 12 32.5 19 C33.5 25 32 29 31.5 32 Z" />
          {base}
          <circle cx="19.5" cy="13.5" r="1.3" fill={detail} stroke="none" />
          <path d="M24 10.5 C27 12 29.5 15 30 19" fill="none" stroke={detail} strokeWidth="1.2" strokeLinecap="round" />
        </>
      );
      break;
    case 'vezir':
      body = (
        <>
          <path d="M12.5 31.5 L10 14.5 L16.5 24 L18 11.5 L22.5 22.5 L27 11.5 L28.5 24 L35 14.5 L32.5 31.5 Z" />
          {[
            [10, 13],
            [18, 10],
            [22.5, 8.5],
            [27, 10],
            [35, 13],
          ].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="2.3" />
          ))}
          {base}
          <path d="M13.5 28.5 H31.5" fill="none" stroke={detail} strokeWidth="1.2" />
        </>
      );
      break;
    case 'sah':
      body = (
        <>
          <path d="M22.5 4 V12 M19 7.5 H26" fill="none" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M22.5 22 C20 17.5 20 14.5 22.5 13 C25 14.5 25 17.5 22.5 22 Z" />
          <path d="M13.5 31.5 C10 25 13.5 19 22.5 22 C31.5 19 35 25 31.5 31.5 Z" />
          {base}
          <path d="M14.5 28 H30.5" fill="none" stroke={detail} strokeWidth="1.2" />
        </>
      );
      break;
  }
  return (
    <svg viewBox="0 0 45 45" className={className} aria-hidden>
      <g fill={fill} stroke={stroke} strokeWidth="1.6" strokeLinejoin="round">
        {body}
      </g>
    </svg>
  );
}

export type SquareMark = 'dot' | 'found' | 'wrong' | 'select' | 'target' | 'last' | 'demo';

const FILES = 'abcdefgh';

/** 8×8 tahta: kareler dokunulabilir, taşlar kayarak hareket eder */
export function ChessBoard({
  pieces,
  marks = {},
  stars = [],
  onSquare,
  label = 'Satranç tahtası',
}: {
  pieces: Piece[];
  marks?: Record<number, SquareMark>;
  stars?: number[];
  onSquare?: (sq: number) => void;
  label?: string;
}) {
  return (
    <div className="mx-auto w-full max-w-[min(94vw,30rem)]" data-chessboard>
      <div className="rounded-2xl bg-gradient-to-br from-amber-800 to-amber-950 p-1.5 shadow-xl ring-4 ring-amber-300 sm:p-2">
        <div className="relative grid aspect-square grid-cols-8 overflow-hidden rounded-lg" role="grid" aria-label={label}>
          {Array.from({ length: 64 }, (_, s) => {
            const m = marks[s];
            const light = isLight(s);
            return (
              <button
                key={s}
                data-sq={s}
                data-mark={m ?? ''}
                onClick={() => onSquare?.(s)}
                aria-label={`${FILES[file(s)]}${8 - row(s)}`}
                className={`relative ${light ? 'bg-[#fdf3dc]' : 'bg-[#2f8f83]'} ${m === 'wrong' ? 'animate-wiggle' : ''}`}
              >
                {m === 'select' && <span className="absolute inset-0 bg-yellow-300/70" />}
                {m === 'last' && <span className="absolute inset-0 bg-yellow-200/50" />}
                {m === 'demo' && <span className="absolute inset-[6%] animate-pulse rounded-lg bg-sky-400/70" />}
                {m === 'found' && <span className="absolute inset-[8%] rounded-lg bg-emerald-400/85 ring-2 ring-white" />}
                {m === 'wrong' && <span className="absolute inset-[8%] rounded-lg bg-rose-500/80" />}
                {m === 'target' && <span className="absolute inset-[4%] rounded-full ring-4 ring-rose-500/80" />}
                {m === 'dot' && <span className="absolute left-1/2 top-1/2 h-[30%] w-[30%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-slate-900/30" />}
                {stars.includes(s) && <span className="absolute inset-0 grid place-items-center text-[min(5.5vw,1.9rem)] drop-shadow">⭐</span>}
                {file(s) === 0 && <span className={`absolute left-0.5 top-0 text-[9px] font-bold sm:text-[11px] ${light ? 'text-[#2f8f83]' : 'text-[#fdf3dc]'}`}>{8 - row(s)}</span>}
                {row(s) === 7 && (
                  <span className={`absolute bottom-0 right-0.5 text-[9px] font-bold sm:text-[11px] ${light ? 'text-[#2f8f83]' : 'text-[#fdf3dc]'}`}>{FILES[file(s)]}</span>
                )}
              </button>
            );
          })}
          {/* taşlar: kareye göre kayarak hareket eder */}
          {pieces.map((p) => (
            <div
              key={p.id}
              data-piece={`${p.c}${p.t}`}
              className="pointer-events-none absolute left-0 top-0 h-[12.5%] w-[12.5%] p-[1%] transition-transform duration-300 ease-out"
              style={{ transform: `translate(${file(p.sq) * 100}%, ${row(p.sq) * 100}%)` }}
            >
              <PieceSvg t={p.t} c={p.c} className="h-full w-full drop-shadow-[0_2px_1px_rgba(0,0,0,0.35)]" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
