import { Headphones, Lock } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { LETTER_GROUPS } from '../../data/mebCurriculum';
import { STORIES, type Story } from '../../data/storiesAndListening';
import { StoryScene } from '../../components/StoryScene';
import { confettiBurst } from '../../lib/celebrate';
import { sfx } from '../../lib/sfx';
import { speak, stopSpeaking } from '../../lib/speech';
import { QuizPanel } from './QuizPanel';
import { ReadingText, ResultCard, SyllableToggle, storyQuiz, storyUnlocked } from './readingShared';

const COLOR = '#0284c7';
const THEME_EMOJI: Record<Story['theme'], string> = { aile: '👨‍👩‍👧', okul: '🏫', doga: '🌳', hayvan: '🐾', yardim: '🤝' };

/** A. Aşamalı kısa hikâyeler + okuduğunu anlama (harf grubuna kilitli) */
export function StoryList() {
  const { learned, progress } = useApp();
  const [open, setOpen] = useState<Story | null>(null);
  if (open) return <StoryReader story={open} onBack={() => setOpen(null)} />;

  return (
    <div className="space-y-4">
      {LETTER_GROUPS.map((g) => {
        const list = STORIES.filter((s) => s.group === g.id);
        if (!list.length) return null;
        return (
          <section key={g.id}>
            <h3 className="mb-2 flex items-center gap-2 text-xl font-bold" style={{ color: g.color }}>
              <span className="rounded-full px-3 py-0.5 text-white" style={{ background: g.color }}>
                {g.title}
              </span>
              <span className="text-base font-bold text-slate-400">{g.letters.join(' ')}</span>
            </h3>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((s) => {
                const unlocked = storyUnlocked(s, learned);
                const done = progress.extra.storyIds.includes(s.id);
                return (
                  <button
                    key={s.id}
                    onClick={() => {
                      if (!unlocked) {
                        sfx.wrong();
                        void speak(`Bu hikâye ${g.title} harflerini öğrenince açılacak.`);
                        return;
                      }
                      sfx.correct();
                      setOpen(s);
                    }}
                    data-story={s.id}
                    className={`relative overflow-hidden rounded-3xl bg-white text-left shadow transition active:scale-[0.98] ${unlocked ? 'ring-2 ring-sky-200' : 'opacity-60 grayscale'}`}
                  >
                    <StoryScene scene={s.scene} className="pointer-events-none !rounded-none !ring-0 !shadow-none" />
                    <div className="flex items-center gap-2 p-3">
                      <span className="text-2xl">{THEME_EMOJI[s.theme]}</span>
                      <span className="flex-1 text-xl font-bold text-slate-800">{unlocked ? s.title : '???'}</span>
                      {done && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-sm font-bold text-amber-700">✓ Okundu</span>}
                      {!unlocked && <Lock className="text-slate-400" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function StoryReader({ story, onBack }: { story: Story; onBack: () => void }) {
  const { settings, recordActivity } = useApp();
  const [colored, setColored] = useState(settings.syllableColors);
  const [step, setStep] = useState<'read' | 'quiz' | 'done'>('read');
  const [reading, setReading] = useState(-1);
  const [earned, setEarned] = useState(0);
  const [firstTry, setFirstTry] = useState(0);
  const runRef = useRef(0);
  const stop = () => {
    runRef.current += 1;
    stopSpeaking();
  };
  const quiz = useMemo(() => storyQuiz(story), [story]);

  useEffect(() => {
    const t = setTimeout(() => void speak(`${story.title}. Hikâyeyi oku. Bilmediğin kelimeye dokunursan sana okurum.`), 300);
    return () => {
      clearTimeout(t);
      stop();
    };
  }, [story]);

  const listen = async () => {
    const run = ++runRef.current;
    for (let i = 0; i < story.sentences.length; i++) {
      if (run !== runRef.current) break;
      setReading(i);
      await speak(story.sentences[i], { rateFactor: 0.8 });
      await new Promise((r) => setTimeout(r, 350));
    }
    setReading(-1);
  };

  const finish = (ok: number) => {
    const stars = ok + 2;
    setFirstTry(ok);
    setEarned(stars);
    recordActivity('story', { stars, id: story.id, perfect: ok === quiz.length });
    sfx.win();
    confettiBurst();
    void speak(`Tebrikler! Hikâyeyi bitirdin. ${stars} yıldız kazandın!`, { pitch: 1.15 });
    setStep('done');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <button onClick={onBack} className="btn-secondary !px-3 !py-2 !text-base">
          ◀ Hikâyeler
        </button>
        <h3 className="text-2xl font-bold text-sky-800">📖 {story.title}</h3>
        {step === 'read' && (
          <div className="ml-auto">
            <SyllableToggle on={colored} onChange={setColored} />
          </div>
        )}
      </div>

      {step === 'read' && (
        <>
          <StoryScene scene={story.scene} className="mx-auto max-w-2xl" />
          <div className="rounded-3xl bg-white p-4 shadow ring-2 ring-sky-100 sm:p-6" data-story-text>
            <ReadingText sentences={story.sentences} colored={colored} activeSentence={reading} />
          </div>
          <p className="text-center text-slate-500">💡 Zorlandığın kelimeye dokun: tek başına yavaşça okunur.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              onClick={() => (reading >= 0 ? (stop(), setReading(-1)) : void listen())}
              className="btn-secondary"
            >
              <Headphones /> {reading >= 0 ? 'Durdur' : 'Hikâyeyi Dinle'}
            </button>
            <button
              onClick={() => {
                stop();
                setReading(-1);
                setStep('quiz');
              }}
              className="btn-primary"
              style={{ background: COLOR }}
            >
              Okudum, Sorulara Geç ▶
            </button>
          </div>
        </>
      )}

      {step === 'quiz' && <QuizPanel items={quiz} color={COLOR} onFinish={finish} />}

      {step === 'done' && (
        <ResultCard
          title="Hikâye Tamam!"
          stars={earned}
          detail={`${quiz.length} sorunun ${firstTry} tanesini ilk denemede bildin.`}
          onBack={onBack}
          onAgain={() => setStep('read')}
          color={COLOR}
        />
      )}
    </div>
  );
}
