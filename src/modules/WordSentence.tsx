import { RefreshCw, Shuffle } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { TopBar } from '../components/TopBar';
import { SpeakButton } from '../components/SpeakButton';
import { SyllableText } from '../components/SyllableText';
import { EmptyLetters } from '../components/EmptyLetters';
import { useSpeakOnMount } from '../hooks/useSpeakOnMount';
import { availableSentences, availableWords } from '../lib/wordEngine';
import { shuffle } from '../lib/turkish';

type Tab = 'kelime' | 'cumle';
const INSTRUCTION = 'Bunlar senin öğrendiğin harflerle yazılmış kelimeler. Bir heceye dokun, nasıl okunduğunu dinle.';

export function WordSentence() {
  const { learned, settings, updateSettings } = useApp();
  const [tab, setTab] = useState<Tab>('kelime');
  const [seed, setSeed] = useState(0);
  const [focus, setFocus] = useState<string | null>(null);
  useSpeakOnMount(INSTRUCTION);

  const words = useMemo(() => shuffle(availableWords(learned)), [learned, seed]);
  const sentences = useMemo(() => shuffle(availableSentences(learned)), [learned, seed]);
  const colored = settings.syllableColors;

  if (!words.length && !sentences.length) {
    return (
      <>
        <TopBar title="Kelime ve Cümle" emoji="🧩" color="#059669" />
        <div className="page">
          <EmptyLetters />
        </div>
      </>
    );
  }

  return (
    <>
      <TopBar title="Kelime ve Cümle" emoji="🧩" instruction={INSTRUCTION} color="#059669" />
      <div className="page space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-1 gap-2 rounded-2xl bg-white p-1.5 shadow">
            <button onClick={() => setTab('kelime')} className={`seg-btn ${tab === 'kelime' ? 'bg-emerald-500 text-white' : 'text-slate-500'}`}>
              Kelimeler ({words.length})
            </button>
            <button onClick={() => setTab('cumle')} className={`seg-btn ${tab === 'cumle' ? 'bg-emerald-500 text-white' : 'text-slate-500'}`}>
              Cümleler ({sentences.length})
            </button>
          </div>
          <label className="flex cursor-pointer items-center gap-2 rounded-2xl bg-white px-4 py-3 font-bold text-slate-600 shadow">
            <input type="checkbox" className="h-6 w-6 accent-emerald-500" checked={colored} onChange={(e) => updateSettings({ syllableColors: e.target.checked })} />
            <span>
              <span className="text-red-600">Ren</span>
              <span className="text-blue-600">kli</span> heceler
            </span>
          </label>
          <button onClick={() => setSeed((s) => s + 1)} className="btn-secondary" aria-label="Karıştır / yeni üret">
            {tab === 'kelime' ? <Shuffle /> : <RefreshCw />} {tab === 'kelime' ? 'Karıştır' : 'Yeni cümleler'}
          </button>
        </div>

        {focus && (
          <div className="card flex flex-col items-center gap-4 py-8 ring-4 ring-emerald-300">
            <SyllableText text={focus} colored={colored} className="text-6xl sm:text-8xl" />
            <div className="flex gap-3">
              <SpeakButton text={focus} size="lg" />
              <button onClick={() => setFocus(null)} className="btn-secondary">
                Kapat
              </button>
            </div>
          </div>
        )}

        {tab === 'kelime' ? (
          words.length ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {words.map((w) => (
                <div key={w.text + (w.name ? '#' : '')} className="card flex flex-col items-center gap-2 !p-4">
                  <button onClick={() => setFocus(w.text)} className="h-14 text-5xl" aria-label={`${w.text} büyük göster`}>
                    {w.emoji ?? ''}
                  </button>
                  <SyllableText text={w.text} colored={colored} className="text-4xl sm:text-5xl" />
                  <SpeakButton text={w.text} size="sm" />
                </div>
              ))}
            </div>
          ) : (
            <p className="card text-center text-lg">Bu harflerle henüz kelime yok.</p>
          )
        ) : sentences.length ? (
          <div className="space-y-3">
            {sentences.map((s) => (
              <div key={s.text} className="card flex items-center gap-3">
                <button onClick={() => setFocus(s.text)} className="min-w-0 flex-1 text-left" aria-label="Büyük göster">
                  <SyllableText text={s.text} colored={colored} interactive={false} className="!justify-start text-3xl sm:text-5xl" />
                </button>
                {s.source === 'uretim' && <span className="hidden rounded-full bg-emerald-100 px-2 py-1 text-xs font-bold text-emerald-700 sm:inline">Yeni</span>}
                <SpeakButton text={s.text} />
              </div>
            ))}
          </div>
        ) : (
          <p className="card text-center text-lg">Cümle kurmak için biraz daha harf öğrenelim!</p>
        )}
      </div>
    </>
  );
}
