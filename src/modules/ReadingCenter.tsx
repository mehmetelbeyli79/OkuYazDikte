import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { TopBar } from '../components/TopBar';
import { useSpeakOnMount } from '../hooks/useSpeakOnMount';
import { sfx } from '../lib/sfx';
import { speak, stopSpeaking } from '../lib/speech';
import { StoryList } from './reading/StoryReader';
import { ListeningList } from './reading/ListeningStation';
import { FluencyLab } from './reading/FluencyLab';

/**
 * OKUMA, DİNLEME VE ANLAMA ATÖLYESİ (MEB TEGM 1. sınıf okuma kitapları yaklaşımı)
 *  A. Aşamalı kısa hikâyeler + okuduğunu anlama (harf grubuna kilitli)
 *  B. Dinlediğini anlama istasyonu (gizli metin, resimli sorular)
 *  C. Akıcı okuma: kelime merdiveni + ritmik göz takibi + sesli okuma testi
 */

type Module = 'hikaye' | 'dinle' | 'akici';

const INSTRUCTION = 'Oku, Dinle, Anla atölyesine hoş geldin! Hikâye okuyabilir, dinleyip soruları cevaplayabilir ya da akıcı okuma çalışabilirsin.';

const MODULES: { id: Module; emoji: string; title: string; desc: string; bg: string; speech: string }[] = [
  { id: 'hikaye', emoji: '📖', title: 'Hikâye Oku', desc: 'Oku, 3 soruyu cevapla', bg: 'from-sky-400 to-blue-500', speech: 'Hikâye oku. Öğrendiğin harflerle yazılmış hikâyeleri oku ve soruları cevapla.' },
  { id: 'dinle', emoji: '🎧', title: 'Dinle ve Anla', desc: 'Dinle, resimli soruları bil', bg: 'from-violet-400 to-fuchsia-500', speech: 'Dinle ve anla. Hikâyeyi dikkatle dinle, sonra resimli soruları cevapla.' },
  { id: 'akici', emoji: '🐆', title: 'Akıcı Okuma', desc: 'Kelime merdiveni ve ritmik okuma', bg: 'from-orange-400 to-amber-500', speech: 'Akıcı okuma. Kelime merdiveninde tırman, ritmik okumada kelimeleri gözünle takip et.' },
];

export function ReadingCenter() {
  const { progress } = useApp();
  const [mod, setMod] = useState<Module | null>(null);
  useSpeakOnMount(INSTRUCTION);
  const x = progress.extra;
  const counts: Record<Module, string> = {
    hikaye: `✓ ${x.storyIds.length} hikâye`,
    dinle: `👂 ${x.listeningDone} dinleme`,
    akici: `🐆 ${x.fluencyDone} çalışma`,
  };
  const current = MODULES.find((m) => m.id === mod);

  return (
    <>
      <TopBar title="Oku, Dinle, Anla" emoji="📚" instruction={INSTRUCTION} color="#0369a1" />
      <div className="page space-y-4">
        {current ? (
          <section className="card space-y-4 !p-3 sm:!p-5">
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  stopSpeaking();
                  setMod(null);
                }}
                className="btn-secondary !px-3 !py-2 !text-base"
              >
                <ArrowLeft size={20} /> Atölye
              </button>
              <h2 className="text-2xl font-bold text-slate-800">
                {current.emoji} {current.title}
              </h2>
            </div>
            {mod === 'hikaye' ? <StoryList /> : mod === 'dinle' ? <ListeningList /> : <FluencyLab />}
          </section>
        ) : (
          <div className="grid gap-4 sm:grid-cols-3">
            {MODULES.map((m) => (
              <button
                key={m.id}
                onClick={() => {
                  sfx.correct();
                  void speak(m.speech);
                  setMod(m.id);
                }}
                className={`flex min-h-48 flex-col items-center justify-center gap-1 rounded-[2rem] bg-gradient-to-br p-5 text-center text-white shadow-[0_8px_0_rgb(0_0_0/0.18)] transition active:translate-y-1.5 active:shadow-none ${m.bg}`}
              >
                <span className="text-7xl drop-shadow">{m.emoji}</span>
                <span className="text-2xl font-bold drop-shadow">{m.title}</span>
                <span className="text-base font-bold text-white/90">{m.desc}</span>
                <span className="mt-1 rounded-full bg-white/90 px-3 py-0.5 text-sm font-bold text-slate-700">{counts[m.id]}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
