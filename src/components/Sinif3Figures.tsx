import type { ReactNode } from 'react';
import type { S3Cell, S3Shape, S3Stem } from '../lib/sinif3';
import { StemView as BilsemStem } from './BilsemFigures';

/** 3. sınıf denemelerinin çizimleri (yazım kuralları: src/lib/sinif3.ts) */

const FILL: Record<string, string> = {
  K: '#ef4444', M: '#3b82f6', Y: '#16a34a', S: '#facc15', P: '#9333ea', O: '#fb923c', T: '#2dd4bf', B: '#f472b6', W: '#ffffff', D: '#14532d', L: '#86efac', '#': '#1e293b',
};
const INK = '#1e293b';

const poly = (n: number, k = 1) =>
  Array.from({ length: n }, (_, i) => {
    const a = (Math.PI * 2 * i) / n - Math.PI / 2;
    const r = i % 2 ? k : 1;
    return `${(Math.cos(a) * r).toFixed(3)},${(Math.sin(a) * r).toFixed(3)}`;
  }).join(' ');

/** Birim şekil: merkez (0,0), yarıçap 1; ucu yukarıda */
const PATHS: Record<string, ReactNode> = {
  daire: <circle r="0.94" />,
  kare: <rect x="-0.8" y="-0.8" width="1.6" height="1.6" />,
  ucgen: <polygon points="0,-0.98 0.95,0.72 -0.95,0.72" />,
  baklava: <polygon points="0,-1 0.8,0 0,1 -0.8,0" />,
  besgen: <polygon points={poly(5)} />,
  altigen: <polygon points={poly(6)} />,
  yedigen: <polygon points={poly(7)} />,
  yildiz: <polygon points={poly(10, 0.48)} />,
  ok: <polygon points="0,-0.98 0.72,-0.2 0.3,-0.2 0.3,0.92 -0.3,0.92 -0.3,-0.2 -0.72,-0.2" />,
};
const DOTS: [number, number][][] = [
  [],
  [[0, 0]],
  [[-1, 0], [1, 0]],
  [[0, -0.9], [-1, 0.7], [1, 0.7]],
  [[-1, -0.85], [1, -0.85], [-1, 0.85], [1, 0.85]],
  [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
];

function Shape({ f, x, y, rad }: { f: S3Shape; x: number; y: number; rad: number }) {
  // üçgende ağırlık merkezi biraz aşağıdadır; noktalar kenara taşmasın
  const dy = f.s === 'ucgen' ? 0.18 : f.s === 'yildiz' ? 0.04 : 0;
  const spread = f.s === 'ucgen' || f.s === 'yildiz' ? 0.24 : 0.34;
  const dot = (f.n >= 4 ? 0.1 : 0.115) * rad;
  const dark = f.c === 'D' || f.c === '#';
  return (
    <g transform={`translate(${x} ${y})`}>
      <g transform={`rotate(${f.r}) scale(${rad})`} fill={FILL[f.c]} stroke={INK} strokeWidth={(f.mod === '!' ? 7 : 2.4) / rad} strokeLinejoin="round">
        {PATHS[f.s]}
      </g>
      {f.mod === '|' && <line x1="0" x2="0" y1={-rad * 0.6} y2={rad * 0.6} stroke="#fff" strokeWidth="5" />}
      {f.mod === '-' && <line y1="0" y2="0" x1={-rad * 0.6} x2={rad * 0.6} stroke="#fff" strokeWidth="5" />}
      {(DOTS[f.n] ?? []).map(([dx, dY], i) => (
        <circle key={i} cx={dx * spread * rad} cy={(dY * spread + dy) * rad} r={dot} fill={dark ? '#fff' : INK} />
      ))}
    </g>
  );
}

function Grid({ rows }: { rows: string[] }) {
  const w = Math.max(...rows.map((r) => r.length));
  const h = rows.length;
  const u = 96 / Math.max(w, h);
  const ox = (100 - w * u) / 2;
  const oy = (100 - h * u) / 2;
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden>
      {/* boş kareler önce: renkli karelerin kenar çizgisi üstte kalsın */}
      {[true, false].flatMap((empty) =>
        rows.flatMap((r, y) =>
          [...r].map((c, x) =>
            c === '_' || (c === '.') !== empty ? null : (
              <rect key={`${x}-${y}`} x={ox + x * u} y={oy + y * u} width={u} height={u} fill={empty ? '#f8fafc' : FILL[c]} stroke={empty ? '#94a3b8' : INK} strokeWidth={empty ? 0.8 : 1.4} />
            ),
          ),
        ),
      )}
    </svg>
  );
}

function Paper({ pts, fold }: { pts: [number, number][]; fold?: 'dikey' | 'yatay' | 'iki' }) {
  return (
    <svg viewBox="-4 -4 108 108" className="h-full w-full" aria-hidden>
      <rect width="100" height="100" rx="2" fill="#fffbeb" stroke={INK} strokeWidth="2" />
      {/* katlanıp altta kalan yarı gölgeli */}
      {fold && fold !== 'yatay' && <rect x="50" width="49" y="1" height="98" fill="#cbd5e1" opacity="0.6" />}
      {fold && fold !== 'dikey' && <rect x="1" width={fold === 'iki' ? 49 : 98} y={fold === 'iki' ? 50 : 1} height="49" fill="#cbd5e1" opacity="0.6" />}
      {fold && fold !== 'yatay' && <line x1="50" x2="50" y1="-4" y2="104" stroke="#ea580c" strokeWidth="2" strokeDasharray="5 4" />}
      {fold && fold !== 'dikey' && <line y1="50" y2="50" x1="-4" x2="104" stroke="#ea580c" strokeWidth="2" strokeDasharray="5 4" />}
      {pts.map(([x, y], i) => (
        <circle key={i} cx={x * 100} cy={y * 100} r="5" fill={INK} />
      ))}
    </svg>
  );
}

export function S3CellView({ cell }: { cell: S3Cell }) {
  switch (cell.t) {
    case 'izgara':
      return <Grid rows={cell.rows} />;
    case 'delik':
      return <Paper pts={cell.pts} />;
    case 'yazi':
      // en uzun kelime kutunun genişliğine sığacak boyda yazılır
      return (
        <span className="grid h-full w-full place-items-center text-center font-bold leading-tight text-indigo-800 [container-type:inline-size]">
          <span style={{ fontSize: `clamp(0.65rem, ${Math.round(160 / Math.max(...cell.v.split(/\s+/).map((w) => w.length)))}cqw, ${/[a-zçğıöşü]{2}/.test(cell.v) ? 1.4 : 1.9}rem)` }}>{cell.v}</span>
        </span>
      );
    case 'svg':
      return <svg viewBox={`0 0 ${cell.w} ${cell.h}`} className="h-full w-full" aria-hidden dangerouslySetInnerHTML={{ __html: cell.svg }} />;
    case 'yan':
      return (
        <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden>
          <Shape f={cell.a} x={26} y={50} rad={22} />
          <Shape f={cell.b} x={74} y={50} rad={22} />
        </svg>
      );
    case 'ic':
      return (
        <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden>
          <Shape f={cell.dis} x={50} y={50} rad={44} />
          <Shape f={cell.ic} x={50} y={cell.dis.s === 'ucgen' ? 58 : 50} rad={16} />
        </svg>
      );
    case 'sekil':
      return (
        <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden>
          <Shape f={cell.f} x={50} y={cell.f.s === 'ucgen' && !cell.f.r ? 54 : 50} rad={40} />
        </svg>
      );
  }
}

function Box({ children, size = 'w-16 sm:w-24' }: { children?: ReactNode; size?: string }) {
  return children ? (
    <div className={`${size} grid aspect-square shrink-0 place-items-center rounded-2xl bg-white p-1.5 shadow ring-1 ring-slate-200`}>{children}</div>
  ) : (
    <div className={`${size} grid aspect-square shrink-0 place-items-center rounded-2xl border-[3px] border-dashed border-indigo-400 bg-indigo-50 text-4xl font-bold text-indigo-500`}>?</div>
  );
}
const Arrow = () => (
  <span className="text-xl font-bold text-amber-500 sm:text-2xl" aria-hidden>
    ➜
  </span>
);

const LINE = { fill: 'none', stroke: INK, strokeWidth: 2.5, strokeLinejoin: 'round' as const };
const DRAW: Record<string, ReactNode> = {
  kosegen: <path d="M10 10H90V90H10ZM10 10L90 90M90 10L10 90" {...LINE} />,
  kare3: <path d="M8 8H92V92H8ZM36 8V92M64 8V92M8 36H92M8 64H92" {...LINE} />,
  ucgen3: <path d="M50 8L95 88H5ZM50 8L35 88M50 8L65 88" {...LINE} />,
  serit4: <path d="M4 38H96V61H4ZM27 38V61M50 38V61M73 38V61" {...LINE} />,
  nokta3: (
    <>
      {[20, 50, 80].flatMap((x) => [20, 50, 80].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r="5" fill={INK} />))}
    </>
  ),
};

export function S3StemView({ stem }: { stem: S3Stem }) {
  switch (stem.k) {
    case 'yok':
      return null;
    case 'kup':
      return <BilsemStem stem={{ k: 'cubes', h: [[3, 3, 3], [3, 3, 3], [3, 3, 3]] }} />;
    case 'seq': {
      const chain = stem.cells.includes(null); // "?" yoksa sıra değil, yan yana şekillerdir
      return (
        <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2" data-stem="seq">
          {stem.cells.map((c, i) => (
            <span key={i} className="flex items-center gap-1.5 sm:gap-2">
              {i > 0 && chain && <Arrow />}
              <Box size={stem.cells.length > 4 ? 'w-14 sm:w-20' : undefined}>{c && <S3CellView cell={c} />}</Box>
            </span>
          ))}
        </div>
      );
    }
    case 'mat':
      return (
        <div className="mx-auto grid w-fit grid-cols-3 gap-2 rounded-3xl bg-indigo-100/70 p-3 ring-2 ring-indigo-200" data-stem="mat">
          {stem.cells.map((c, i) => (
            <Box key={i} size="w-20 sm:w-24">
              {c && <S3CellView cell={c} />}
            </Box>
          ))}
        </div>
      );
    case 'ana':
      return (
        <div className="flex flex-wrap items-center justify-center gap-3" data-stem="ana">
          <div className="flex items-center gap-2 rounded-3xl bg-cyan-50 p-2 ring-2 ring-cyan-200">
            <Box size="w-20 sm:w-24">
              <S3CellView cell={stem.a} />
            </Box>
            <Arrow />
            <Box size="w-20 sm:w-24">
              <S3CellView cell={stem.b} />
            </Box>
          </div>
          <div className="flex items-center gap-2 rounded-3xl bg-indigo-50 p-2 ring-2 ring-indigo-200">
            <Box size="w-20 sm:w-24">
              <S3CellView cell={stem.c} />
            </Box>
            <Arrow />
            <Box size="w-20 sm:w-24" />
          </div>
        </div>
      );
    case 'izgara':
    case 'kart':
      return (
        <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6" data-stem={stem.k}>
          <div className="text-center">
            <Box>
              <S3CellView cell={stem.ornek} />
            </Box>
            <span className="text-sm font-bold text-slate-600">Örnek</span>
          </div>
          {stem.k === 'izgara' ? (
            <div className="aspect-square w-60 sm:w-72">
              <S3CellView cell={stem.tablo} />
            </div>
          ) : (
            <div className="grid grid-cols-5 gap-2 rounded-2xl bg-slate-100 p-2 sm:gap-3 sm:p-3">
              {stem.kartlar.map((c, i) => (
                <div key={i} className="h-11 w-11 sm:h-14 sm:w-14">
                  <S3CellView cell={c} />
                </div>
              ))}
            </div>
          )}
        </div>
      );
    case 'metin':
      return (
        <div className="mx-auto w-fit max-w-full space-y-1 rounded-3xl bg-indigo-50 px-5 py-4 text-center text-2xl font-bold text-indigo-900 ring-2 ring-indigo-200 sm:text-3xl" data-stem="metin">
          {stem.lines.map((l, i) => (
            <p key={i} className="whitespace-pre-wrap">
              {l}
            </p>
          ))}
        </div>
      );
    case 'tablo':
      return (
        <table className="mx-auto overflow-hidden rounded-2xl text-center text-2xl font-bold text-slate-800 ring-2 ring-indigo-200" data-stem="tablo">
          <thead className="bg-indigo-100 text-base text-indigo-800">
            <tr>
              <th className="px-6 py-2">Giren sayı</th>
              <th className="px-6 py-2">Çıkan sayı</th>
            </tr>
          </thead>
          <tbody>
            {stem.rows.map(([a, b], i) => (
              <tr key={i} className="border-t-2 border-indigo-100 bg-white">
                <td className="py-1.5">{a}</td>
                <td className={b === '?' ? 'text-indigo-500' : ''}>{b}</td>
              </tr>
            ))}
          </tbody>
        </table>
      );
    case 'kod':
      return (
        <div className="space-y-3" data-stem="kod">
          <div className="mx-auto flex w-fit gap-2 rounded-3xl bg-amber-50 p-3 ring-2 ring-amber-200">
            {stem.map.map(([c, v], i) => (
              <div key={i} className="w-12 text-center sm:w-16">
                <div className="aspect-square">
                  <S3CellView cell={c} />
                </div>
                <span className="text-2xl font-bold text-amber-800">{v}</span>
              </div>
            ))}
          </div>
          <div className="flex justify-center gap-2" aria-label="Şifre">
            {stem.ask.map((c, i) => (
              <Box key={i} size="w-14 sm:w-20">
                <S3CellView cell={c} />
              </Box>
            ))}
          </div>
        </div>
      );
    case 'kat':
      return (
        <div className="flex items-center justify-center gap-3" data-stem="kat">
          <div className="w-36 sm:w-44">
            <Paper pts={stem.pts} fold={stem.mode} />
            <p className="text-center text-sm font-bold text-slate-600">Katlı kâğıttaki delikler</p>
          </div>
          <Arrow />
          <Box />
        </div>
      );
    case 'ayna':
      return (
        <div className={`flex items-center justify-center gap-2 ${stem.axis === 'yatay' ? 'flex-col' : ''}`} data-stem="ayna">
          <Box size="w-32 sm:w-44">
            <S3CellView cell={stem.cell} />
          </Box>
          <div className={`rounded-full bg-gradient-to-br from-sky-200 via-white to-sky-300 shadow ring-2 ring-sky-400 ${stem.axis === 'yatay' ? 'h-3 w-36 sm:w-48' : 'h-36 w-3 sm:h-48'}`} aria-label="Ayna" />
          <Box />
        </div>
      );
    case 'don':
      return (
        <div className="flex items-center justify-center gap-3" data-stem="don">
          <Box size="w-32 sm:w-44">
            <S3CellView cell={stem.cell} />
          </Box>
          <span className="text-5xl font-bold text-emerald-600" aria-hidden>
            ↻
          </span>
          <Box />
        </div>
      );
    case 'tek':
    case 'bosluk':
      return (
        <div className="mx-auto w-fit" data-stem={stem.k}>
          <Box size="w-36 sm:w-44">
            <S3CellView cell={stem.cell} />
          </Box>
        </div>
      );
    case 'svg':
      // geniş çizimler satırı doldurur, dik çizimler ekranı kaplamaz
      return (
        <svg
          viewBox={`0 0 ${stem.w} ${stem.h}`}
          className="mx-auto block h-auto w-full"
          style={{ maxWidth: `${Math.min(34, (stem.w / stem.h) * 18)}rem` }}
          data-stem="svg"
          aria-hidden
          dangerouslySetInnerHTML={{ __html: stem.svg }}
        />
      );
    case 'ciz':
      return (
        <svg viewBox="0 0 100 100" className="mx-auto w-44 sm:w-52" data-stem="ciz" aria-hidden>
          {DRAW[stem.id]}
        </svg>
      );
  }
}
