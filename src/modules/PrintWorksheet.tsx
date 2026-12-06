import { Printer, Shuffle } from 'lucide-react';
import { useMemo, useState, type ReactNode } from 'react';
import { useApp } from '../context/AppContext';
import { TopBar } from '../components/TopBar';
import { groupOfLetter, usesOnly } from '../data/mebCurriculum';
import { PYRAMIDS } from '../data/storiesAndListening';
import { shuffle, trUpper } from '../lib/turkish';
import { availableWords } from '../lib/wordEngine';

/**
 * TEK TIKLA A4 ÇALIŞMA KAĞIDI — seçili MEB harflerinden, kelime merdiveninden ve zorlanılan
 * kelimelerden; MEB standardı 4 çizgili kılavuz satırlı, noktalı üzerinden geçmeli ve boş dikte
 * satırlı bir sayfa üretir. @media print kuralları yalnızca kağıdı yazdırır (yazıcı veya PDF).
 */

const INSTRUCTION = 'Çalışma kağıdı. Bölümleri seç, sonra yazdır düğmesine bas. Yazıcıya ya da PDF olarak kaydedebilirsin.';

type Section = 'harf' | 'kelime' | 'merdiven' | 'zor' | 'dikte';
const SECTION_LABELS: Record<Section, string> = {
  harf: 'Harf satırları',
  kelime: 'Kelime satırları',
  merdiven: 'Kelime merdiveni',
  zor: 'Zorlandığım kelimeler',
  dikte: 'Boş dikte satırları',
};

export function PrintWorksheet() {
  const { learned, weak, settings } = useApp();
  const [sections, setSections] = useState<Record<Section, boolean>>({ harf: true, kelime: true, merdiven: true, zor: true, dikte: true });
  const [seed, setSeed] = useState(0);

  const newest = useMemo(() => {
    const g = groupOfLetter(learned[learned.length - 1] ?? 'a');
    const fresh = learned.filter((l) => g?.letters.includes(l));
    return (fresh.length ? fresh : learned).slice(-3);
  }, [learned]);

  const weakHere = useMemo(() => weak.filter((w) => usesOnly(w, learned) && !/\s/.test(w)).slice(0, 4), [weak, learned]);
  const words = useMemo(() => {
    const pool = availableWords(learned, { includeNames: false }).map((w) => w.text);
    const fresh = shuffle(pool.filter((w) => newest.some((l) => w.includes(l))));
    return [...new Set([...fresh, ...shuffle(pool)])].filter((w) => !weakHere.includes(w)).slice(0, 4);
    // seed: "Yeni kelimeler" düğmesi
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [learned, newest, weakHere, seed]);
  const pyramid = useMemo(() => [...PYRAMIDS].reverse().find((p) => p.steps.every((s) => usesOnly(s, learned))), [learned]);

  const today = new Date().toLocaleDateString('tr-TR');

  return (
    <>
      <TopBar title="Çalışma Kağıdı" emoji="🖨️" instruction={INSTRUCTION} color="#475569" />
      <div className="page space-y-4">
        <div className="no-print card flex flex-wrap items-center gap-3">
          {(Object.keys(SECTION_LABELS) as Section[]).map((k) => (
            <label key={k} className="flex items-center gap-2 rounded-full bg-slate-100 px-3 py-2 text-base font-bold text-slate-700">
              <input type="checkbox" className="h-5 w-5" checked={sections[k]} onChange={(e) => setSections({ ...sections, [k]: e.target.checked })} />
              {SECTION_LABELS[k]}
            </label>
          ))}
          <button onClick={() => setSeed((s) => s + 1)} className="btn-secondary !py-2 !text-base">
            <Shuffle size={20} /> Yeni kelimeler
          </button>
          <button onClick={() => window.print()} className="btn-primary ml-auto !bg-slate-700">
            <Printer /> Yazdır / PDF
          </button>
        </div>

        <article className="print-sheet mx-auto w-full max-w-[210mm] space-y-4 bg-white p-[10mm] text-slate-900 shadow-xl" style={{ fontFamily: 'Andika, sans-serif' }}>
          <header className="flex items-end justify-between border-b-2 border-slate-300 pb-2">
            <div>
              <h1 className="text-2xl font-bold">⭐ OkuYaz Çalışma Kağıdı</h1>
              <p className="text-sm text-slate-500">
                Öğrenilen harfler: <b className="tracking-wider text-slate-800">{learned.join(' ')}</b>
              </p>
            </div>
            <div className="text-right text-sm">
              <p>
                Adım: <span className="inline-block min-w-[45mm] border-b border-slate-400">{settings.childName || ' '}</span>
              </p>
              <p className="mt-1">
                Tarih: <span className="inline-block min-w-[45mm] border-b border-slate-400">{today}</span>
              </p>
            </div>
          </header>

          {sections.harf && (
            <Part title="1. Harfleri üzerinden geçerek yaz">
              {newest.map((l) => (
                <GuideRow key={l} model={`${trUpper(l)}${l}`} trace={Array(6).fill(`${trUpper(l)}${l}`)} />
              ))}
            </Part>
          )}

          {sections.kelime && words.length > 0 && (
            <Part title="2. Kelimeleri oku, üzerinden geçerek yaz">
              {words.map((w) => (
                <GuideRow key={w} model={w} trace={[w, w]} />
              ))}
            </Part>
          )}

          {sections.merdiven && pyramid && (
            <Part title="3. Kelime merdivenini oku, son basamağı yaz">
              <div className="flex flex-col items-center gap-1 py-1">
                {pyramid.steps.map((s, i) => (
                  <p key={i} className="font-bold" style={{ fontSize: `${13 + i * 2}pt` }}>
                    {s}
                  </p>
                ))}
              </div>
              <GuideRow model="" trace={[pyramid.steps[pyramid.steps.length - 1]]} />
              <GuideRow model="" trace={[]} />
            </Part>
          )}

          {sections.zor && weakHere.length > 0 && (
            <Part title="4. Zorlandığım kelimeler">
              {weakHere.map((w) => (
                <GuideRow key={w} model={w} trace={[w]} />
              ))}
            </Part>
          )}

          {sections.dikte && (
            <Part title="5. Dikte: büyüğün okusun, sen yaz">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="flex items-center gap-2">
                  <span className="w-5 text-sm font-bold text-slate-500">{n}.</span>
                  <div className="flex-1">
                    <GuideRow model="" trace={[]} />
                  </div>
                </div>
              ))}
            </Part>
          )}
          <footer className="pt-1 text-center text-xs text-slate-400">MEB 1. sınıf ilk okuma yazma · 4 çizgili kılavuz · OkuYaz</footer>
        </article>
      </div>
    </>
  );
}

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="print-section space-y-1">
      <h2 className="text-base font-bold text-slate-700">{title}</h2>
      {children}
    </section>
  );
}

/**
 * MEB 4 çizgili kılavuz satırı (3 aralık). 1. ve 4. çizgi düz, 2. ve 3. kesikli; küçük harf gövdesi
 * 2.–3. çizgi arasındadır, taban çizgisi 3. çizgidir. Model yazı düz, devamı noktalı (üzerinden geçmeli).
 */
function GuideRow({ model, trace }: { model: string; trace: string[] }) {
  const W = 48;
  const per = 1.05; // harf başına yaklaşık genişlik (birim)
  let x = 0.6;
  const items: { text: string; x: number; dotted: boolean }[] = [];
  if (model) {
    items.push({ text: model, x, dotted: false });
    x += model.length * per + 1.6;
  }
  for (const t of trace) {
    if (x + t.length * per > W - 0.5) break;
    items.push({ text: t, x, dotted: true });
    x += t.length * per + 1.6;
  }
  return (
    <svg viewBox={`0 -0.2 ${W} 3.4`} className="block w-full" aria-hidden>
      <rect x={0} y={1} width={W} height={1} fill="#fef9c3" opacity={0.6} />
      <line x1={0} x2={W} y1={0} y2={0} stroke="#94a3b8" strokeWidth={0.03} />
      <line x1={0} x2={W} y1={1} y2={1} stroke="#60a5fa" strokeWidth={0.025} strokeDasharray="0.15 0.12" />
      <line x1={0} x2={W} y1={2} y2={2} stroke="#ef4444" strokeWidth={0.035} />
      <line x1={0} x2={W} y1={3} y2={3} stroke="#94a3b8" strokeWidth={0.03} />
      {items.map((it, i) => (
        <text
          key={i}
          x={it.x}
          y={2}
          fontSize={1.95}
          fontFamily="Andika, sans-serif"
          fill={it.dotted ? 'none' : '#1e293b'}
          stroke={it.dotted ? '#64748b' : 'none'}
          strokeWidth={it.dotted ? 0.07 : 0}
          strokeDasharray={it.dotted ? '0.02 0.16' : undefined}
          strokeLinecap="round"
        >
          {it.text}
        </text>
      ))}
    </svg>
  );
}
