import { Lock } from 'lucide-react';
import { useMemo, useState } from 'react';

interface Props {
  onPass: () => void;
  onCancel: () => void;
}

/** Ayarlar gibi ebeveyn/öğretmen alanları için basit "büyük kapısı" */
export function ParentGate({ onPass, onCancel }: Props) {
  const [a, b] = useMemo(() => [6 + Math.floor(Math.random() * 4), 3 + Math.floor(Math.random() * 6)], []);
  const [val, setVal] = useState('');
  const [wrong, setWrong] = useState(false);

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4" role="dialog" aria-modal>
      <form
        className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl"
        onSubmit={(e) => {
          e.preventDefault();
          if (parseInt(val, 10) === a * b) onPass();
          else {
            setWrong(true);
            setVal('');
          }
        }}
      >
        <div className="mb-3 flex items-center gap-2 text-xl font-bold text-slate-800">
          <Lock className="text-violet-600" /> Büyükler İçin
        </div>
        <p className="mb-4 text-slate-600">
          Devam etmek için işlemin sonucunu yazın: <b className="text-2xl text-slate-900">{a} × {b}</b>
        </p>
        <input
          autoFocus
          inputMode="numeric"
          value={val}
          onChange={(e) => setVal(e.target.value.replace(/\D/g, ''))}
          className={`mb-3 w-full rounded-xl border-2 px-4 py-3 text-2xl ${wrong ? 'border-rose-400' : 'border-slate-200'}`}
          aria-label="Sonuç"
        />
        <div className="flex gap-2">
          <button type="button" onClick={onCancel} className="flex-1 rounded-xl bg-slate-100 py-3 font-bold text-slate-700">
            Vazgeç
          </button>
          <button type="submit" className="flex-1 rounded-xl bg-violet-600 py-3 font-bold text-white">
            Aç
          </button>
        </div>
      </form>
    </div>
  );
}
