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
function GridSvg({ w, h, cells, hole }: { w: number; h: number; cells: number[]; hole?: { x: number; y: number; s: number } }) {
  const u = 100 / Math.max(w, h);
  const ox = (100 - w * u) / 2;
  const oy = (100 - h * u) / 2;
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden>
      {cells.map((v, i) => {
        const x = ox + (i % w) * u;
        const y = oy + Math.floor(i / w) * u;
        if (v === -2) return null;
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

export function CellView({ cell, hole }: { cell: Cell; hole?: { x: number; y: number; s: number } }) {
  if (cell.t === 'fig') return <FigSvg fig={cell.fig} />;
  if (cell.t === 'grid') return <GridSvg w={cell.w} h={cell.h} cells={cell.cells} hole={hole} />;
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
  }
}
