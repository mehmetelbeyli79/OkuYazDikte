import { Play } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { isVowel } from '../data/mebCurriculum';
import { SpeakButton } from '../components/SpeakButton';
import { SyllableText } from '../components/SyllableText';
import { syllableColor } from '../lib/colors';
import { speak, speakLetterSound, speakSyllable } from '../lib/speech';
import { clipKey, hasClip } from '../lib/audioStore';
import { hasBundledLetter } from '../data/bundledSounds';
import { useClipsVersion } from '../hooks/useClips';
import { navigate } from '../hooks/useHashRoute';
import { trUpper } from '../lib/turkish';
import { wordsWithLetter } from '../lib/wordEngine';

interface Props {
  letter: string;
}

/**
 * Sesi hissetme ve hece tablosu.
 * Ünsüz harf: öğrenilen her ünlüyle açık (na) ve kapalı (an) hece.
 * Ünlü harf: öğrenilen her ünsüzle açık (na) ve kapalı (an) hece.
 * Ünsüzler HİÇBİR ZAMAN tek başına seslendirilmez.
 */
export function SyllableTable({ letter }: Props) {
  const { learned, award, settings } = useApp();
  const [active, setActive] = useState<string | null>(null);
  const vowel = isVowel(letter);
  const partners = learned.filter((l) => l !== letter && (vowel ? !isVowel(l) : isVowel(l)));

  const open = partners.map((p) => (vowel ? p + letter : letter + p));
  const closed = partners.map((p) => (vowel ? letter + p : p + letter));
  const examples = wordsWithLetter(learned, letter).slice(0, 8);

  const say = async (syl: string) => {
    setActive(syl);
    award(0, 'syllables');
    await speakSyllable(syl);
    setActive((a) => (a === syl ? null : a));
  };

  const playRow = async (row: string[]) => {
    for (const s of row) {
      setActive(s);
      await speakSyllable(s, { once: true });
      await new Promise((r) => setTimeout(r, 500));
    }
    setActive(null);
  };

  useClipsVersion();
  const recorded = hasClip(clipKey('harf', letter));
  const bundled = hasBundledLetter(letter);

  /** Sesi hisset: harfin sesi (kayıt / ünlü) → hecelerde birleşmesi */
  const feel = async () => {
    await speak(vowel ? 'Dinle ve sen de söyle.' : 'Bu sesi dinle.', { ttsOnly: true });
    await speakLetterSound(letter);
    if (!vowel && open.length) {
      await new Promise((r) => setTimeout(r, 500));
      await speak('Şimdi ünlülerle birleştirelim.', { ttsOnly: true });
      for (const s of open.slice(0, 3)) {
        await speakSyllable(s, { once: true });
        await new Promise((r) => setTimeout(r, 450));
      }
    }
  };

  const Row = ({ title, hint, items, offset }: { title: string; hint: string; items: string[]; offset: number }) => (
    <section className="card">
      <div className="mb-3 flex items-center gap-2">
        <h3 className="text-xl font-bold text-slate-700">{title}</h3>
        <span className="text-sm text-slate-400">{hint}</span>
        <button onClick={() => playRow(items)} className="btn-secondary ml-auto !px-3 !py-2 !text-base" disabled={!items.length}>
          <Play size={18} /> Hepsini oku
        </button>
      </div>
      {items.length ? (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {items.map((s, i) => (
            <button
              key={s}
              onClick={() => say(s)}
              className={`rounded-2xl border-4 py-4 text-4xl font-bold transition active:scale-95 sm:text-5xl ${active === s ? 'scale-105 bg-yellow-100' : 'bg-white'}`}
              style={{ color: settings.syllableColors ? syllableColor(i + offset) : '#1e293b', borderColor: settings.syllableColors ? syllableColor(i + offset) + '55' : '#e2e8f0' }}
            >
              {s}
            </button>
          ))}
        </div>
      ) : (
        <p className="text-lg text-slate-500">Bu hece için bir {vowel ? 'ünsüz' : 'ünlü'} harf daha öğrenmeliyiz.</p>
      )}
    </section>
  );

  return (
    <div className="space-y-4">
      <section className="card flex flex-wrap items-center gap-4">
        <button
          onClick={() => void speakLetterSound(letter)}
          className="grid h-32 w-40 place-items-center rounded-3xl bg-gradient-to-br from-amber-300 to-orange-400 text-7xl font-bold text-white shadow-lg active:scale-95"
          aria-label="Harfin sesini dinle"
        >
          {trUpper(letter)}
          {letter}
        </button>
        <div className="min-w-0 flex-1">
          <h3 className="text-2xl font-bold text-slate-800">Sesi Hisset</h3>
          <p className="text-lg text-slate-600">
            {vowel ? 'Bu bir ünlü (sesli) harf. Ağzını aç ve sesini uzat.' : 'Bu bir ünsüz harf. Sesini dinle, sonra ünlülerle birleştir.'}
          </p>
          {!vowel && !recorded && !bundled && (
            <p className="mt-1 text-sm text-slate-400">
              Büyükler için: Telefon/bilgisayar sesleri ünsüzü tek başına doğru söyleyemez, bu yüzden ses şimdilik hecelerle veriliyor.
              Öğretmenin sınıfta söylediği gibi kaydetmek için{' '}
              <button className="underline" onClick={() => navigate('studyo')}>
                Ses Stüdyosu
              </button>
              .
            </p>
          )}
          {recorded && <p className="mt-1 text-sm font-bold text-green-600">🎙️ Öğretmen/veli sesi kayıtlı</p>}
          {!recorded && bundled && <p className="mt-1 text-sm text-sky-700">📦 Gerçek insan sesi (Wikimedia Commons, CC BY-SA)</p>}
        </div>
        <button
          onClick={() => void feel()}
          aria-label="Sesi hisset"
          className="grid h-20 w-20 shrink-0 place-items-center rounded-full bg-sky-500 text-4xl text-white shadow-[0_4px_0_#0369a1] active:translate-y-1 active:shadow-none"
        >
          👂
        </button>
      </section>

      <Row title="Açık heceler" hint="(ünsüz + ünlü)" items={open} offset={0} />
      <Row title="Kapalı heceler" hint="(ünlü + ünsüz)" items={closed} offset={3} />

      {examples.length > 0 && (
        <section className="card">
          <h3 className="mb-3 text-xl font-bold text-slate-700">Bu harfle kelimeler</h3>
          <div className="flex flex-wrap gap-3">
            {examples.map((w) => (
              <div key={w.text} className="flex items-center gap-2 rounded-2xl bg-slate-50 px-3 py-2">
                {w.emoji && <span className="text-3xl">{w.emoji}</span>}
                <SyllableText text={w.text} colored={settings.syllableColors} className="text-4xl" />
                <SpeakButton text={w.text} size="sm" />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
