import { Eye, EyeOff, Play, RotateCcw } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { LISTENING, type ListeningText } from '../../data/storiesAndListening';
import { StoryScene } from '../../components/StoryScene';
import { confettiBurst } from '../../lib/celebrate';
import { sfx } from '../../lib/sfx';
import { speak, stopSpeaking } from '../../lib/speech';
import { QuizPanel, type QuizItem } from './QuizPanel';
import { ReadingText, ResultCard } from './readingShared';

const COLOR = '#7c3aed';

/** B. Dinlediğini Anlama İstasyonu: metin gizli okunur; resimli sorularla dinleme becerisi ölçülür */
export function ListeningList() {
  const [open, setOpen] = useState<ListeningText | null>(null);
  const { progress } = useApp();
  if (open) return <ListeningPlayer text={open} onBack={() => setOpen(null)} />;
  const list = [...LISTENING].sort((a, b) => a.level - b.level);
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {list.map((t) => (
        <button
          key={t.id}
          data-listening={t.id}
          onClick={() => {
            sfx.correct();
            setOpen(t);
          }}
          className="overflow-hidden rounded-3xl bg-white text-left shadow ring-2 ring-violet-200 transition active:scale-[0.98]"
          aria-label={`Dinleme: ${t.title}`}
        >
          <StoryScene scene={t.scene} className="pointer-events-none !rounded-none !ring-0 !shadow-none" />
          <div className="flex items-center gap-2 p-3">
            <span className="text-2xl">🎧</span>
            <span className="flex-1 text-lg font-bold text-slate-800">{t.title}</span>
            <span className="text-sm font-bold text-violet-500">{'●'.repeat(t.level)}</span>
          </div>
        </button>
      ))}
      {progress.extra.listeningPerfect > 0 && (
        <p className="col-span-full text-center text-slate-500">👂 Hatasız dinleme: {progress.extra.listeningPerfect}</p>
      )}
    </div>
  );
}

function ListeningPlayer({ text, onBack }: { text: ListeningText; onBack: () => void }) {
  const { recordActivity } = useApp();
  const [step, setStep] = useState<'listen' | 'quiz' | 'done'>('listen');
  const [playing, setPlaying] = useState(false);
  const [heard, setHeard] = useState(false);
  const [showText, setShowText] = useState(false);
  const [current, setCurrent] = useState(-1);
  const [result, setResult] = useState({ stars: 0, ok: 0 });
  const runRef = useRef(0);
  const stop = () => {
    runRef.current += 1;
    stopSpeaking();
  };

  const quiz: QuizItem[] = useMemo(
    () => text.questions.map((q) => ({ tag: 'Dinle ve hatırla', ask: q.ask, options: q.options.map((o) => ({ text: o.text, emoji: o.emoji })), answer: q.answer, pictures: true })),
    [text],
  );

  const play = async () => {
    const run = ++runRef.current;
    setPlaying(true);
    await speak(`${text.title}. Dikkatle dinle.`, { rateFactor: 0.9 });
    for (let i = 0; i < text.sentences.length; i++) {
      if (run !== runRef.current) break;
      setCurrent(i);
      // Vurgulu okuma: biraz yavaş ve canlı ton
      await speak(text.sentences[i], { rateFactor: 0.85, pitch: 1.12 });
      await new Promise((r) => setTimeout(r, 450));
    }
    setCurrent(-1);
    setPlaying(false);
    if (run === runRef.current) {
      setHeard(true);
      void speak('Hikâye bitti. Hazırsan sorulara geçelim!');
    }
  };

  useEffect(() => {
    const t = setTimeout(() => void play(), 400);
    return () => {
      clearTimeout(t);
      stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  const finish = (ok: number) => {
    const perfect = ok === quiz.length;
    const stars = ok + (perfect ? 2 : 0);
    recordActivity('listening', { stars, id: text.id, perfect });
    setResult({ stars, ok });
    sfx.win();
    confettiBurst();
    void speak(perfect ? `Harika! Hepsini ilk seferde bildin. ${stars} yıldız!` : `Güzel dinledin! ${stars} yıldız kazandın.`, { pitch: 1.15 });
    setStep('done');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => {
            stop();
            onBack();
          }}
          className="btn-secondary !px-3 !py-2 !text-base"
        >
          ◀ Dinleme listesi
        </button>
        <h3 className="text-2xl font-bold text-violet-800">🎧 {text.title}</h3>
      </div>

      {step === 'listen' && (
        <>
          <StoryScene scene={text.scene} className="mx-auto max-w-2xl">
            {/* ses dalgası */}
            <div className="absolute inset-x-0 bottom-3 flex h-16 items-end justify-center gap-1.5" aria-hidden>
              {Array.from({ length: 15 }, (_, i) => (
                <span
                  key={i}
                  className="w-2.5 origin-bottom rounded-full bg-violet-500/80"
                  style={{ height: '100%', animation: playing ? `wave-bar ${0.6 + (i % 5) * 0.12}s ease-in-out infinite` : undefined, transform: playing ? undefined : 'scaleY(0.15)', animationDelay: `${i * 0.07}s` }}
                />
              ))}
            </div>
          </StoryScene>
          <p className="text-center text-lg font-bold text-violet-700" aria-live="polite">
            {playing ? '🔊 Dinliyorum… gözlerini resme dik, kulaklarını aç!' : heard ? '✅ Dinleme bitti.' : 'Dinlemeye hazır mısın?'}
          </p>
          {showText && (
            <div className="rounded-3xl bg-white p-4 shadow ring-2 ring-violet-100" data-listening-text>
              <ReadingText sentences={text.sentences} colored={false} activeSentence={current} className="text-2xl" />
            </div>
          )}
          <div className="flex flex-wrap justify-center gap-3">
            <button
              onClick={() => {
                if (playing) {
                  stop();
                  setPlaying(false);
                  setCurrent(-1);
                } else void play();
              }}
              className="btn-secondary"
            >
              {playing ? '⏸ Durdur' : heard ? <><RotateCcw /> Tekrar Dinle</> : <><Play /> Dinle</>}
            </button>
            <button onClick={() => setShowText((v) => !v)} className="btn-secondary">
              {showText ? <EyeOff /> : <Eye />} {showText ? 'Metni Gizle' : 'Metni Göster'}
            </button>
            <button
              onClick={() => {
                stop();
                setPlaying(false);
                setStep('quiz');
              }}
              disabled={!heard}
              className="btn-primary disabled:opacity-40"
              style={{ background: COLOR }}
            >
              Sorulara Geç ▶
            </button>
          </div>
        </>
      )}

      {step === 'quiz' && <QuizPanel items={quiz} color={COLOR} onFinish={finish} />}

      {step === 'done' && (
        <ResultCard
          title={result.ok === quiz.length ? 'Dikkatli Kulak!' : 'Dinleme Tamam!'}
          stars={result.stars}
          detail={`${quiz.length} sorunun ${result.ok} tanesini ilk denemede bildin.`}
          onBack={onBack}
          onAgain={() => {
            setHeard(false);
            setStep('listen');
            void play();
          }}
          color={COLOR}
        />
      )}
    </div>
  );
}
