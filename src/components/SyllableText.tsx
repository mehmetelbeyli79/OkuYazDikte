import { tokenize } from '../lib/turkish';
import { syllableColor } from '../lib/colors';
import { speakSyllable } from '../lib/speech';

export type WordState = 'ok' | 'miss' | undefined;

interface Props {
  text: string;
  colored: boolean;
  className?: string;
  /** Hece dokununca seslendirilsin mi */
  interactive?: boolean;
  /** Okuma sonucunda kelime kelime vurgulama */
  wordStates?: WordState[];
  onSyllableTap?: (syllable: string) => void;
}

/**
 * Metni hecelerine ayırıp renkli gösterir. Hece rengi metin boyunca kesintisiz döner,
 * böylece komşu heceler hep farklı renktedir. Heceye dokununca yavaşça okunur.
 */
export function SyllableText({ text, colored, className = '', interactive = true, wordStates, onSyllableTap }: Props) {
  let sylIndex = 0;
  let wordIndex = -1;
  return (
    <span className={`inline-flex flex-wrap items-baseline justify-center gap-x-[0.35em] leading-tight ${className}`}>
      {tokenize(text).map((tok, ti) => {
        if (!tok.isWord) {
          const t = tok.text.trim();
          return t ? <span key={ti} className="-ml-[0.3em] text-slate-700">{t}</span> : null;
        }
        wordIndex++;
        const state = wordStates?.[wordIndex];
        return (
          <span
            key={ti}
            className={`inline-flex rounded-xl px-1 transition ${state === 'ok' ? 'bg-green-100 ring-2 ring-green-400' : state === 'miss' ? 'bg-rose-100 ring-2 ring-rose-300' : ''}`}
          >
            {tok.syllables.map((syl, si) => {
              const color = colored ? syllableColor(sylIndex++) : '#1e293b';
              const content = (
                <span style={{ color }} className={colored ? 'font-bold' : 'font-semibold'}>
                  {syl}
                </span>
              );
              return interactive ? (
                <button
                  key={si}
                  type="button"
                  className="rounded-lg px-[0.04em] hover:bg-black/5 active:scale-95"
                  onClick={() => {
                    const clean = syl.replace("'", '');
                    void speakSyllable(clean);
                    onSyllableTap?.(clean);
                  }}
                >
                  {content}
                </button>
              ) : (
                <span key={si}>{content}</span>
              );
            })}
          </span>
        );
      })}
    </span>
  );
}
