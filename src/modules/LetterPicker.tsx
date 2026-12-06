import { Check, Lock } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { LETTER_GROUPS, LETTER_ORDER } from '../data/mebCurriculum';
import { TopBar } from '../components/TopBar';
import { ParentGate } from '../components/ParentGate';
import { useSpeakOnMount } from '../hooks/useSpeakOnMount';
import { speak, speakLetterSound } from '../lib/speech';
import { confettiBurst } from '../lib/celebrate';
import { trUpper } from '../lib/turkish';

const INSTRUCTION = 'Okulda en son hangi harfi öğrendin? O harfe dokun. Kilitli harfleri büyüklerin açabilir.';

export function LetterPicker() {
  const { settings, updateSettings } = useApp();
  useSpeakOnMount(INSTRUCTION);
  const currentIdx = LETTER_ORDER.indexOf(settings.currentLetter);
  const [pending, setPending] = useState<string | null>(null);

  const choose = (letter: string) => {
    const idx = LETTER_ORDER.indexOf(letter);
    if (idx > currentIdx + 1) {
      // birden fazla harf ileri atlamak için büyük onayı
      setPending(letter);
      return;
    }
    apply(letter);
  };

  const apply = (letter: string) => {
    const idx = LETTER_ORDER.indexOf(letter);
    updateSettings({ currentLetter: letter });
    if (idx > currentIdx) {
      confettiBurst();
      void speak('Yeni harf açıldı! Aferin sana!');
    } else {
      void speakLetterSound(letter);
    }
  };

  return (
    <>
      <TopBar title="Öğrendiğim Harfler" emoji="🔤" instruction={INSTRUCTION} color="#e11d48" />
      <div className="page space-y-5">
        <p className="rounded-2xl bg-white/70 p-3 text-center text-lg text-slate-600">
          Harfler <b>MEB sırasıyla</b> açılır. Seçtiğin harf ve öncekiler tüm oyunlarda kullanılır.
        </p>
        {LETTER_GROUPS.map((g) => {
          const groupDone = currentIdx >= LETTER_ORDER.indexOf(g.letters[g.letters.length - 1]);
          return (
            <section key={g.id} className="card" style={{ borderTop: `8px solid ${g.color}` }}>
              <h2 className="mb-3 flex items-center gap-2 text-xl font-bold" style={{ color: g.color }}>
                {g.title} {groupDone && <Check className="rounded-full bg-green-500 p-0.5 text-white" />}
              </h2>
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
                {g.letters.map((l) => {
                  const idx = LETTER_ORDER.indexOf(l);
                  const learned = idx <= currentIdx;
                  const isCurrent = idx === currentIdx;
                  const isNext = idx === currentIdx + 1;
                  return (
                    <button
                      key={l}
                      onClick={() => choose(l)}
                      aria-label={`${l} harfi ${learned ? 'öğrenildi' : 'kilitli'}`}
                      className={`relative flex aspect-square flex-col items-center justify-center rounded-2xl text-4xl font-bold transition active:scale-95 sm:text-5xl ${
                        learned ? 'text-white shadow-md' : isNext ? 'border-4 border-dashed bg-white' : 'bg-slate-100 text-slate-300'
                      } ${isCurrent ? 'ring-4 ring-amber-400 ring-offset-2' : ''}`}
                      style={learned ? { background: g.color } : isNext ? { borderColor: g.color, color: g.color } : undefined}
                    >
                      <span>
                        {trUpper(l)}
                        {l}
                      </span>
                      {!learned && !isNext && <Lock className="absolute right-1.5 top-1.5 text-slate-300" size={18} />}
                      {isNext && <span className="text-xs font-bold">Yeni!</span>}
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
      {pending && (
        <ParentGate
          onCancel={() => setPending(null)}
          onPass={() => {
            apply(pending);
            setPending(null);
          }}
        />
      )}
    </>
  );
}
