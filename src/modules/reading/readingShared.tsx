import { useState } from 'react';
import { usesOnly } from '../../data/mebCurriculum';
import type { Story, StoryQuestion } from '../../data/storiesAndListening';
import { syllableColor } from '../../lib/colors';
import { speak } from '../../lib/speech';
import { tokenize } from '../../lib/turkish';
import type { QuizItem } from './QuizPanel';

/** Hikâyenin tüm okunan parçaları (başlık, cümleler, şıklar) öğrenilen harflerle mi? */
export function storyUnlocked(s: Story, learned: string[]): boolean {
  const parts = [s.title, ...s.sentences, ...s.questions.flatMap((q) => (q.kind === 'dy' ? [q.statement] : q.options.map((o) => o.text)))];
  return parts.every((p) => usesOnly(p, learned));
}

const TAGS: Record<StoryQuestion['kind'], string> = { bilgi: 'Kim? Ne? Nerede?', dy: 'Doğru mu, yanlış mı?', neden: 'Neden? Ne oldu?' };

export function storyQuiz(s: Story): QuizItem[] {
  return s.questions.map((q) =>
    q.kind === 'dy'
      ? {
          tag: TAGS.dy,
          ask: q.ask,
          statement: q.statement,
          options: [
            { text: 'Doğru', emoji: '✅' },
            { text: 'Yanlış', emoji: '❌' },
          ],
          answer: q.answer ? 0 : 1,
          fixedOrder: true,
        }
      : { tag: TAGS[q.kind], ask: q.ask, options: q.options, answer: q.answer },
  );
}

/**
 * Okuma metni: her kelime ayrı düğmedir (Anında Kelime Yardımcısı: dokununca tek başına yavaşça okunur).
 * Renkli hece desteği açıksa heceler dönüşümlü renklerle gösterilir. `active` karaoke vurgusu içindir.
 */
/** Kelimeleri, ardından gelen noktalama ile tek parça yapar (boşluk/satır kayması olmasın) */
function groupTokens(s: string) {
  const out: { tok: ReturnType<typeof tokenize>[number] | null; punct: string }[] = [];
  for (const tok of tokenize(s)) {
    if (tok.isWord) out.push({ tok, punct: '' });
    else {
      const t = tok.text.trim();
      if (!t) continue;
      const last = out[out.length - 1];
      if (last) last.punct += t;
      else out.push({ tok: null, punct: t });
    }
  }
  return out;
}

export function ReadingText({
  sentences,
  colored,
  activeWord = -1,
  activeSentence = -1,
  wordStates,
  className = 'text-3xl sm:text-4xl',
  interactive = true,
}: {
  sentences: string[];
  colored: boolean;
  activeWord?: number;
  activeSentence?: number;
  wordStates?: (boolean | undefined)[];
  className?: string;
  interactive?: boolean;
}) {
  const [tapped, setTapped] = useState(-1);
  let wordIndex = -1;
  let syl = 0;
  return (
    <div className={`space-y-3 leading-snug ${className}`}>
      {sentences.map((s, si) => (
        <p key={si} className={`flex flex-wrap items-baseline gap-x-[0.3em] gap-y-1 rounded-2xl px-2 transition ${si === activeSentence ? 'bg-amber-100 ring-2 ring-amber-300' : ''}`}>
          {groupTokens(s).map(({ tok, punct }, ti) => {
            if (!tok) {
              return (
                <span key={ti} className="font-bold text-slate-600">
                  {punct}
                </span>
              );
            }
            wordIndex++;
            const wi = wordIndex;
            const isActive = wi === activeWord;
            const st = wordStates?.[wi];
            const inner = tok.syllables.map((sy, k) => (
              <span key={k} style={{ color: isActive ? '#fff' : colored ? syllableColor(syl++) : '#1e293b' }}>
                {sy}
              </span>
            ));
            const cls = `rounded-xl px-1 font-bold transition ${
              isActive ? 'scale-110 bg-orange-500 shadow-[0_0_18px_rgb(249_115_22/0.7)]' : st === true ? 'bg-emerald-100 ring-2 ring-emerald-400' : st === false ? 'bg-rose-100 ring-2 ring-rose-300' : tapped === wi ? 'bg-sky-100 ring-2 ring-sky-300' : ''
            }`;
            const word = interactive ? (
              <button
                type="button"
                className={`${cls} hover:bg-black/5 active:scale-95`}
                data-word-btn={tok.text}
                onClick={() => {
                  setTapped(wi);
                  void speak(tok.text.replace(/'/g, ''), { rateFactor: 0.6 });
                }}
                aria-label={`Kelime: ${tok.text}`}
              >
                {inner}
              </button>
            ) : (
              <span className={cls} data-k={wi}>
                {inner}
              </span>
            );
            return (
              <span key={ti} className="inline-flex items-baseline whitespace-nowrap">
                {word}
                {punct && <span className="font-bold text-slate-600">{punct}</span>}
              </span>
            );
          })}
        </p>
      ))}
    </div>
  );
}

/** Renkli hece aç/kapa anahtarı */
export function SyllableToggle({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!on)}
      role="switch"
      aria-checked={on}
      className={`flex items-center gap-2 rounded-full px-3 py-2 text-base font-bold shadow ring-2 ${on ? 'bg-white ring-violet-300' : 'bg-slate-100 ring-slate-200'}`}
    >
      <span className={`relative h-6 w-11 rounded-full transition ${on ? 'bg-violet-500' : 'bg-slate-300'}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${on ? 'left-5' : 'left-0.5'}`} />
      </span>
      <span>
        <span style={{ color: on ? syllableColor(0) : undefined }}>Renk</span>
        <span style={{ color: on ? syllableColor(1) : undefined }}>li </span>
        <span style={{ color: on ? syllableColor(2) : undefined }}>He</span>
        <span style={{ color: on ? syllableColor(3) : undefined }}>ce</span>
      </span>
    </button>
  );
}

/** Sonuç kartı */
export function ResultCard({ title, stars, detail, onBack, onAgain, color }: { title: string; stars: number; detail: string; onBack: () => void; onAgain?: () => void; color: string }) {
  return (
    <div className="flex flex-col items-center gap-3 py-6 text-center">
      <p className="text-6xl">🏆</p>
      <h3 className="text-3xl font-bold text-slate-800">{title}</h3>
      <p className="rounded-full bg-amber-100 px-5 py-2 text-3xl font-bold text-amber-700">⭐ +{stars}</p>
      <p className="text-lg text-slate-600">{detail}</p>
      <div className="flex flex-wrap justify-center gap-3">
        <button onClick={onBack} className="btn-secondary">
          ◀ Listeye dön
        </button>
        {onAgain && (
          <button onClick={onAgain} className="btn-primary" style={{ background: color }}>
            🔁 Tekrar
          </button>
        )}
      </div>
    </div>
  );
}

