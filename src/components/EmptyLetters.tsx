import { navigate } from '../hooks/useHashRoute';
import { SpeakButton } from './SpeakButton';

const MSG = 'Bu çalışma için biraz daha harf öğrenmemiz gerekiyor. Öğrendiğin harfleri seçelim mi?';

export function EmptyLetters() {
  return (
    <div className="mx-auto mt-10 flex max-w-md flex-col items-center gap-4 rounded-3xl bg-white p-8 text-center shadow-lg">
      <span className="text-7xl">🔤</span>
      <p className="text-xl font-semibold text-slate-700">{MSG}</p>
      <div className="flex items-center gap-3">
        <SpeakButton text={MSG} />
        <button onClick={() => navigate('harfler')} className="btn-primary">
          Harflerim
        </button>
      </div>
    </div>
  );
}
