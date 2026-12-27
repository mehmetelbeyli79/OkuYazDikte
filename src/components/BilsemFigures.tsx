import type { ReactNode } from 'react';
import { COLORS, type Cell, type Fig, type Shape, type Stem } from '../lib/bilsem';

/** Koyu tonlar (kontur) */
const DARK = ['#b91c1c', '#1d4ed8', '#15803d', '#a16207', '#7e22ce', '#c2410c'];
const MARK = '#1e293b';

/** Birim şekiller: merkez (0,0), yarıçap 1 */
function shapePath(s: Shape): ReactNode {
  switch (s) {
    case 'daire':
      return <circle r="1" />;
    case 'kare':
      return <rect x="-0.86" y="-0.86" width="1.72" height="1.72" rx="0.12" />;
    case 'ucgen':
      return <polygon points="0,-1 0.95,0.75 -0.95,0.75" strokeLinejoin="round" />;
    case 'yildiz':
      return (
        <polygon
          points={Array.from({ length: 10 }, (_, i) => {
            const a = (Math.PI / 5) * i - Math.PI / 2;
            const rad = i % 2 ? 0.45 : 1;
            return `${(Math.cos(a) * rad).toFixed(3)},${(Math.sin(a) * rad + 0.06).toFixed(3)}`;
          }).join(' ')}
          strokeLinejoin="round"
        />
      );
    case 'kalp':
      return <path d="M0 0.9 C-1.2 0 -1 -0.9 -0.5 -0.9 C-0.2 -0.9 0 -0.65 0 -0.45 C0 -0.65 0.2 -0.9 0.5 -0.9 C1 -0.9 1.2 0 0 0.9 Z" strokeLinejoin="round" />;
    case 'altigen':
      return <polygon points={Array.from({ length: 6 }, (_, i) => `${Math.cos((Math.PI / 3) * i).toFixed(3)},${Math.sin((Math.PI / 3) * i).toFixed(3)}`).join(' ')} strokeLinejoin="round" />;
    case 'arti':
      return <polygon points="-0.32,-0.95 0.32,-0.95 0.32,-0.32 0.95,-0.32 0.95,0.32 0.32,0.32 0.32,0.95 -0.32,0.95 -0.32,0.32 -0.95,0.32 -0.95,-0.32 -0.32,-0.32" strokeLinejoin="round" />;
    case 'baklava':
      return <polygon points="0,-1 0.72,0 0,1 -0.72,0" strokeLinejoin="round" />;
    case 'ok':
      return <polygon points="0,-1 0.75,-0.15 0.28,-0.15 0.28,0.95 -0.28,0.95 -0.28,-0.15 -0.75,-0.15" strokeLinejoin="round" />;
  }
}

const SIZE = { 1: 0.5, 2: 0.72, 3: 0.95 } as Record<number, number>;

/** Tek bir şekil (gerekirse n tanesi ızgarada) — 100×100 alan içine */
function FigSvg({ fig }: { fig: Fig }) {
  const n = fig.n ?? 1;
  const cols = Math.ceil(Math.sqrt(n));
  const rows = Math.ceil(n / cols);
  const cellW = 100 / cols;
  const cellH = 100 / rows;
  const base = Math.min(cellW, cellH) / 2 - (n > 1 ? 4 : 6);
  const rad = base * (SIZE[fig.z ?? 2] ?? 0.72);
  const color = COLORS[fig.c];
  const dark = DARK[fig.c];
  const fill = fig.f === 'bos' ? '#ffffff' : fig.f === 'cizgili' ? `url(#bz-hatch-${fig.c})` : color;
  const items = Array.from({ length: n }, (_, i) => {
    const row = Math.floor(i / cols);
    const inRow = row === rows - 1 ? n - row * cols : cols;
    const offset = ((cols - inRow) * cellW) / 2;
    return { x: offset + (i % cols) * cellW + cellW / 2, y: (100 - rows * cellH) / 2 + row * cellH + cellH / 2 };
  });
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden>
      {fig.f === 'cizgili' && (
        <defs>
          <pattern id={`bz-hatch-${fig.c}`} width="0.5" height="0.5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="0.5" height="0.5" fill="#fff" />
            <rect width="0.25" height="0.5" fill={color} />
          </pattern>
        </defs>
      )}
      {items.map((p, i) => (
        <g
          key={i}
          transform={`translate(${p.x} ${p.y}) scale(${rad}) rotate(${fig.r ?? 0})`}
          fill={fill}
          stroke={fig.f === 'bos' ? color : dark}
          strokeWidth={(fig.f === 'bos' ? 4 : 2) / rad}
        >
          {shapePath(fig.s)}
        </g>
      ))}
    </svg>
  );
}

/** Kare ızgara (ayna, döndürme, eksik parça) */
function GridSvg({ w, h, cells, hole, fold }: { w: number; h: number; cells: number[]; hole?: { x: number; y: number; s: number }; fold?: 'dikey' | 'yatay' | 'iki' }) {
  const u = 100 / Math.max(w, h);
  const ox = (100 - w * u) / 2;
  const oy = (100 - h * u) / 2;
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden>
      {cells.map((v, i) => {
        const x = ox + (i % w) * u;
        const y = oy + Math.floor(i / w) * u;
        if (v === -2) return null;
        if (v === -3)
          return <rect key={i} x={x + 0.8} y={y + 0.8} width={u - 1.6} height={u - 1.6} rx={u * 0.1} fill="none" stroke="#cbd5e1" strokeWidth="1.2" strokeDasharray="3 2" />;
        if (v === 7 || v === 8)
          return (
            <g key={i}>
              <rect x={x} y={y} width={u} height={u} fill="#fffbeb" stroke="#fde68a" strokeWidth="0.8" />
              {v === 7 && <circle cx={x + u / 2} cy={y + u / 2} r={u * 0.28} fill="#334155" stroke="#0f172a" strokeWidth="1" />}
            </g>
          );
        return (
          <rect
            key={i}
            x={x + 0.8}
            y={y + 0.8}
            width={u - 1.6}
            height={u - 1.6}
            rx={u * 0.12}
            fill={v === -1 ? '#f1f5f9' : v === 6 ? MARK : COLORS[v]}
            stroke={v === -1 ? '#e2e8f0' : v === 6 ? MARK : DARK[v]}
            strokeWidth="1"
          />
        );
      })}
      {fold && fold !== 'yatay' && <line x1="50" y1={oy - 2} x2="50" y2={100 - oy + 2} stroke="#e11d48" strokeWidth="1.6" strokeDasharray="4 3" />}
      {fold && fold !== 'dikey' && <line x1={ox - 2} y1="50" x2={100 - ox + 2} y2="50" stroke="#e11d48" strokeWidth="1.6" strokeDasharray="4 3" />}
      {hole && (
        <g>
          <rect
            x={ox + hole.x * u + 0.8}
            y={oy + hole.y * u + 0.8}
            width={hole.s * u - 1.6}
            height={hole.s * u - 1.6}
            rx={u * 0.15}
            fill="#fff"
            stroke="#6366f1"
            strokeWidth="2.2"
            strokeDasharray="4 3"
          />
          <text x={ox + (hole.x + hole.s / 2) * u} y={oy + (hole.y + hole.s / 2) * u + u * 0.35} textAnchor="middle" fontSize={u * 1.05} fontWeight="bold" fill="#6366f1">
            ?
          </text>
        </g>
      )}
    </svg>
  );
}

/** İzometrik küp yapısı: arka satırlar önce, aşağıdan yukarı çizilir */
function CubesSvg({ h }: { h: number[][] }) {
  const rows = h.length;
  const cols = h[0].length;
  const maxH = Math.max(...h.flat(), 1);
  const a = 16; // küp kenarı (yatay yarım genişlik)
  const proj = (x: number, y: number, z: number) => ({ X: (x - y) * a, Y: (x + y) * a * 0.5 - z * a });
  const cubes: { x: number; y: number; z: number }[] = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) for (let z = 0; z < h[r][c]; z++) cubes.push({ x: c, y: r, z });
  cubes.sort((p, q) => p.x + p.y - (q.x + q.y) || p.z - q.z);
  const pts = (arr: { X: number; Y: number }[]) => arr.map((p) => `${p.X.toFixed(1)},${p.Y.toFixed(1)}`).join(' ');
  const minX = -rows * a - 4;
  const maxX = cols * a + 4;
  const minY = -maxH * a - 4;
  const maxY = (rows + cols) * a * 0.5 + 4;
  return (
    <svg viewBox={`${minX} ${minY} ${maxX - minX} ${maxY - minY}`} className="h-full w-full" aria-hidden>
      {cubes.map(({ x, y, z }, i) => {
        const t = [proj(x, y, z + 1), proj(x + 1, y, z + 1), proj(x + 1, y + 1, z + 1), proj(x, y + 1, z + 1)];
        const left = [proj(x, y + 1, z + 1), proj(x + 1, y + 1, z + 1), proj(x + 1, y + 1, z), proj(x, y + 1, z)];
        const right = [proj(x + 1, y, z + 1), proj(x + 1, y + 1, z + 1), proj(x + 1, y + 1, z), proj(x + 1, y, z)];
        return (
          <g key={i} stroke="#1e3a8a" strokeWidth="1.2" strokeLinejoin="round">
            <polygon points={pts(t)} fill="#bfdbfe" />
            <polygon points={pts(left)} fill="#60a5fa" />
            <polygon points={pts(right)} fill="#2563eb" />
          </g>
        );
      })}
    </svg>
  );
}

export function CellView({ cell, hole, fold }: { cell: Cell; hole?: { x: number; y: number; s: number }; fold?: 'dikey' | 'yatay' | 'iki' }) {
  if (cell.t === 'fig') return <FigSvg fig={cell.fig} />;
  if (cell.t === 'grid') return <GridSvg w={cell.w} h={cell.h} cells={cell.cells} hole={hole} fold={fold} />;
  if (cell.t === 'emoji')
    return (
      <span className="grid h-full w-full place-items-center text-[clamp(2rem,9vw,3.6rem)] leading-none" aria-hidden>
        {cell.e}
      </span>
    );
  return <span className="grid h-full w-full place-items-center text-[clamp(2rem,9vw,3.4rem)] font-bold text-indigo-700">{cell.n}</span>;
}

function Box({ children, q = false, size = 'md' }: { children?: ReactNode; q?: boolean; size?: 'sm' | 'md' | 'lg' }) {
  const s = size === 'sm' ? 'w-[4.2rem] sm:w-20' : size === 'lg' ? 'w-40 sm:w-52' : 'w-20 sm:w-24';
  return (
    <div
      className={`${s} grid aspect-square shrink-0 place-items-center rounded-2xl p-1.5 ${
        q ? 'border-[3px] border-dashed border-indigo-400 bg-indigo-50 text-4xl font-bold text-indigo-500' : 'bg-white shadow ring-1 ring-slate-200'
      }`}
    >
      {q ? '?' : children}
    </div>
  );
}

/** Sorunun gövdesi (seçenekler hariç) */
export function StemView({ stem, hideMemory = false }: { stem: Stem; hideMemory?: boolean }) {
  switch (stem.k) {
    case 'none':
      return null;
    case 'seq':
      return (
        <div className="flex flex-wrap items-center justify-center gap-2" data-stem="seq">
          {stem.cells.map((c, i) => (
            <Box key={i} q={!c} size={stem.cells.length > 6 ? 'sm' : 'md'}>
              {c && <CellView cell={c} />}
            </Box>
          ))}
        </div>
      );
    case 'matrix':
      return (
        <div className="mx-auto grid w-fit gap-2 rounded-3xl bg-indigo-100/70 p-3 ring-2 ring-indigo-200" style={{ gridTemplateColumns: `repeat(${stem.n}, minmax(0, 1fr))` }} data-stem="matrix">
          {stem.cells.map((c, i) => (
            <Box key={i} q={!c}>
              {c && <CellView cell={c} />}
            </Box>
          ))}
        </div>
      );
    case 'analogy':
      return (
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3" data-stem="analogy">
          <div className="flex items-center gap-1 rounded-3xl bg-cyan-50 p-2 ring-2 ring-cyan-200">
            <Box>
              <CellView cell={stem.a} />
            </Box>
            <span className="text-2xl font-bold text-cyan-600">➜</span>
            <Box>
              <CellView cell={stem.b} />
            </Box>
          </div>
          <div className="flex items-center gap-1 rounded-3xl bg-indigo-50 p-2 ring-2 ring-indigo-200">
            <Box>
              <CellView cell={stem.c} />
            </Box>
            <span className="text-2xl font-bold text-indigo-600">➜</span>
            <Box q />
          </div>
        </div>
      );
    case 'scatter':
      return (
        <div className="relative mx-auto aspect-[5/4] w-full max-w-md rounded-3xl bg-white shadow-inner ring-2 ring-orange-200" data-stem="scatter">
          {stem.items.map((it, i) => (
            <div key={i} className="absolute aspect-square w-[17%] -translate-x-1/2 -translate-y-1/2" style={{ left: `${it.x * 100}%`, top: `${it.y * 100}%` }}>
              <FigSvg fig={{ ...it.fig, z: 2, n: 1 }} />
            </div>
          ))}
        </div>
      );
    case 'cubes':
      return (
        <div className="mx-auto aspect-[4/3] w-full max-w-xs rounded-3xl bg-gradient-to-b from-sky-50 to-white p-3 shadow-inner ring-2 ring-blue-200" data-stem="cubes">
          <CubesSvg h={stem.h} />
        </div>
      );
    case 'mirror':
      return (
        <div className={`flex items-center justify-center gap-2 ${stem.axis === 'yatay' ? 'flex-col' : ''}`} data-stem="mirror">
          <Box size="lg">
            <CellView cell={stem.grid} />
          </Box>
          <div
            className={`rounded-full bg-gradient-to-br from-sky-200 via-white to-sky-300 shadow ring-2 ring-sky-400 ${stem.axis === 'yatay' ? 'h-3 w-44 sm:w-56' : 'h-44 w-3 sm:h-56'}`}
            aria-label="Ayna"
          />
          <Box size="md" q />
        </div>
      );
    case 'rotate':
      return (
        <div className="flex items-center justify-center gap-3" data-stem="rotate">
          <Box size="lg">
            <CellView cell={stem.grid} />
          </Box>
          <span className="text-5xl" aria-hidden>
            🔄
          </span>
          <Box size="md" q />
        </div>
      );
    case 'hole':
      return (
        <div className="mx-auto w-56 sm:w-72" data-stem="hole">
          <div className="aspect-square rounded-3xl bg-white p-2 shadow ring-2 ring-amber-200">
            <CellView cell={stem.grid} hole={{ x: stem.hx, y: stem.hy, s: stem.hs }} />
          </div>
        </div>
      );
    case 'fold':
      return (
        <div className="flex flex-wrap items-center justify-center gap-2" data-stem="fold">
          <div className="text-center">
            <Box size="lg">
              <CellView cell={stem.before} fold={stem.mode} />
            </Box>
            <span className="text-sm font-bold text-rose-600">
              {stem.mode === 'dikey' ? '1. Soldan sağa katla ➜' : stem.mode === 'yatay' ? '1. Yukarıdan aşağı katla ⬇' : '1. Sağa, sonra aşağı katla'}
            </span>
          </div>
          <span className="text-3xl text-slate-400">➜</span>
          <div className="text-center">
            <Box size="lg">
              <CellView cell={stem.after} />
            </Box>
            <span className="text-sm font-bold text-slate-600">2. Delik aç</span>
          </div>
          <span className="text-3xl text-slate-400">➜</span>
          <div className="text-center">
            <Box size="md" q />
            <span className="text-sm font-bold text-indigo-600">3. Aç</span>
          </div>
        </div>
      );
    case 'big':
      return (
        <div className="mx-auto w-52 sm:w-64" data-stem="big">
          <div className="aspect-square rounded-3xl bg-white p-2 shadow ring-2 ring-lime-300">
            <CellView cell={stem.grid} />
          </div>
        </div>
      );
    case 'lines':
      return <LinesSvg stem={stem} />;
    case 'memory':
      return (
        <div className="flex flex-wrap items-center justify-center gap-3" data-stem="memory">
          {stem.cells.map((c, i) => (
            <Box key={i} q={hideMemory}>
              {!hideMemory && <CellView cell={c} />}
            </Box>
          ))}
        </div>
      );
    case 'scales':
      return (
        <div className="flex flex-wrap items-end justify-center gap-3" data-stem="scales">
          {stem.pans.map((p, i) => (
            <ScaleSvg key={i} pan={p} />
          ))}
        </div>
      );
    case 'sums':
      return (
        <div className="mx-auto flex w-fit flex-col gap-2 rounded-3xl bg-rose-50 p-3 ring-2 ring-rose-200" data-stem="sums">
          {stem.rows.map((row, i) => (
            <div key={i} className="flex items-center justify-end gap-1 text-[clamp(1.6rem,7vw,2.4rem)] leading-none sm:gap-2">
              {row.items.map((e, k) => (
                <span key={k} className="flex items-center gap-1 sm:gap-2">
                  {k > 0 && <span className="font-bold text-rose-400">+</span>}
                  <span>{e}</span>
                </span>
              ))}
              <span className="px-1 font-bold text-rose-400">=</span>
              {row.total === null ? (
                <span className="grid h-12 w-12 place-items-center rounded-xl border-[3px] border-dashed border-indigo-400 bg-indigo-50 text-2xl font-bold text-indigo-500">?</span>
              ) : (
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-white text-2xl font-bold text-rose-700 shadow ring-1 ring-rose-200">{row.total}</span>
              )}
            </div>
          ))}
        </div>
      );
    case 'machine':
      return (
        <div className="flex flex-col items-center gap-2" data-stem="machine">
          <div className="flex flex-wrap justify-center gap-2">
            {stem.examples.map((ex, m) => (
              <div
                key={m}
                className="flex flex-col gap-1 rounded-3xl p-2 ring-2"
                style={{ background: MACHINE_BG[m], borderColor: MACHINE_FG[m], ['--tw-ring-color' as string]: MACHINE_FG[m] }}
              >
                {ex.map(([a, b], k) => (
                  <div key={k} className="flex items-center gap-1">
                    <Box size="sm">
                      <CellView cell={a} />
                    </Box>
                    <Gear m={m} />
                    <Box size="sm">
                      <CellView cell={b} />
                    </Box>
                  </div>
                ))}
              </div>
            ))}
          </div>
          <div className="flex items-center gap-1 rounded-3xl bg-indigo-50 p-2 ring-2 ring-indigo-200">
            <Box size="sm">
              <CellView cell={stem.input} />
            </Box>
            {stem.examples.map((_, m) => (
              <Gear key={m} m={m} />
            ))}
            <Box q size="sm" />
          </div>
        </div>
      );
  }
}

const MACHINE_FG = ['#475569', '#c2410c'];
const MACHINE_BG = ['#f1f5f9', '#fff7ed'];
/** Makine simgesi: ok + numaralı dişli */
function Gear({ m }: { m: number }) {
  return (
    <span className="flex shrink-0 items-center text-lg font-bold" style={{ color: MACHINE_FG[m] }} aria-hidden>
      ➜
      <span className="relative grid h-9 w-9 place-items-center rounded-xl text-white shadow" style={{ background: MACHINE_FG[m] }}>
        ⚙️
        <span className="absolute -right-1 -top-1 grid h-4 w-4 place-items-center rounded-full bg-white text-[10px] leading-none" style={{ color: MACHINE_FG[m] }}>
          {m + 1}
        </span>
      </span>
      ➜
    </span>
  );
}

/** Eşit kollu terazi; tilt -1 sol kefe ağır, 1 sağ kefe ağır */
function ScaleSvg({ pan }: { pan: { l: string[]; r: string[]; tilt: -1 | 0 | 1 } }) {
  const ang = (pan.tilt * 9 * Math.PI) / 180;
  const cx = 110;
  const cy = 34;
  const arm = 78;
  const ends = [-1, 1].map((d) => ({ x: cx + d * arm * Math.cos(ang), y: cy + d * arm * Math.sin(ang) }));
  const items = [pan.l, pan.r];
  return (
    <svg viewBox="0 0 220 150" className="w-[min(78vw,15rem)]" role="img" aria-label="terazi" data-tilt={pan.tilt}>
      <path d="M110 34 L96 138 H124 Z" fill="#a16207" />
      <rect x="78" y="136" width="64" height="9" rx="4" fill="#78350f" />
      <line x1={ends[0].x} y1={ends[0].y} x2={ends[1].x} y2={ends[1].y} stroke="#78350f" strokeWidth="6" strokeLinecap="round" />
      <circle cx={cx} cy={cy} r="6" fill="#fbbf24" stroke="#78350f" strokeWidth="2" />
      {ends.map((e, k) => {
        const py = e.y + 44;
        const list = items[k];
        const fs = list.length > 2 ? 19 : 26;
        return (
          <g key={k}>
            <line x1={e.x} y1={e.y} x2={e.x - 26} y2={py} stroke="#92400e" strokeWidth="1.5" />
            <line x1={e.x} y1={e.y} x2={e.x + 26} y2={py} stroke="#92400e" strokeWidth="1.5" />
            <path d={`M${e.x - 32} ${py} Q${e.x} ${py + 16} ${e.x + 32} ${py} Z`} fill="#fcd34d" stroke="#92400e" strokeWidth="2" />
            <text x={e.x} y={py - 4} textAnchor="middle" fontSize={fs}>
              {list.join('')}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

const LINE_COLORS = ['#ef4444', '#3b82f6', '#22c55e', '#a855f7', '#f97316'];
/** Yol Takibi: soldaki noktalardan sağdaki resimlere uzanan, kesişen çizgiler */
function LinesSvg({ stem }: { stem: Extract<Stem, { k: 'lines' }> }) {
  const W = 320;
  const gap = 56;
  const H = stem.n * gap;
  const x0 = 34;
  const x1 = W - 44;
  const yOf = (slot: number) => gap / 2 + slot * gap;
  const d = (ys: number[]) => {
    const step = (x1 - x0) / (ys.length - 1);
    let out = `M ${x0} ${yOf(ys[0])}`;
    for (let i = 1; i < ys.length; i++) {
      const xa = x0 + step * (i - 1);
      const xb = x0 + step * i;
      out += ` C ${xa + step / 2} ${yOf(ys[i - 1])} ${xb - step / 2} ${yOf(ys[i])} ${xb} ${yOf(ys[i])}`;
    }
    return out;
  };
  return (
    <div className="mx-auto w-full max-w-lg rounded-3xl bg-white p-2 shadow-inner ring-2 ring-sky-200" data-stem="lines">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" aria-hidden>
        {stem.paths.map((ys, i) => (
          <path key={i} d={d(ys)} fill="none" stroke={stem.colored ? LINE_COLORS[i % LINE_COLORS.length] : '#64748b'} strokeWidth="5" strokeLinecap="round" opacity="0.9" />
        ))}
        {stem.paths.map((_, i) =>
          i === stem.ask ? (
            <text key={i} x={x0 - 18} y={yOf(i) + 9} fontSize="26">
              ⭐
            </text>
          ) : (
            <circle key={i} cx={x0 - 6} cy={yOf(i)} r="9" fill={stem.colored ? LINE_COLORS[i % LINE_COLORS.length] : '#94a3b8'} />
          ),
        )}
        {stem.ends.map((e, i) => (
          <text key={i} x={x1 + 6} y={yOf(i) + 11} fontSize="30">
            {e}
          </text>
        ))}
      </svg>
    </div>
  );
}
