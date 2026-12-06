import { Check, Eraser, Eye, PlayCircle } from 'lucide-react';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { useApp } from '../context/AppContext';
import { LETTER_SHAPES } from '../data/letterStrokes';
import { NotebookLines } from '../components/NotebookLines';
import { celebrate } from '../lib/celebrate';
import { speak } from '../lib/speech';
import { evaluateTrace, traceMessage, type GuideStroke, type Pt } from '../lib/traceEval';

interface Props {
  letter: string;
  onNext?: () => void;
}

const PAD_X = 0.45;
const PAD_Y = 0.3;

/**
 * Parmak/fare ile harf yazma alanı.
 * - 4 çizgili defter üzerinde soluk kılavuz harf, numaralı başlangıç noktaları ve yön okları
 * - "Nasıl yazılır?" animasyonu vuruş sırasını gösterir
 * - Değerlendirme: lib/traceEval.ts (karalama, isabet, her vuruşun bütünlüğü ve yazılış yönü)
 */
export function LetterTracing({ letter, onNext }: Props) {
  const { award } = useApp();
  const shape = LETTER_SHAPES[letter];
  const svgRef = useRef<SVGSVGElement>(null);
  const guideRefs = useRef<(SVGPathElement | null)[]>([]);
  const [strokes, setStrokes] = useState<Pt[][]>([]);
  const drawing = useRef<number | null>(null);
  const [demoStep, setDemoStep] = useState<number>(-1);
  const [showGuide, setShowGuide] = useState(true);
  const [result, setResult] = useState<{ stars: number; msg: string; stroke?: number } | null>(null);
  const [starts, setStarts] = useState<{ p: Pt; end: Pt; dir: Pt }[]>([]);

  const viewW = shape.width + PAD_X * 2;
  const viewBox = `${-PAD_X} ${-PAD_Y} ${viewW} ${3 + PAD_Y * 2}`;

  // Kılavuz yolların başlangıç noktaları ve bitişteki yönleri (numara ve ok için)
  useEffect(() => {
    setStrokes([]);
    setResult(null);
    setDemoStep(-1);
    const id = requestAnimationFrame(() => {
      const info = guideRefs.current.slice(0, shape.strokes.length).map((el) => {
        if (!el) return { p: [0, 0] as Pt, end: [0, 0] as Pt, dir: [1, 0] as Pt };
        const len = el.getTotalLength();
        const a = el.getPointAtLength(0);
        const b = el.getPointAtLength(len);
        const c = el.getPointAtLength(Math.max(0, len - 0.08));
        const dl = Math.hypot(b.x - c.x, b.y - c.y) || 1;
        return { p: [a.x, a.y] as Pt, end: [b.x, b.y] as Pt, dir: [(b.x - c.x) / dl, (b.y - c.y) / dl] as Pt };
      });
      setStarts(info);
    });
    return () => cancelAnimationFrame(id);
  }, [letter, shape.strokes.length]);

  const toSvg = (e: PointerEvent): Pt | null => {
    const svg = svgRef.current;
    const ctm = svg?.getScreenCTM();
    if (!svg || !ctm) return null;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse());
    return [p.x, p.y];
  };

  const onDown = (e: PointerEvent<SVGSVGElement>) => {
    const p = toSvg(e);
    if (!p) return;
    (e.target as Element).setPointerCapture?.(e.pointerId);
    drawing.current = e.pointerId;
    setResult(null);
    setStrokes((s) => [...s, [p]]);
  };

  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    if (drawing.current !== e.pointerId) return;
    const p = toSvg(e);
    if (!p) return;
    setStrokes((s) => {
      const copy = s.slice();
      const cur = copy[copy.length - 1].slice();
      const last = cur[cur.length - 1];
      const d = Math.hypot(p[0] - last[0], p[1] - last[1]);
      if (d < 0.015) return s;
      // hızlı hareketlerde aradaki noktaları doldur (değerlendirme için)
      const steps = Math.ceil(d / 0.04);
      for (let i = 1; i <= steps; i++) cur.push([last[0] + ((p[0] - last[0]) * i) / steps, last[1] + ((p[1] - last[1]) * i) / steps]);
      copy[copy.length - 1] = cur;
      return copy;
    });
  };

  const onUp = (e: PointerEvent<SVGSVGElement>) => {
    if (drawing.current === e.pointerId) drawing.current = null;
  };

  const demo = async (announce = true) => {
    setStrokes([]);
    if (announce) {
      setResult(null);
      void speak(`${letter} harfini böyle yazarız. Numaraları ve okları takip et.`);
    }
    for (let i = 0; i < shape.strokes.length; i++) {
      setDemoStep(i);
      await new Promise((r) => setTimeout(r, 1300));
    }
    setDemoStep(shape.strokes.length);
    setTimeout(() => setDemoStep(-1), 900);
  };

  const check = () => {
    // kılavuz vuruşlarını örnekle (SVG yolu → nokta listesi)
    const guides: GuideStroke[] = guideRefs.current.slice(0, shape.strokes.length).map((el) => {
      if (!el) return { samples: [[0, 0]], length: 0, closed: false };
      const len = el.getTotalLength();
      const n = Math.max(1, Math.ceil(len / 0.04));
      const samples: Pt[] = [];
      for (let i = 0; i <= n; i++) {
        const q = el.getPointAtLength((len * i) / n);
        samples.push([q.x, q.y]);
      }
      const closed = Math.hypot(samples[0][0] - samples[n][0], samples[0][1] - samples[n][1]) < 0.05;
      return { samples: closed ? samples.slice(0, -1) : samples, length: len, closed };
    });
    const verdict = evaluateTrace(guides, strokes);
    const msg = traceMessage(verdict, letter);
    setResult({ stars: verdict.stars, msg, stroke: verdict.reason === 'ok' ? undefined : verdict.stroke });

    if (verdict.stars > 0) {
      award(verdict.stars, 'tracing');
      celebrate(msg);
    } else {
      void speak(msg);
      // ters yön ya da eksik parçada doğru yazılışı kendiliğinden göster
      if (verdict.reason === 'direction' || verdict.reason === 'missing') setTimeout(() => void demo(false), 2600);
    }
  };

  const clear = () => {
    setStrokes([]);
    setResult(null);
  };

  return (
    <div className="card space-y-3">
      <div className="relative mx-auto w-full max-w-xl overflow-hidden rounded-2xl bg-white ring-2 ring-slate-200">
        <svg
          ref={svgRef}
          viewBox={viewBox}
          className="block h-[min(58vh,520px)] w-full touch-none select-none"
          preserveAspectRatio="xMidYMid meet"
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          role="img"
          aria-label={`${letter} harfi yazma alanı`}
        >
          <defs>
            <marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
              <path d="M0 0 L10 5 L0 10 z" fill="#f97316" />
            </marker>
          </defs>
          <NotebookLines x={-PAD_X - 5} width={viewW + 10} />

          {/* Kılavuz harf (değerlendirme için her zaman DOM'da; görünürlüğü ayrıca) */}
          {shape.strokes.map((d, i) => (
            <path
              key={`g${i}`}
              ref={(el) => {
                guideRefs.current[i] = el;
              }}
              d={d}
              fill="none"
              stroke="#cbd5e1"
              strokeWidth={0.17}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={showGuide ? 1 : 0}
            />
          ))}
          {showGuide &&
            shape.strokes.map((d, i) => (
              <path key={`c${i}`} d={d} fill="none" stroke="#94a3b8" strokeWidth={0.018} strokeDasharray="0.05 0.05" />
            ))}

          {/* Yön okları ve numaralı başlangıç noktaları */}
          {showGuide &&
            starts.map((s, i) => (
              <g key={`s${i}`}>
                <line
                  x1={s.end[0] - s.dir[0] * 0.02}
                  y1={s.end[1] - s.dir[1] * 0.02}
                  x2={s.end[0] + s.dir[0] * 0.2}
                  y2={s.end[1] + s.dir[1] * 0.2}
                  stroke="#f97316"
                  strokeWidth={0.04}
                  markerEnd="url(#arrow)"
                  opacity={0.9}
                />
                {(() => {
                  // Başlangıç noktaları üst üste biniyorsa (ör. "a"), numara balonunu yana kaydır
                  const clash = starts.slice(0, i).some((o) => Math.hypot(o.p[0] - s.p[0], o.p[1] - s.p[1]) < 0.3);
                  const lx = s.p[0] + (clash ? 0.26 : 0);
                  const ly = s.p[1] - (clash ? 0.18 : 0);
                  return (
                    <>
                      {clash && <circle cx={s.p[0]} cy={s.p[1]} r={0.05} fill="#22c55e" />}
                      <circle cx={lx} cy={ly} r={result?.stroke === i ? 0.15 : 0.11} fill={result?.stroke === i ? "#f97316" : "#22c55e"} stroke="white" strokeWidth={0.02} />
                      <text x={lx} y={ly + 0.05} fontSize={0.15} textAnchor="middle" fill="white" fontWeight="bold">
                        {i + 1}
                      </text>
                    </>
                  );
                })()}
              </g>
            ))}

          {/* Gösterim animasyonu */}
          {demoStep >= 0 &&
            shape.strokes.slice(0, demoStep + 1).map((d, i) => (
              <path
                key={`d${i}-${demoStep}`}
                d={d}
                pathLength={1}
                fill="none"
                stroke="#8b5cf6"
                strokeWidth={0.11}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="1 1"
                style={i === demoStep ? { animation: 'draw-stroke 1.1s ease-in-out forwards' } : { strokeDashoffset: 0 }}
                strokeDashoffset={i === demoStep ? 1 : 0}
              />
            ))}

          {/* Çocuğun çizgileri */}
          {strokes.map((s, i) => (
            <polyline
              key={`u${i}`}
              points={s.map((p) => p.join(',')).join(' ')}
              fill="none"
              stroke={result ? (result.stars > 0 ? '#16a34a' : '#e11d48') : '#2563eb'}
              strokeWidth={0.09}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
        </svg>
        <style>{`@keyframes draw-stroke { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }`}</style>
      </div>

      {result && (
        <div className={`flex items-center justify-center gap-2 rounded-2xl p-3 text-xl font-bold ${result.stars ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700'}`}>
          {result.stars > 0 && <span className="text-3xl">{'⭐'.repeat(result.stars)}</span>}
          <span>{result.msg}</span>
        </div>
      )}

      <div className="flex flex-wrap justify-center gap-3">
        <button onClick={() => demo()} className="btn-secondary" disabled={demoStep >= 0}>
          <PlayCircle /> Nasıl yazılır?
        </button>
        <button onClick={() => setShowGuide((v) => !v)} className="btn-secondary" aria-pressed={!showGuide}>
          <Eye /> {showGuide ? 'Kılavuzu gizle' : 'Kılavuzu göster'}
        </button>
        <button onClick={clear} className="btn-secondary">
          <Eraser /> Sil
        </button>
        <button onClick={check} className="btn-primary" disabled={!strokes.length}>
          <Check /> Bitti
        </button>
        {result && result.stars > 0 && onNext && (
          <button onClick={onNext} className="btn-primary !bg-green-600 !shadow-[0_5px_0_#15803d]">
            Sonraki harf →
          </button>
        )}
      </div>
    </div>
  );
}
