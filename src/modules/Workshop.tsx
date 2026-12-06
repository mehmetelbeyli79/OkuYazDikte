import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { TopBar } from '../components/TopBar';
import { EmptyLetters } from '../components/EmptyLetters';
import { useSpeakOnMount } from '../hooks/useSpeakOnMount';
import { trUpper } from '../lib/turkish';
import { SyllableTable } from './SyllableTable';
import { LetterTracing } from './LetterTracing';

type Tab = 'hece' | 'yaz';
const INSTRUCTION = 'Bir harf seç. Hece tablosunda hecelere dokunup dinle. Yaz bölümünde parmağınla harfin üzerinden geç.';

export function Workshop() {
  const { learned, settings } = useApp();
  const [tab, setTab] = useState<Tab>('hece');
  const [letter, setLetter] = useState<string>(settings.currentLetter);
  useSpeakOnMount(INSTRUCTION);

  const sel = learned.includes(letter) ? letter : learned[learned.length - 1];

  return (
    <>
      <TopBar title="Hece ve Yazı Atölyesi" emoji="✏️" instruction={INSTRUCTION} color="#d97706" />
      <div className="page space-y-4">
        {!learned.length ? (
          <EmptyLetters />
        ) : (
          <>
            <div className="flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Harf seç">
              {learned.map((l) => (
                <button
                  key={l}
                  role="tab"
                  aria-selected={sel === l}
                  onClick={() => setLetter(l)}
                  className={`h-14 min-w-14 shrink-0 rounded-2xl px-2 text-3xl font-bold transition ${sel === l ? 'bg-amber-500 text-white shadow-[0_4px_0_#b45309]' : 'bg-white text-slate-600 shadow'}`}
                >
                  {trUpper(l)}
                  {l}
                </button>
              ))}
            </div>
            <div className="flex gap-2 rounded-2xl bg-white p-1.5 shadow">
              <button onClick={() => setTab('hece')} className={`seg-btn ${tab === 'hece' ? 'bg-amber-400 text-white' : 'text-slate-500'}`}>
                🔊 Hece Tablosu
              </button>
              <button onClick={() => setTab('yaz')} className={`seg-btn ${tab === 'yaz' ? 'bg-amber-400 text-white' : 'text-slate-500'}`}>
                ✍️ Harf Yaz
              </button>
            </div>
            {tab === 'hece' ? (
              <SyllableTable letter={sel} />
            ) : (
              <LetterTracing
                key={sel}
                letter={sel}
                onNext={() => {
                  const i = learned.indexOf(sel);
                  setLetter(learned[(i + 1) % learned.length]);
                }}
              />
            )}
          </>
        )}
      </div>
    </>
  );
}
