import { Download, FileAudio, Mic, Play, Sparkles, Square, Trash2, Upload } from 'lucide-react';
import { useRef, useState, type ChangeEvent } from 'react';
import { useApp } from '../context/AppContext';
import { LETTER_GROUPS, VOWELS, isVowel } from '../data/mebCurriculum';
import { TopBar } from '../components/TopBar';
import { useClipsVersion } from '../hooks/useClips';
import { useRecorder } from '../hooks/useRecorder';
import { hasBundledLetter } from '../data/bundledSounds';
import { clipCount, clipKey, deleteClip, exportClips, hasClip, importClips, putClip } from '../lib/audioStore';
import { DEFAULT_TTS_MODEL, generateClip, letterSoundPrompt, textPrompt } from '../lib/geminiTts';
import { playClipIfAny, speak, speakLetterSound } from '../lib/speech';
import { trUpper } from '../lib/turkish';

type Tab = 'harf' | 'hece' | 'serbest';

interface RowProps {
  id: string;
  label: string;
  big?: boolean;
  /** Kayıt yokken dinlet */
  fallback: () => void;
  aiPrompt: string;
  rec: ReturnType<typeof useRecorder>;
  /** Uygulamayla gelen hazır ses var mı (Wikimedia, CC BY-SA) */
  bundled?: boolean;
}

function ClipRow({ id, label, big, fallback, aiPrompt, rec, bundled }: RowProps) {
  const { settings } = useApp();
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const recorded = hasClip(id);
  const isRec = rec.active === id;
  const apiKey = settings.analyzer.apiKey;

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (f && f.type.startsWith('audio/')) await putClip(id, f);
  };

  const ai = async () => {
    if (!apiKey) return;
    setBusy(true);
    setErr('');
    try {
      const blob = await generateClip(aiPrompt, apiKey, settings.ttsModel || DEFAULT_TTS_MODEL);
      await putClip(id, blob);
      await playClipIfAny(id);
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  const btn = 'grid h-11 w-11 place-items-center rounded-xl transition active:scale-95 disabled:opacity-40';
  return (
    <div className={`flex flex-col gap-2 rounded-2xl p-3 ring-2 ${recorded ? 'bg-green-50 ring-green-300' : 'bg-white ring-slate-200'}`}>
      <div className="flex items-center justify-between gap-2">
        <span className={`${big ? 'text-4xl' : 'text-2xl'} font-bold text-slate-800`}>{label}</span>
        <span
          className={`rounded-full px-2 py-0.5 text-xs font-bold ${recorded ? 'bg-green-200 text-green-800' : bundled ? 'bg-sky-100 text-sky-800' : 'bg-slate-100 text-slate-500'}`}
          title={bundled && !recorded ? 'Uygulamayla gelen insan sesi (Wikimedia Commons, CC BY-SA 3.0)' : undefined}
        >
          {recorded ? '🎙️ Kayıtlı' : bundled ? '📦 Hazır ses' : 'Otomatik'}
        </span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        <button
          onClick={() => (isRec ? rec.stop() : rec.start(id, (b) => void putClip(id, b).then(() => playClipIfAny(id))))}
          className={`${btn} ${isRec ? 'animate-pulse-ring bg-rose-600 text-white' : 'bg-rose-100 text-rose-700'}`}
          aria-label={isRec ? 'Kaydı durdur' : 'Kaydet'}
          title={isRec ? 'Durdur' : 'Kaydet (en fazla 4 sn)'}
        >
          {isRec ? <Square size={20} fill="white" /> : <Mic size={22} />}
        </button>
        <button onClick={() => (recorded ? void playClipIfAny(id) : fallback())} className={`${btn} bg-sky-100 text-sky-700`} aria-label="Dinle" title="Dinle">
          <Play size={22} />
        </button>
        <button onClick={() => fileRef.current?.click()} className={`${btn} bg-slate-100 text-slate-600`} aria-label="Ses dosyası yükle" title="Ses dosyası yükle">
          <FileAudio size={22} />
        </button>
        {apiKey && (
          <button onClick={ai} disabled={busy} className={`${btn} bg-violet-100 text-violet-700`} aria-label="Yapay zekâ ile üret" title="Yapay zekâ ile üret (deneysel)">
            <Sparkles size={22} className={busy ? 'animate-spin' : ''} />
          </button>
        )}
        {recorded && (
          <button onClick={() => void deleteClip(id)} className={`${btn} bg-slate-100 text-slate-500`} aria-label="Kaydı sil" title="Kaydı sil">
            <Trash2 size={20} />
          </button>
        )}
      </div>
      {err && <p className="text-xs text-rose-600">{err}</p>}
      <input ref={fileRef} type="file" accept="audio/*" className="hidden" onChange={onFile} />
    </div>
  );
}

export function VoiceStudio() {
  useClipsVersion();
  const rec = useRecorder(4000);
  const [tab, setTab] = useState<Tab>('harf');
  const [hLetter, setHLetter] = useState('n');
  const [free, setFree] = useState('');
  const [freeList, setFreeList] = useState<string[]>([]);
  const [msg, setMsg] = useState('');
  const importRef = useRef<HTMLInputElement>(null);

  const syllablesOf = (l: string) => {
    if (isVowel(l)) return [];
    return VOWELS.flatMap((v) => [l + v, v + l]);
  };

  const doExport = async () => {
    const blob = await exportClips();
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'okuyaz-ses-paketi.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };

  const doImport = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    try {
      const n = await importClips(f);
      setMsg(`${n} ses kaydı yüklendi.`);
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Dosya okunamadı.');
    }
  };

  return (
    <>
      <TopBar title="Ses Stüdyosu (Büyükler İçin)" emoji="🎙️" color="#be123c" />
      <div className="page space-y-4">
        <section className="card space-y-2 text-slate-700">
          <p className="text-lg">
            Harflerin sesini <b>öğretmeninizin sınıfta söylediği gibi</b> kaydedin. Uygulama bu kayıtları tüm oyunlarda kullanır.
          </p>
          <ul className="list-disc space-y-1 pl-6 text-base text-slate-600">
            <li>
              Ünsüzlerde harfin <b>adını</b> ("ne", "te", "be") değil, <b>sesini</b> söyleyin: uzayabilen seslerde <i>"nnn", "mmm", "sss"</i>; patlamalı seslerde (t, k, p, b, d, g, c, ç) kısa ve ünlüsüz.
            </li>
            <li>Kayıt düğmesine basın, sesi söyleyin, durdurun (en fazla 4 saniye). Sessiz bir ortamda kaydedin.</li>
            <li>
              <b>📦 Hazır ses</b>: n, m, l, s, ş, z, j, f, h ve tüm ünlüler için uygulamayla gerçek insan sesi gelir (Wikimedia Commons, CC BY-SA 3.0).
              Kendi kaydınız varsa her zaman o çalınır.
            </li>
            <li>
              Patlamalı sesler (t, k, p, b, d, g, c, ç) ile r, y, v, ğ için açık lisanslı hazır kayıt bulunamadı; kayıt yoksa bunlar hecelerle (<i>at … ta</i>) verilir.
              Heceler için de hazır açık kaynak ses seti yok; telefonun Türkçe sesiyle otomatik okunur.
            </li>
          </ul>
          <div className="flex flex-wrap items-center gap-2 pt-2">
            <span className="font-bold">{clipCount()} kayıt</span>
            <button onClick={doExport} className="btn-secondary !py-2 !text-base" disabled={!clipCount()}>
              <Download size={18} /> Ses paketini indir
            </button>
            <button onClick={() => importRef.current?.click()} className="btn-secondary !py-2 !text-base">
              <Upload size={18} /> Ses paketi yükle
            </button>
            <input ref={importRef} type="file" accept="application/json,.json" className="hidden" onChange={doImport} />
            <span className="text-sm text-slate-500">Öğretmen bir kez kaydedip paketi velilerle paylaşabilir.</span>
          </div>
          {msg && <p className="font-bold text-green-700">{msg}</p>}
          {rec.error && <p className="rounded-xl bg-amber-50 p-2 text-amber-800">{rec.error}</p>}
        </section>

        <div className="flex gap-2 rounded-2xl bg-white p-1.5 shadow">
          {(
            [
              ['harf', 'Harf sesleri'],
              ['hece', 'Heceler'],
              ['serbest', 'Kelime / cümle'],
            ] as const
          ).map(([id, label]) => (
            <button key={id} onClick={() => setTab(id)} className={`seg-btn ${tab === id ? 'bg-rose-600 text-white' : 'text-slate-500'}`}>
              {label}
            </button>
          ))}
        </div>

        {tab === 'harf' &&
          LETTER_GROUPS.map((g) => (
            <section key={g.id} className="card">
              <h2 className="mb-3 text-xl font-bold" style={{ color: g.color }}>
                {g.title}
              </h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                {g.letters.map((l) => (
                  <ClipRow
                    key={l}
                    id={clipKey('harf', l)}
                    label={`${trUpper(l)}${l}`}
                    big
                    rec={rec}
                    fallback={() => void speakLetterSound(l)}
                    aiPrompt={letterSoundPrompt(l)}
                    bundled={hasBundledLetter(l)}
                  />
                ))}
              </div>
            </section>
          ))}

        {tab === 'hece' && (
          <section className="card space-y-3">
            <div className="flex flex-wrap gap-2">
              {LETTER_GROUPS.flatMap((g) => g.letters)
                .filter((l) => !isVowel(l))
                .map((l) => (
                  <button
                    key={l}
                    onClick={() => setHLetter(l)}
                    className={`h-12 min-w-12 rounded-xl px-2 text-2xl font-bold ${hLetter === l ? 'bg-rose-600 text-white' : 'bg-slate-100 text-slate-600'}`}
                  >
                    {l}
                  </button>
                ))}
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {syllablesOf(hLetter).map((s) => (
                <ClipRow key={s} id={clipKey('metin', s)} label={s} rec={rec} fallback={() => void speak(s, { ttsOnly: true, rateFactor: 0.7 })} aiPrompt={textPrompt(s)} />
              ))}
            </div>
          </section>
        )}

        {tab === 'serbest' && (
          <section className="card space-y-3">
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                const t = free.trim();
                if (t && !freeList.includes(t)) setFreeList((l) => [t, ...l]);
                setFree('');
              }}
            >
              <input
                value={free}
                onChange={(e) => setFree(e.target.value)}
                placeholder="Ör. anne, Ali at al."
                className="flex-1 rounded-xl border-2 border-slate-200 px-4 py-3 text-xl"
              />
              <button className="btn-primary !py-2">Ekle</button>
            </form>
            <p className="text-sm text-slate-500">Uygulama bu kelime/cümleyi okuyacağı her yerde sizin kaydınızı çalar.</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {freeList.map((t) => (
                <ClipRow key={t} id={clipKey('metin', t)} label={t} rec={rec} fallback={() => void speak(t, { ttsOnly: true })} aiPrompt={textPrompt(t)} />
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
