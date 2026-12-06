import { Lock, Mic, Play, Square, Volume2 } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { usesOnly } from '../../data/mebCurriculum';
import { PYRAMIDS, STORIES, type WordPyramid } from '../../data/storiesAndListening';
import { confettiBurst } from '../../lib/celebrate';
import { sfx } from '../../lib/sfx';
import { listenOnce, recognitionErrorMessage, recognitionSupported, RecognitionError, speak, stopSpeaking, type ListenHandle } from '../../lib/speech';
import { evaluateReading, tokenize } from '../../lib/turkish';
import { ReadingText, SyllableToggle, storyUnlocked } from './readingShared';

const COLOR = '#ea580c';

/** C. Akıcı Okuma ve Ritmik Takip */
export function FluencyLab() {
  const [mode, setMode] = useState<'merdiven' | 'karaoke'>('merdiven');
  return (
    <div className="space-y-4">
      <div className="mx-auto flex w-fit gap-2 rounded-full bg-orange-100 p-1.5">
        {(
          [
            ['merdiven', '🪜 Kelime Merdiveni'],
            ['karaoke', '🎤 Ritmik Okuma'],
          ] as const
        ).map(([id, label]) => (
          <button key={id} onClick={() => setMode(id)} className={`rounded-full px-4 py-2 text-lg font-bold transition ${mode === id ? 'bg-white text-orange-700 shadow' : 'text-orange-600'}`}>
            {label}
          </button>
        ))}
      </div>
      {mode === 'merdiven' ? <PyramidList /> : <Karaoke />}
    </div>
  );
}

// ------------------------------------------------------------------ Kelime merdiveni

function PyramidList() {
  const { learned } = useApp();
  const [open, setOpen] = useState<WordPyramid | null>(null);
  if (open) return <PyramidPlayer pyramid={open} onBack={() => setOpen(null)} />;
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {PYRAMIDS.map((p) => {
        const ok = p.steps.every((s) => usesOnly(s, learned));
        return (
          <button
            key={p.id}
            data-pyramid={p.id}
            onClick={() => (ok ? (sfx.correct(), setOpen(p)) : (sfx.wrong(), void speak(`Bu merdiven ${p.group}. grup harflerini öğrenince açılacak.`)))}
            className={`flex flex-col items-center gap-1 rounded-3xl bg-white p-4 shadow ring-2 ring-orange-200 transition active:scale-[0.98] ${ok ? '' : 'opacity-50 grayscale'}`}
          >
            {p.steps.map((s, i) => (
              <span key={i} className="rounded-xl bg-orange-50 px-3 font-bold text-orange-900" style={{ fontSize: `${0.9 + i * 0.12}rem`, opacity: ok ? 1 : 0.4 }}>
                {ok ? s : '• • •'}
              </span>
            ))}
            {!ok && <Lock className="mt-1 text-slate-400" />}
          </button>
        );
      })}
    </div>
  );
}

function PyramidPlayer({ pyramid, onBack }: { pyramid: WordPyramid; onBack: () => void }) {
  const { settings, recordActivity } = useApp();
  const [step, setStep] = useState(0);
  const [colored, setColored] = useState(settings.syllableColors);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => void speak('Kelime merdiveni. Her basamakta cümle bir kelime uzar. Önce sen oku, sonra dinleyip kontrol et.'), 300);
    return () => {
      clearTimeout(t);
      stopSpeaking();
    };
  }, []);

  const next = () => {
    if (step + 1 < pyramid.steps.length) {
      sfx.jump();
      setStep(step + 1);
      return;
    }
    setDone(true);
    recordActivity('fluency', { stars: 2, id: pyramid.id });
    sfx.win();
    confettiBurst();
    void speak('Merdivenin tepesine çıktın! Akıcı okuyorsun. İki yıldız kazandın!', { pitch: 1.15 });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <button onClick={onBack} className="btn-secondary !px-3 !py-2 !text-base">
          ◀ Merdivenler
        </button>
        <div className="ml-auto">
          <SyllableToggle on={colored} onChange={setColored} />
        </div>
      </div>
      <div className="flex flex-col items-center gap-2 rounded-3xl bg-gradient-to-b from-orange-50 to-amber-100 p-4 shadow-inner ring-2 ring-orange-200 sm:p-6" data-pyramid-steps>
        {pyramid.steps.slice(0, step + 1).map((s, i) => (
          <div
            key={i}
            className={`flex items-center gap-2 rounded-2xl px-3 transition ${i === step ? 'animate-bounce-in bg-white py-2 shadow-lg ring-4 ring-orange-300' : 'opacity-60'}`}
            style={{ fontSize: i === step ? undefined : '1.25rem' }}
          >
            <ReadingText sentences={[s]} colored={colored} className={i === step ? 'text-4xl sm:text-5xl' : 'text-xl'} />
            {i === step && (
              <button onClick={() => void speak(s, { rateFactor: 0.8 })} className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-sky-500 text-white shadow" aria-label="Basamağı dinle">
                <Volume2 />
              </button>
            )}
          </div>
        ))}
        <p className="pt-1 text-sm font-bold text-orange-700">
          🪜 Basamak {step + 1} / {pyramid.steps.length}
        </p>
      </div>
      {done ? (
        <div className="flex flex-col items-center gap-2 text-center">
          <p className="text-3xl font-bold text-slate-800">🏆 Merdiven Tamam! ⭐ +2</p>
          <button onClick={onBack} className="btn-primary" style={{ background: COLOR }}>
            Başka merdiven
          </button>
        </div>
      ) : (
        <div className="flex justify-center">
          <button onClick={next} className="btn-primary" style={{ background: COLOR }}>
            {step + 1 < pyramid.steps.length ? 'Okudum, Bir Basamak Çık ▲' : 'Tepeye Ulaş 🏁'}
          </button>
        </div>
      )}
    </div>
  );
}

// ------------------------------------------------------------------ Ritmik göz takibi (karaoke)

const SPEEDS = [
  { id: 'kaplumbaga', emoji: '🐢', label: 'Kaplumbağa', ms: 1400 },
  { id: 'tavsan', emoji: '🐇', label: 'Tavşan', ms: 950 },
  { id: 'cita', emoji: '🐆', label: 'Çita', ms: 600 },
] as const;

function Karaoke() {
  const { learned, settings, recordActivity } = useApp();
  const texts = useMemo(() => STORIES.filter((s) => storyUnlocked(s, learned)), [learned]);
  const [idx, setIdx] = useState(0);
  const [speed, setSpeed] = useState<(typeof SPEEDS)[number]['id']>('tavsan');
  const [colored, setColored] = useState(settings.syllableColors);
  const [active, setActive] = useState(-1);
  const [running, setRunning] = useState(false);
  const [msg, setMsg] = useState('');
  const [listening, setListening] = useState(false);
  const [wordStates, setWordStates] = useState<(boolean | undefined)[] | undefined>();
  const timer = useRef<number | null>(null);
  const handle = useRef<ListenHandle | null>(null);
  const story = texts[Math.min(idx, texts.length - 1)];

  const words = useMemo(() => (story ? story.sentences.flatMap((s) => tokenize(s).filter((t) => t.isWord)) : []), [story]);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
      handle.current?.stop();
    },
    [],
  );

  if (!story) {
    return <p className="rounded-3xl bg-white p-6 text-center text-lg text-slate-600 shadow">Ritmik okuma için biraz daha harf öğrenelim. 📚</p>;
  }

  const stopRun = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    setRunning(false);
    setActive(-1);
  };

  const start = () => {
    stopRun();
    setWordStates(undefined);
    setMsg('');
    setRunning(true);
    const base = SPEEDS.find((s) => s.id === speed)!.ms;
    const stepTo = (i: number) => {
      if (i >= words.length) {
        setRunning(false);
        setActive(-1);
        recordActivity('fluency', { stars: 1, id: story.id });
        sfx.win();
        setMsg('🎉 Ritmik okuma tamam! ⭐ +1');
        void speak('Gözlerin çok güzel takip etti! Bir yıldız kazandın.', { pitch: 1.15 });
        return;
      }
      setActive(i);
      // Uzun kelimelerde biraz daha beklenir (hece sayısına göre)
      const wait = base * (0.65 + 0.2 * words[i].syllables.length);
      timer.current = window.setTimeout(() => stepTo(i + 1), wait);
    };
    stepTo(0);
  };

  const readAloud = async () => {
    if (listening) {
      handle.current?.stop();
      return;
    }
    stopRun();
    setMsg('🎤 Dinliyorum… metni baştan sesli oku.');
    setListening(true);
    const h = listenOnce(25000);
    handle.current = h;
    try {
      const alts = await h.result;
      const r = evaluateReading(story.sentences.join(' '), alts);
      setWordStates(r.wordHits);
      if (r.score >= 0.6) {
        recordActivity('fluency', { stars: 3, id: story.id });
        sfx.fanfare();
        confettiBurst();
        setMsg(`🌟 Akıcı Okuma Yıldızı! Kelimelerin ${Math.round(r.score * 100)}% kadarını doğru okudun. ⭐ +3`);
        void speak('Akıcı Okuma Yıldızı kazandın! Üç yıldız!', { pitch: 1.15 });
      } else {
        sfx.wrong();
        setMsg('Biraz daha yavaş ve tane tane okuyalım. Kırmızı kelimelere bir daha bak.');
        void speak('Güzel deneme! Kırmızı kelimelere bir daha bakıp tekrar oku.');
      }
    } catch (err) {
      setMsg(recognitionErrorMessage(err instanceof RecognitionError ? err.kind : 'other'));
    } finally {
      setListening(false);
      handle.current = null;
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <select
          value={idx}
          onChange={(e) => {
            stopRun();
            setWordStates(undefined);
            setMsg('');
            setIdx(Number(e.target.value));
          }}
          className="rounded-2xl border-2 border-orange-200 bg-white px-3 py-2 text-lg font-bold"
          aria-label="Metin seç"
        >
          {texts.map((t, i) => (
            <option key={t.id} value={i}>
              📖 {t.title}
            </option>
          ))}
        </select>
        <div className="flex gap-1 rounded-full bg-orange-100 p-1" role="radiogroup" aria-label="Okuma hızı">
          {SPEEDS.map((s) => (
            <button
              key={s.id}
              role="radio"
              aria-checked={speed === s.id}
              onClick={() => {
                setSpeed(s.id);
                void speak(s.label);
              }}
              className={`rounded-full px-3 py-1.5 text-lg font-bold ${speed === s.id ? 'bg-white text-orange-700 shadow' : 'text-orange-600'}`}
              title={s.label}
            >
              {s.emoji} <span className="hidden sm:inline">{s.label}</span>
            </button>
          ))}
        </div>
        <div className="ml-auto">
          <SyllableToggle on={colored} onChange={setColored} />
        </div>
      </div>

      <div className="rounded-3xl bg-white p-4 shadow ring-2 ring-orange-100 sm:p-6" data-karaoke>
        <ReadingText sentences={story.sentences} colored={colored} activeWord={active} wordStates={wordStates} interactive={!running} />
      </div>
      {msg && (
        <p className="rounded-2xl bg-orange-50 px-4 py-2 text-center text-lg font-bold text-orange-800" aria-live="polite">
          {msg}
        </p>
      )}

      <div className="flex flex-wrap justify-center gap-3">
        <button onClick={running ? stopRun : start} className="btn-primary" style={{ background: COLOR }}>
          {running ? <Square /> : <Play />} {running ? 'Durdur' : 'Ritmik Okumayı Başlat'}
        </button>
        {recognitionSupported() && (
          <button onClick={() => void readAloud()} className={`btn-secondary ${listening ? 'animate-pulse !bg-rose-100' : ''}`}>
            <Mic /> {listening ? 'Bitirdim' : 'Sesli Okuma Testi'}
          </button>
        )}
      </div>
    </div>
  );
}
