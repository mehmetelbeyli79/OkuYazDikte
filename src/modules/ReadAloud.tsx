import { ArrowRight, Ear, Mic, Square, ThumbsUp } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { TopBar } from '../components/TopBar';
import { SyllableText, type WordState } from '../components/SyllableText';
import { EmptyLetters } from '../components/EmptyLetters';
import { useSpeakOnMount } from '../hooks/useSpeakOnMount';
import { celebrate } from '../lib/celebrate';
import {
  listenOnce, recognitionErrorMessage, recognitionSupported, RecognitionError,
  speak, speakSequence, type ListenHandle,
} from '../lib/speech';
import { evaluateReading, tokenize, type ReadingResult } from '../lib/turkish';
import { emojiFor, pickTarget, type PracticeKind } from '../lib/wordEngine';

type Phase = 'idle' | 'listening' | 'success' | 'retry' | 'error';
const INSTRUCTION = 'Ekrandaki yazıyı oku. Hazır olunca kırmızı mikrofon düğmesine dokun ve yüksek sesle oku.';

export function ReadAloud() {
  const { learned, settings, award, recordPractice, weak } = useApp();
  const [kind, setKind] = useState<PracticeKind>('kelime');
  const [target, setTarget] = useState<string | null>(() => pickTarget(learned, 'kelime', undefined, weak));
  const [phase, setPhase] = useState<Phase>('idle');
  const [result, setResult] = useState<ReadingResult | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [helping, setHelping] = useState(false);
  const handle = useRef<ListenHandle | null>(null);
  const supported = recognitionSupported();
  useSpeakOnMount(INSTRUCTION);

  useEffect(() => () => handle.current?.stop(), []);

  const next = (k: PracticeKind = kind) => {
    const t = pickTarget(learned, k, target ?? undefined, weak);
    if (!t) {
      void speak('Cümle okumak için biraz daha harf öğrenelim. Şimdilik kelime okuyalım!');
      return;
    }
    handle.current?.stop();
    setKind(k);
    setTarget(t);
    setPhase('idle');
    setResult(null);
    setAttempts(0);
  };

  /** Hece hece seslendirme (yanlış/eksik okumada destek) */
  const readSyllables = async () => {
    if (!target) return;
    setHelping(true);
    const syllables = tokenize(target).filter((t) => t.isWord).flatMap((t) => t.syllables.map((s) => s.replace("'", '').toLocaleLowerCase('tr-TR')));
    await speakSequence(syllables, 550, { rateFactor: 0.65 });
    await speak(target, { rateFactor: 0.8 });
    setHelping(false);
  };

  const success = (r: ReadingResult | null) => {
    setResult(r);
    setPhase('success');
    award(attempts === 0 ? 2 : 1, 'reading');
    if (target) recordPractice(target, attempts === 0);
    celebrate();
  };

  const startListening = async () => {
    if (!target) return;
    setPhase('listening');
    setErrorMsg('');
    const h = listenOnce(kind === 'cumle' ? 10000 : 6000);
    handle.current = h;
    try {
      const alternatives = await h.result;
      const r = evaluateReading(target, alternatives);
      if (r.passed) {
        success(r);
      } else {
        setResult(r);
        setAttempts((a) => a + 1);
        if (attempts === 0) recordPractice(target, false);
        setPhase('retry');
        await speak('Çok yaklaştın! Hadi birlikte hece hece okuyalım.');
        await readSyllables();
        void speak('Şimdi sen dene!');
      }
    } catch (err) {
      const kindErr = err instanceof RecognitionError ? err.kind : 'other';
      if (kindErr === 'aborted') {
        setPhase('idle');
        return;
      }
      setErrorMsg(recognitionErrorMessage(kindErr));
      setPhase('error');
      void speak(kindErr === 'no-speech' ? 'Sesini duyamadım. Bir daha dener misin?' : 'Mikrofonu kullanamadım.');
    } finally {
      handle.current = null;
    }
  };

  if (!target) {
    return (
      <>
        <TopBar title="Sesli Oku" emoji="🎤" color="#0284c7" />
        <div className="page">
          <EmptyLetters />
        </div>
      </>
    );
  }

  const wordStates: WordState[] | undefined =
    result && phase !== 'idle' && kind === 'cumle' ? result.wordHits.map((h) => (h ? 'ok' : 'miss')) : undefined;
  const emoji = kind === 'kelime' ? emojiFor(target) : undefined;

  return (
    <>
      <TopBar title="Sesli Oku" emoji="🎤" instruction={INSTRUCTION} color="#0284c7" />
      <div className="page space-y-4">
        <div className="flex gap-2 rounded-2xl bg-white p-1.5 shadow">
          <button onClick={() => next('kelime')} className={`seg-btn ${kind === 'kelime' ? 'bg-sky-500 text-white' : 'text-slate-500'}`}>
            Kelime oku
          </button>
          <button onClick={() => next('cumle')} className={`seg-btn ${kind === 'cumle' ? 'bg-sky-500 text-white' : 'text-slate-500'}`}>
            Cümle oku
          </button>
        </div>

        <section className={`card flex min-h-[40vh] flex-col items-center justify-center gap-6 text-center ${phase === 'success' ? 'ring-4 ring-green-400' : ''}`}>
          {emoji && <span className="text-7xl">{emoji}</span>}
          <SyllableText
            text={target}
            colored={settings.syllableColors}
            wordStates={wordStates}
            className={kind === 'kelime' ? 'text-7xl sm:text-9xl' : 'text-5xl sm:text-7xl'}
          />

          {supported ? (
            <button
              onClick={phase === 'listening' ? () => handle.current?.stop() : startListening}
              disabled={helping}
              aria-label={phase === 'listening' ? 'Dinlemeyi durdur' : 'Mikrofona oku'}
              className={`grid h-28 w-28 place-items-center rounded-full text-white shadow-[0_6px_0_#9f1239] transition active:translate-y-1 active:shadow-none ${
                phase === 'listening' ? 'animate-pulse-ring bg-rose-600' : 'bg-rose-500'
              }`}
            >
              {phase === 'listening' ? <Square size={44} fill="white" /> : <Mic size={56} />}
            </button>
          ) : (
            <div className="max-w-lg space-y-3">
              <p className="rounded-2xl bg-amber-50 p-4 text-lg text-amber-800">{recognitionErrorMessage('unsupported')}</p>
              <button onClick={() => success(null)} className="btn-primary !bg-green-600 !shadow-[0_5px_0_#15803d]" disabled={phase === 'success'}>
                <ThumbsUp /> Okudum! (Büyüğüm dinledi)
              </button>
            </div>
          )}
          {phase === 'listening' && <p className="text-xl font-bold text-rose-600">Seni dinliyorum…</p>}
        </section>

        {phase === 'success' && (
          <div className="card flex flex-wrap items-center justify-center gap-4 bg-green-50 text-center">
            <span className="text-4xl">{attempts === 0 ? '⭐⭐' : '⭐'}</span>
            <span className="text-2xl font-bold text-green-700">Harika okudun!</span>
            {result?.heard && <span className="text-slate-500">Duyduğum: “{result.heard}”</span>}
          </div>
        )}
        {phase === 'retry' && (
          <div className="card space-y-2 bg-amber-50 text-center">
            <p className="text-2xl font-bold text-amber-700">Çok yaklaştın! Bir daha deneyelim. 💪</p>
            {result?.heard && <p className="text-slate-500">Duyduğum: “{result.heard}”</p>}
            {attempts >= 3 && (
              <button onClick={() => success(result)} className="btn-secondary">
                <ThumbsUp /> Büyüğüm doğru okuduğumu söyledi
              </button>
            )}
          </div>
        )}
        {phase === 'error' && (
          <div className="card space-y-3 bg-rose-50 text-center">
            <p className="text-lg text-rose-700">{errorMsg}</p>
            <button onClick={() => success(null)} className="btn-secondary">
              <ThumbsUp /> Okudum! (Büyüğüm dinledi)
            </button>
          </div>
        )}

        <div className="flex flex-wrap justify-center gap-3">
          <button onClick={readSyllables} className="btn-secondary" disabled={helping || phase === 'listening'}>
            <Ear /> Hece hece dinle
          </button>
          <button onClick={() => next()} className="btn-primary" disabled={phase === 'listening'}>
            {phase === 'success' ? 'Sıradaki' : 'Başka'} <ArrowRight />
          </button>
        </div>
      </div>
    </>
  );
}
