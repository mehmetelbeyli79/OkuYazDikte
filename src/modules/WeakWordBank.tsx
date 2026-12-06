import { Check, Mic, Volume2, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { TopBar } from '../components/TopBar';
import { SyllableText } from '../components/SyllableText';
import { useSpeakOnMount } from '../hooks/useSpeakOnMount';
import { celebrate, confettiBurst } from '../lib/celebrate';
import { sfx } from '../lib/sfx';
import {
  listenOnce,
  recognitionErrorMessage,
  recognitionSupported,
  RecognitionError,
  speak,
  speakSequence,
  stopSpeaking,
  type ListenHandle,
} from '../lib/speech';
import { evaluateReading, syllabify, tokenize } from '../lib/turkish';

/**
 * HATA KUMBARASI — okuma, dikte ve oyunlarda zorlanılan kelimeler burada birikir.
 * "Çalış": kelime hece hece dinlenir, sonra çocuk sesli okur. 3 kez üst üste doğru okununca
 * "Öğrenildi!" kutlamasıyla kumbaradan çıkar ve +15 ⭐ verir.
 */

const INSTRUCTION = 'Hata Kumbarası. Zorlandığın kelimeler burada birikiyor. Bir kelimeye dokun, hece hece dinle ve sesli oku. Üç kez üst üste doğru okursan kelime kumbaradan çıkar ve on beş yıldız kazanırsın!';

export function WeakWordBank() {
  const { weak, progress } = useApp();
  const [study, setStudy] = useState<string | null>(null);
  useSpeakOnMount(INSTRUCTION);

  return (
    <>
      <TopBar title="Hata Kumbarası" emoji="🏺" instruction={INSTRUCTION} color="#db2777" />
      <div className="page space-y-4">
        <div className="flex flex-wrap items-center gap-4 rounded-3xl bg-gradient-to-r from-pink-200 to-rose-200 p-4 shadow">
          <ClayJar count={weak.length} />
          <div className="flex-1">
            <p className="text-2xl font-bold text-rose-900">{weak.length ? `Kumbarada ${weak.length} kelime var` : 'Kumbaran bomboş! 🎉'}</p>
            <p className="text-rose-800">Her kelimeyi 3 kez üst üste doğru oku: kumbaradan çıksın, sen +15 ⭐ kazan!</p>
          </div>
          <span className="rounded-full bg-white/80 px-4 py-2 text-lg font-bold text-rose-700">🏅 Temizlenen: {progress.extra.weakCleared}</span>
        </div>

        {weak.length === 0 ? (
          <p className="card text-center text-xl text-slate-600">Zorlandığın kelime yok. Okuma, dikte ve oyunlarda hata yaptığın kelimeler buraya gelir.</p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {weak.map((w) => {
              const streak = progress.extra.kumbara[w] ?? 0;
              return (
                <button
                  key={w}
                  onClick={() => {
                    sfx.correct();
                    setStudy(w);
                  }}
                  data-weak={w}
                  className="card flex flex-col items-center gap-2 text-center transition active:scale-95"
                >
                  <span className="text-3xl font-bold text-slate-800">{w}</span>
                  <span className="flex gap-1" aria-label={`${streak} / 3 doğru`}>
                    {[0, 1, 2].map((k) => (
                      <span key={k} className={`h-4 w-4 rounded-full ${k < streak ? 'bg-emerald-500' : 'bg-slate-200'}`} />
                    ))}
                  </span>
                  <span className="rounded-full bg-rose-500 px-4 py-1 font-bold text-white">Çalış</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
      {study && <StudyModal word={study} onClose={() => setStudy(null)} />}
    </>
  );
}

function StudyModal({ word, onClose }: { word: string; onClose: () => void }) {
  const { settings, kumbaraAttempt, progress } = useApp();
  const [streak, setStreak] = useState(progress.extra.kumbara[word] ?? 0);
  const [phase, setPhase] = useState<'idle' | 'listening' | 'ok' | 'miss' | 'cleared'>('idle');
  const [msg, setMsg] = useState('');
  const handle = useRef<ListenHandle | null>(null);
  const supported = recognitionSupported();

  const syllables = tokenize(word).filter((t) => t.isWord).flatMap((t) => syllabify(t.text.replace(/'/g, '')));
  const listenSyllables = async () => {
    await speakSequence(syllables, 400, { rateFactor: 0.65 });
    await speak(word, { rateFactor: 0.8 });
  };

  useEffect(() => {
    const t = setTimeout(() => void listenSyllables(), 300);
    return () => {
      clearTimeout(t);
      handle.current?.stop();
      stopSpeaking();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [word]);

  const result = (ok: boolean) => {
    const r = kumbaraAttempt(word, ok);
    setStreak(r.streak);
    if (r.cleared) {
      setPhase('cleared');
      sfx.fanfare();
      confettiBurst();
      void speak(`Öğrenildi! ${word} kelimesi kumbaradan çıktı. On beş yıldız kazandın!`, { pitch: 1.15 });
    } else if (ok) {
      setPhase('ok');
      sfx.correct();
      void speak(`${celebrate()} ${3 - r.streak} kez daha!`);
    } else {
      setPhase('miss');
      sfx.wrong();
      void speak('Bir daha deneyelim. Önce hece hece dinle.').then(listenSyllables);
    }
  };

  const readAloud = async () => {
    if (phase === 'listening') {
      handle.current?.stop();
      return;
    }
    stopSpeaking();
    setPhase('listening');
    setMsg('');
    const h = listenOnce(/\s/.test(word) ? 10000 : 6000);
    handle.current = h;
    try {
      const alts = await h.result;
      result(evaluateReading(word, alts).passed);
    } catch (err) {
      setPhase('idle');
      setMsg(recognitionErrorMessage(err instanceof RecognitionError ? err.kind : 'other'));
    } finally {
      handle.current = null;
    }
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/50 p-3 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Kelime çalış">
      <div className="w-full max-w-lg animate-bounce-in space-y-4 rounded-[2rem] bg-white p-5 text-center shadow-2xl ring-8 ring-pink-200">
        <div className="flex items-center justify-between">
          <span className="flex gap-1.5" aria-label={`${streak} / 3`}>
            {[0, 1, 2].map((k) => (
              <span key={k} className={`grid h-8 w-8 place-items-center rounded-full text-lg ${k < streak ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-300'}`}>
                ★
              </span>
            ))}
          </span>
          <button onClick={onClose} className="grid h-11 w-11 place-items-center rounded-2xl bg-slate-100 text-slate-500" aria-label="Kapat">
            <X />
          </button>
        </div>

        {phase === 'cleared' ? (
          <div className="space-y-3 py-4">
            <p className="text-6xl">🏺✨</p>
            <p className="text-4xl font-bold text-emerald-600">Öğrenildi!</p>
            <p className="text-2xl font-bold text-slate-700">{word}</p>
            <p className="mx-auto w-fit rounded-full bg-amber-100 px-5 py-2 text-3xl font-bold text-amber-700">⭐ +15</p>
            <button onClick={onClose} className="btn-primary mx-auto">
              Harika! 🎉
            </button>
          </div>
        ) : (
          <>
            <div className="rounded-3xl bg-pink-50 p-5">
              <SyllableText text={word} colored={settings.syllableColors} className="text-5xl sm:text-6xl" />
            </div>
            <button onClick={() => void listenSyllables()} className="btn-secondary mx-auto">
              <Volume2 /> Hece hece dinle
            </button>
            {supported ? (
              <button
                onClick={() => void readAloud()}
                className={`mx-auto flex items-center gap-2 rounded-full px-8 py-4 text-2xl font-bold text-white shadow-[0_6px_0_#9d174d] active:translate-y-1 active:shadow-none ${phase === 'listening' ? 'animate-pulse bg-rose-600' : 'bg-pink-500'}`}
              >
                <Mic size={30} /> {phase === 'listening' ? 'Dinliyorum… (bitince dokun)' : 'Sesli Oku'}
              </button>
            ) : (
              <div className="space-y-2">
                <p className="text-slate-600">Kelimeyi yüksek sesle oku. Büyüğün dinlesin ve seçsin:</p>
                <div className="flex justify-center gap-3">
                  <button onClick={() => result(true)} className="btn-primary !bg-emerald-500">
                    <Check /> Doğru okudu
                  </button>
                  <button onClick={() => result(false)} className="btn-secondary">
                    <X /> Tekrar
                  </button>
                </div>
              </div>
            )}
            {phase === 'ok' && <p className="text-xl font-bold text-emerald-600">✅ Doğru! {3 - streak} kez daha.</p>}
            {phase === 'miss' && <p className="text-xl font-bold text-rose-600">Neredeyse! Hece hece dinleyip tekrar dene.</p>}
            {msg && <p className="text-lg text-slate-600">{msg}</p>}
          </>
        )}
      </div>
    </div>
  );
}

/** Geleneksel toprak (testi) kumbara: para deliği, desen şeridi ve üstünde süzülen yıldız */
function ClayJar({ count }: { count: number }) {
  return (
    <svg viewBox="0 0 120 100" className="h-24 w-28 drop-shadow" aria-hidden>
      <ellipse cx="60" cy="94" rx="30" ry="4" fill="#9f1239" opacity="0.2" />
      <path d="M44 22 C44 16 76 16 76 22 C98 30 104 56 94 76 C88 88 76 92 60 92 C44 92 32 88 26 76 C16 56 22 30 44 22 Z" fill="#ea8a54" stroke="#9a3412" strokeWidth="2.5" />
      <ellipse cx="60" cy="21" rx="16" ry="5" fill="#c2410c" stroke="#9a3412" strokeWidth="2" />
      <rect x="51" y="19" width="18" height="4" rx="2" fill="#431407" />
      <path d="M26 52 Q60 62 94 52" stroke="#fde68a" strokeWidth="5" fill="none" />
      <path d="M26 52 Q60 62 94 52" stroke="#0e7490" strokeWidth="2" fill="none" strokeDasharray="4 4" />
      <path d="M34 34 Q40 28 48 27" stroke="#fff" strokeWidth="3.5" fill="none" strokeLinecap="round" opacity="0.6" />
      <text x="60" y="82" textAnchor="middle" fontSize="20" fontWeight="bold" fill="#7c2d12">
        {count}
      </text>
      {count > 0 && (
        <g className="animate-float">
          <circle cx="60" cy="8" r="7" fill="#fbbf24" stroke="#b45309" strokeWidth="2" />
          <text x="60" y="11.5" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#92400e">
            ★
          </text>
        </g>
      )}
    </svg>
  );
}
