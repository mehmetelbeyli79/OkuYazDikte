import { Volume2 } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { sfx } from '../../lib/sfx';
import { speak, stopSpeaking } from '../../lib/speech';
import { shuffle } from '../../lib/turkish';

/** Ortak soru biçimi: hikâye (bilgi / doğru-yanlış / neden) ve dinleme soruları */
export interface QuizItem {
  /** Kısa etiket (Kim/Ne/Nerede? · Doğru mu? · Neden?) */
  tag: string;
  ask: string;
  /** Doğru/Yanlış sorularında değerlendirilecek cümle */
  statement?: string;
  options: { text: string; emoji?: string; say?: string }[];
  answer: number;
  /** Şıkları karıştırma (Doğru/Yanlış) */
  fixedOrder?: boolean;
  /** Resimli büyük şıklar (dinleme) */
  pictures?: boolean;
}

interface Props {
  items: QuizItem[];
  color: string;
  /** İlk denemede doğru bilinen soru sayısı */
  onFinish: (firstTry: number) => void;
}

/**
 * Sesli destekli çoktan seçmeli sorular: soru kökü otomatik okunur; soru ve her şık yanında
 * dinleme düğmesi vardır (henüz akıcı okuyamayan çocuklar için).
 */
export function QuizPanel({ items, color, onFinish }: Props) {
  const [i, setI] = useState(0);
  const [wrong, setWrong] = useState<number[]>([]);
  const [solved, setSolved] = useState(false);
  const firstTry = useRef(0);
  const item = items[i];

  // Şık sırası soru başına bir kez karıştırılır
  const order = useMemo(() => items.map((q) => (q.fixedOrder ? q.options.map((_, k) => k) : shuffle(q.options.map((_, k) => k)))), [items]);

  const readQuestion = () => void speak(item.statement ? `${item.ask} ${item.statement}` : item.ask, { rateFactor: 0.9 });

  useEffect(() => {
    const t = setTimeout(readQuestion, 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i]);
  useEffect(() => () => stopSpeaking(), []);

  const choose = (k: number) => {
    if (solved || wrong.includes(k)) return;
    if (k === item.answer) {
      setSolved(true);
      sfx.correct();
      if (!wrong.length) firstTry.current += 1;
      void speak(wrong.length ? 'Doğru! Aferin.' : 'Harika, ilk denemede doğru!', { pitch: 1.15 });
      setTimeout(() => {
        if (i + 1 >= items.length) onFinish(firstTry.current);
        else {
          setI(i + 1);
          setWrong([]);
          setSolved(false);
        }
      }, 1500);
    } else {
      sfx.wrong();
      setWrong((w) => [...w, k]);
      void speak('Bir daha düşünelim. Hikâyeyi hatırla.', { rateFactor: 0.95 });
    }
  };

  return (
    <div className="space-y-4" data-quiz={i}>
      <div className="flex items-center justify-center gap-2" aria-label={`Soru ${i + 1} / ${items.length}`}>
        {items.map((_, k) => (
          <span key={k} className={`h-3 w-10 rounded-full ${k < i || (k === i && solved) ? 'bg-amber-400' : k === i ? '' : 'bg-slate-200'}`} style={k === i && !solved ? { background: color } : undefined} />
        ))}
      </div>

      <div className="flex items-start gap-3 rounded-3xl bg-white p-4 shadow ring-2 ring-slate-100">
        <button onClick={readQuestion} className="grid h-14 w-14 shrink-0 place-items-center rounded-full text-white shadow-[0_4px_0_rgb(0_0_0/0.2)] active:translate-y-1" style={{ background: color }} aria-label="Soruyu dinle">
          <Volume2 size={30} />
        </button>
        <div className="min-w-0">
          <span className="text-sm font-bold uppercase tracking-wide" style={{ color }}>
            {item.tag}
          </span>
          <p className="text-2xl font-bold text-slate-800">{item.ask}</p>
          {item.statement && <p className="mt-2 rounded-2xl bg-amber-50 px-4 py-2 text-3xl font-bold text-amber-900 ring-2 ring-amber-200">“{item.statement}”</p>}
        </div>
      </div>

      <div className={`grid gap-3 ${item.pictures || item.fixedOrder ? 'grid-cols-2 sm:grid-cols-3' : ''}`}>
        {order[i].map((k) => {
          const o = item.options[k];
          const isWrong = wrong.includes(k);
          const isRight = solved && k === item.answer;
          return (
            <div
              key={k}
              className={`flex items-center gap-2 rounded-3xl p-2 transition ${isRight ? 'bg-emerald-100 ring-4 ring-emerald-400' : isWrong ? 'bg-slate-100 opacity-50' : 'bg-white shadow ring-2 ring-slate-100'} ${
                item.pictures || item.fixedOrder ? 'flex-col' : ''
              }`}
            >
              <button
                onClick={() => choose(k)}
                disabled={isWrong || solved}
                data-option={o.text}
                data-correct={k === item.answer ? '1' : undefined}
                className={`flex min-h-16 flex-1 items-center gap-3 rounded-2xl px-3 py-2 text-left active:scale-[0.98] ${item.pictures || item.fixedOrder ? 'w-full flex-col justify-center text-center' : ''} ${isWrong ? 'animate-shake' : ''}`}
                aria-label={`Şık: ${o.say ?? o.text}`}
              >
                {o.emoji && <span className={item.pictures || item.fixedOrder ? 'text-6xl' : 'text-4xl'}>{o.emoji}</span>}
                <span className="text-2xl font-bold text-slate-800">{o.text}</span>
              </button>
              <button
                onClick={() => void speak(o.say ?? o.text, { rateFactor: 0.85 })}
                className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-sky-500 text-white shadow-[0_3px_0_#0369a1] active:translate-y-0.5"
                aria-label={`Şıkkı dinle: ${o.say ?? o.text}`}
              >
                <Volume2 size={22} />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
