import type { AlignOp, DictationResult } from '../lib/handwriting';

const MISTAKE_LABEL: Record<string, string> = {
  eksik_kelime: 'Eksik kelime',
  eksik_harf: 'Eksik harf',
  fazla_harf: 'Fazladan harf',
  ters_harf: 'Ters harf',
  yanlis_harf: 'Değişen harf',
  belirsiz_harf: 'Okunamadı',
  bosluk: 'Boşluk',
  buyuk_harf: 'Büyük harf',
  noktalama: 'Nokta',
};

function cellColor(op: AlignOp) {
  if (op.reversed) return 'bg-amber-200 text-amber-900';
  if (op.kind === 'ok') return 'text-green-700';
  if (op.uncertain) return 'bg-sky-100 text-sky-800 outline-2 outline-dashed outline-sky-400';
  return 'bg-amber-200 text-amber-900';
}

/**
 * Hedef ve yazılan metni sütun sütun hizalı gösterir:
 *  üst satır = yazılması gereken, alt satır = çocuğun yazdığı.
 * Eksik harf alt satırda "_", fazla harf üst satırda boşluk olarak görünür.
 */
export function AlignmentView({ ops }: { ops: AlignOp[] }) {
  return (
    <div className="overflow-x-auto overflow-y-hidden pb-1">
      <div className="mx-auto flex w-fit items-stretch gap-0.5" role="table" aria-label="Harf karşılaştırması">
        <div className="mr-2 flex flex-col justify-around text-right text-xs font-bold text-slate-400">
          <span>Doğrusu</span>
          <span>Senin</span>
        </div>
        {ops.map((op, i) => {
          const isSpace = (op.t ?? op.w) === ' ';
          if (isSpace && op.kind === 'ok') return <div key={i} className="w-4" />;
          return (
            <div key={i} className="flex flex-col items-center gap-1" role="row">
              <span className={`min-w-[1.6ch] rounded-md px-0.5 text-center text-4xl font-bold ${op.kind === 'extra' ? 'text-transparent' : op.kind === 'ok' && !op.reversed ? 'text-slate-700' : 'text-amber-700'}`}>
                {op.t === ' ' ? '␣' : op.t ?? '·'}
              </span>
              <span className={`min-w-[1.6ch] rounded-md px-0.5 text-center text-4xl font-bold ${cellColor(op)}`}>
                <span className={op.reversed ? 'inline-block -scale-x-100' : ''}>{op.kind === 'miss' ? '_' : op.w === ' ' ? '␣' : op.w}</span>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function MistakeList({ result }: { result: DictationResult }) {
  if (!result.mistakes.length) return null;
  return (
    <ul className="space-y-2 text-left">
      {result.mistakes.map((m, i) => (
        <li key={i} className="flex items-start gap-3 rounded-2xl bg-amber-50 p-3">
          <span className="shrink-0 rounded-lg bg-amber-200 px-2 py-0.5 text-sm font-bold text-amber-800">{MISTAKE_LABEL[m.type] ?? 'İpucu'}</span>
          {m.letter && <span className="text-2xl font-bold text-amber-700">{m.letter}</span>}
          <span className="text-lg text-slate-700">{m.hint}</span>
        </li>
      ))}
    </ul>
  );
}
