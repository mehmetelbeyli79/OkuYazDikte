import { ArrowRight, Check, Ear, Eye, EyeOff, Loader2, Pencil, RotateCcw, RotateCw, Send, Sparkles, UserCheck, Volume2 } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { useApp } from '../context/AppContext';
import { TopBar } from '../components/TopBar';
import { CameraCapture } from '../components/CameraCapture';
import { EmptyLetters } from '../components/EmptyLetters';
import { AlignmentView, MistakeList } from '../components/DictationResultView';
import { useSpeakOnMount } from '../hooks/useSpeakOnMount';
import { navigate } from '../hooks/useHashRoute';
import { gradeDictation, OCR_TRUST, prepareImage, transcribeHandwriting, type DictationResult, type PreparedImage, type Transcription, type TranscriptionEngine } from '../lib/handwriting';
import { warmUpOcr } from '../lib/ocr';
import { celebrate } from '../lib/celebrate';
import { speak, speakSequence } from '../lib/speech';
import { tokenize } from '../lib/turkish';
import { pickTarget, type PracticeKind } from '../lib/wordEngine';

type Step = 'listen' | 'photo' | 'manual' | 'analyzing' | 'result' | 'error';
const INSTRUCTION = 'Dikte zamanı! Dinle düğmesine bas, duyduğunu defterine kurşun kalemle yaz. Bitince fotoğrafını çekelim.';

export function Dictation() {
  const { learned, settings, award, recordPractice, weak } = useApp();
  const provider = settings.analyzer.provider;
  const usesDeviceOcr = provider === 'otomatik' && !settings.analyzer.apiKey && !settings.analyzer.proxyUrl;
  const [kind, setKind] = useState<PracticeKind>('kelime');
  const [target, setTarget] = useState<string | null>(() => pickTarget(learned, 'kelime', undefined, weak));
  const [step, setStep] = useState<Step>('listen');
  const [reveal, setReveal] = useState(false);
  const [photo, setPhoto] = useState<Blob | null>(null);
  const [rotation, setRotation] = useState(0);
  const [preview, setPreview] = useState<PreparedImage | null>(null);
  const [result, setResult] = useState<DictationResult | null>(null);
  const [manualText, setManualText] = useState('');
  const [editing, setEditing] = useState(false);
  const [engine, setEngine] = useState<TranscriptionEngine>('buyuk');
  const [confidence, setConfidence] = useState<number | undefined>();
  /** Otomatik okuma emin değil → büyüğün onayı istenir */
  const [unsure, setUnsure] = useState(false);
  const [awarded, setAwarded] = useState(0);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  useSpeakOnMount(INSTRUCTION);

  // Döndürme değişince önizlemeyi yeniden hazırla
  useEffect(() => {
    if (!photo) {
      setPreview(null);
      return;
    }
    let alive = true;
    prepareImage(photo, rotation)
      .then((p) => alive && setPreview(p))
      .catch(() => {
        if (!alive) return;
        setError('Fotoğraf açılamadı. Başka bir fotoğraf deneyelim.');
        setStep('error');
      });
    return () => {
      alive = false;
    };
  }, [photo, rotation]);

  if (!target) {
    return (
      <>
        <TopBar title="Dikte" emoji="📷" color="#7c3aed" />
        <div className="page">
          <EmptyLetters />
        </div>
      </>
    );
  }

  const words = () => tokenize(target).filter((t) => t.isWord);

  const dictate = async () => {
    if (kind === 'kelime') {
      await speak(target, { rateFactor: 0.75 });
    } else {
      // Cümle: önce bütün, sonra kelime kelime yavaşça
      await speak(target, { rateFactor: 0.8 });
      await new Promise((r) => setTimeout(r, 700));
      await speakSequence(words().map((t) => t.text), 900, { rateFactor: 0.7 });
    }
  };

  const dictateSyllables = () =>
    speakSequence(words().flatMap((t) => t.syllables.map((s) => s.replace("'", '').toLocaleLowerCase('tr-TR'))), 500, { rateFactor: 0.65 });

  const newTarget = (k: PracticeKind = kind) => {
    const t = pickTarget(learned, k, target, weak);
    if (!t) {
      void speak('Cümle yazmak için biraz daha harf öğrenelim. Şimdilik kelime yazalım!');
      return;
    }
    setKind(k);
    setTarget(t);
    resetAttempt();
  };

  const resetAttempt = () => {
    setStep('listen');
    setReveal(false);
    setPhoto(null);
    setRotation(0);
    setResult(null);
    setManualText('');
    setEditing(false);
    setUnsure(false);
    setAwarded(0);
  };

  const finish = (r: DictationResult, tr: Pick<Transcription, 'engine' | 'confidence'>) => {
    const eng = tr.engine ?? 'buyuk';
    // Cihaz üstü OCR çocuk yazısında yanılabilir: hata bulduysa ya da güveni düşükse önce büyüğe sor,
    // çocuğa "yanlış" demeden önce.
    const doubt = eng === 'cihaz' && !r.unreadable && (!r.isCorrect || (tr.confidence ?? 0) < OCR_TRUST);
    setResult(r);
    setEngine(eng);
    setConfidence(tr.confidence);
    setUnsure(doubt);
    setStep('result');
    setEditing(doubt);
    if (doubt) setManualText(r.written);
    const stars = Math.max(1, r.stars);
    award(stars, 'dictation');
    setAwarded(stars);
    recordPractice(target, r.isCorrect);
    if (r.isCorrect) celebrate();
    void speak(doubt ? 'Defterini okudum ama bazı harflerden emin olamadım. Büyüğün bir baksın, birlikte kontrol edelim.' : r.feedbackMessage);
  };

  const analyze = async () => {
    if (provider === 'manual' || !preview) {
      setStep('manual');
      void speak('Şimdi büyüğün, defterinde ne yazdığına baksın.');
      return;
    }
    setStep('analyzing');
    setProgress(0);
    void speak('Defterine bakıyorum…');
    try {
      const tr = await transcribeHandwriting(preview, settings.analyzer, learned, target, setProgress);
      finish(gradeDictation(target, tr), tr);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setStep('error');
    }
  };

  /** Büyük, çocuğun yazdığını girer / otomatik okumayı düzeltir → anında yeniden hesap */
  const regrade = (text: string, first: boolean) => {
    const tr = { text: text.trim(), uncertain: [], reversed: [], unreadable: !text.trim(), tip: result?.tip };
    const r = gradeDictation(target, tr);
    if (first) finish(r, { engine: 'buyuk' });
    else {
      const wasCorrect = result?.isCorrect;
      setResult(r);
      setEngine('buyuk');
      setUnsure(false);
      setEditing(false);
      // Büyük düzeltince daha çok yıldız hak edildiyse farkı ver
      const stars = Math.max(1, r.stars);
      if (stars > awarded) {
        award(stars - awarded, 'dictation');
        setAwarded(stars);
      }
      if (r.isCorrect && !wasCorrect) celebrate();
      void speak(r.feedbackMessage);
    }
  };

  const STEPS = [
    { id: 1, label: 'Dinle ve yaz', icon: '👂', active: step === 'listen' },
    { id: 2, label: 'Fotoğraf', icon: '📷', active: step === 'photo' },
    { id: 3, label: 'Kontrol', icon: '✨', active: !['listen', 'photo'].includes(step) },
  ];

  const Photo = ({ className = '' }: { className?: string }) =>
    preview ? <img src={preview.dataUrl} alt="Defter fotoğrafı" className={`mx-auto rounded-2xl object-contain shadow ${className}`} /> : null;

  return (
    <>
      <TopBar title="Dikte" emoji="📷" instruction={INSTRUCTION} color="#7c3aed" />
      <div className="page space-y-4">
        <ol className="flex items-center justify-center gap-2">
          {STEPS.map((s, i) => (
            <li key={s.id} className="flex items-center gap-2">
              <span className={`flex items-center gap-1 rounded-full px-3 py-1.5 text-base font-bold sm:text-lg ${s.active ? 'bg-violet-600 text-white' : 'bg-white text-slate-400'}`}>
                <span>{s.icon}</span> <span className="hidden sm:inline">{s.label}</span>
              </span>
              {i < STEPS.length - 1 && <span className="text-slate-300">→</span>}
            </li>
          ))}
        </ol>

        {step === 'listen' && (
          <>
            <div className="flex gap-2 rounded-2xl bg-white p-1.5 shadow">
              <button onClick={() => newTarget('kelime')} className={`seg-btn ${kind === 'kelime' ? 'bg-violet-500 text-white' : 'text-slate-500'}`}>
                Kelime
              </button>
              <button onClick={() => newTarget('cumle')} className={`seg-btn ${kind === 'cumle' ? 'bg-violet-500 text-white' : 'text-slate-500'}`}>
                Cümle
              </button>
            </div>
            <section className="card flex min-h-[38vh] flex-col items-center justify-center gap-6 text-center">
              <button
                onClick={dictate}
                className="grid h-36 w-36 place-items-center rounded-full bg-violet-500 text-white shadow-[0_8px_0_#5b21b6] active:translate-y-1 active:shadow-none"
                aria-label="Dikteyi dinle"
              >
                <Volume2 size={72} />
              </button>
              <p className="text-2xl font-bold text-slate-700">Dinle ve defterine yaz ✏️</p>
              <div className="flex flex-wrap justify-center gap-3">
                <button onClick={dictate} className="btn-secondary">
                  <RotateCcw /> Tekrar dinle
                </button>
                <button onClick={dictateSyllables} className="btn-secondary">
                  <Ear /> Hece hece
                </button>
                <button onClick={() => setReveal((r) => !r)} className="btn-secondary" aria-pressed={reveal}>
                  {reveal ? <EyeOff /> : <Eye />} {reveal ? 'Gizle' : 'Büyüğüm görsün'}
                </button>
              </div>
              {reveal && <p className="rounded-2xl bg-violet-50 px-6 py-3 text-4xl font-bold text-violet-700">{target}</p>}
            </section>
            <div className="flex justify-center gap-3">
              <button onClick={() => newTarget()} className="btn-secondary">
                Başka
              </button>
              <button
                onClick={() => {
                  setStep('photo');
                  if (usesDeviceOcr) warmUpOcr();
                }}
                className="btn-primary"
              >
                <Pencil /> Yazdım! <ArrowRight />
              </button>
            </div>
          </>
        )}

        {step === 'photo' && (
          <section className="card space-y-4">
            <h2 className="text-center text-2xl font-bold text-slate-700">Defterinin fotoğrafını çekelim 📸</h2>
            <p className="text-center text-slate-500">Yazının tamamı görünsün, gölge düşmesin, telefonu deftere paralel tut.</p>
            {preview ? (
              <>
                <Photo className="max-h-[50vh]" />
                <div className="flex flex-wrap justify-center gap-3">
                  <button onClick={() => setPhoto(null)} className="btn-secondary">
                    <RotateCcw /> Yeniden çek
                  </button>
                  <button onClick={() => setRotation((r) => r + 90)} className="btn-secondary" aria-label="Fotoğrafı döndür">
                    <RotateCw /> Döndür
                  </button>
                  <button onClick={analyze} className="btn-primary">
                    <Send /> Kontrol et
                  </button>
                </div>
              </>
            ) : (
              <CameraCapture
                onImage={(b) => {
                  setRotation(0);
                  setPhoto(b);
                }}
              />
            )}
            <div className="space-y-2 text-center">
              {provider === 'manual' ? (
                <p className="text-sm text-slate-500">
                  Kontrolü büyüğün yapacak. Otomatik okuma için{' '}
                  <button className="underline" onClick={() => navigate('ayarlar')}>
                    Ayarlar
                  </button>
                  'dan "Otomatik" seçebilirsiniz.
                </p>
              ) : (
                <p className="text-sm text-slate-500">Fotoğrafı önce ben okuyacağım; emin olamazsam büyüğüne soracağım. 🤝</p>
              )}
              {!preview && (
                <button onClick={analyze} className="text-slate-500 underline">
                  Fotoğrafsız, büyüğüm defterime baksın →
                </button>
              )}
            </div>
            {provider === 'mock' && (
              <p className="rounded-xl bg-amber-50 p-2 text-center text-sm text-amber-800">
                ⚠️ Simülasyon modu açık: fotoğraf OKUNMAZ, sonuçlar rastgele üretilir (yalnızca arayüz testi).
              </p>
            )}
            <button onClick={() => setStep('listen')} className="mx-auto block text-slate-500 underline">
              ← Dikteyi tekrar dinle
            </button>
          </section>
        )}

        {step === 'manual' && (
          <ManualCheck target={target} onSubmit={(t) => regrade(t, true)} preview={<Photo className="max-h-[45vh]" />} value={manualText} onChange={setManualText} />
        )}

        {step === 'analyzing' && (
          <section className="card flex min-h-[40vh] flex-col items-center justify-center gap-4">
            <Photo className="max-h-48 opacity-60" />
            <Loader2 className="animate-spin text-violet-500" size={64} />
            <p className="text-2xl font-bold text-slate-700">Defterine bakıyorum… 🔍</p>
            {usesDeviceOcr && (
              <div className="w-full max-w-sm space-y-1">
                <div className="h-3 overflow-hidden rounded-full bg-violet-100">
                  <div className="h-full rounded-full bg-violet-500 transition-all" style={{ width: `${Math.round(progress * 100)}%` }} />
                </div>
                <p className="text-center text-sm text-slate-400">
                  {progress < 0.5 ? 'Okuma motoru hazırlanıyor (ilk seferde birkaç MB indirilir)…' : 'Harfleri tek tek okuyorum…'}
                </p>
              </div>
            )}
          </section>
        )}

        {step === 'result' && result && (
          <section className="card space-y-4 text-center">
            {engine === 'simulasyon' && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-sm font-bold text-amber-700">
                <Sparkles size={16} /> Simülasyon — fotoğraf okunmadı
              </span>
            )}
            {unsure ? (
              <div className="space-y-1 rounded-2xl bg-amber-50 p-3 ring-2 ring-amber-200">
                <p className="text-2xl font-bold text-amber-800">Büyüğün bir baksın 👀</p>
                <p className="text-amber-800">
                  Telefon defterini okudu ama çocuk el yazısında yanılabilir. Okunan yazıyı defterle karşılaştırıp gerekirse düzeltin, sonra "Kontrol et"e basın.
                </p>
              </div>
            ) : (
              <>
                <div className="text-6xl">{result.stars ? '⭐'.repeat(result.stars) : '📷'}</div>
                <p className="text-2xl font-bold text-violet-700">{result.feedbackMessage}</p>
              </>
            )}

            {!result.unreadable && !unsure && <AlignmentView ops={result.ops} />}
            {!unsure && <MistakeList result={result} />}
            {result.tip && result.isCorrect && <p className="rounded-2xl bg-sky-50 p-3 text-lg text-sky-800">💡 {result.tip}</p>}

            <div className="grid items-start gap-3 sm:grid-cols-2">
              <Photo className="max-h-64" />
              <div className="rounded-2xl bg-slate-50 p-3 text-left">
                {editing ? (
                  <ManualCheck target={target} compact value={manualText} onChange={setManualText} onSubmit={(t) => regrade(t, false)} />
                ) : (
                  <>
                    <p className="text-sm text-slate-500">
                      {ENGINE_LABEL[engine]}: <b className="text-slate-800">{result.written || '—'}</b>
                      {engine === 'cihaz' && confidence !== undefined && <span className="ml-1 text-xs text-slate-400">(güven %{confidence})</span>}
                    </p>
                    <button
                      onClick={() => {
                        setManualText(result.written);
                        setEditing(true);
                      }}
                      className="mt-2 flex items-center gap-1 text-sm font-bold text-violet-600 underline"
                    >
                      <UserCheck size={16} /> Yanlış mı okundu? Büyüğün düzeltsin
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-3">
              <button onClick={() => void speak(result.feedbackMessage)} className="btn-secondary">
                <Volume2 /> Dinle
              </button>
              <button onClick={resetAttempt} className="btn-secondary">
                <RotateCcw /> Bir daha yaz
              </button>
              <button onClick={() => newTarget()} className="btn-primary">
                Yeni dikte <ArrowRight />
              </button>
            </div>
          </section>
        )}

        {step === 'error' && (
          <section className="card space-y-4 text-center">
            <p className="text-5xl">🙈</p>
            <p className="text-xl font-bold text-slate-700">Defterine şu an bakamadım.</p>
            <p className="rounded-2xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>
            <div className="flex flex-wrap justify-center gap-3">
              <button onClick={() => setStep(preview ? 'photo' : 'listen')} className="btn-secondary">
                <RotateCcw /> Tekrar dene
              </button>
              <button
                onClick={() => {
                  setStep('manual');
                  setManualText('');
                }}
                className="btn-primary"
              >
                <UserCheck /> Büyüğüm kontrol etsin
              </button>
            </div>
          </section>
        )}
      </div>
    </>
  );
}

const ENGINE_LABEL: Record<TranscriptionEngine, string> = {
  ai: 'Yapay zekânın okuduğu',
  cihaz: 'Telefonun okuduğu (otomatik)',
  buyuk: 'Büyüğünün yazdığı',
  simulasyon: 'Simülasyon',
};

interface ManualProps {
  target: string;
  value: string;
  onChange: (v: string) => void;
  onSubmit: (written: string) => void;
  preview?: ReactNode;
  compact?: boolean;
}

/** Büyük, defterde yazanı AYNEN yazar (düzeltmeden). Hedef metin kasıtlı olarak önceden doldurulmaz. */
function ManualCheck({ target, value, onChange, onSubmit, preview, compact }: ManualProps) {
  const body = (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(value);
      }}
    >
      {!compact && (
        <p className="text-lg text-slate-600">
          Doğrusu: <b className="text-2xl text-slate-800">{target}</b>
        </p>
      )}
      <label className="block text-left">
        <span className="text-slate-600">Çocuğun defterinde ne yazıyor? (düzeltmeden, aynen yazın)</span>
        <input
          autoFocus
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="mt-1 w-full rounded-xl border-2 border-slate-200 px-4 py-3 text-3xl font-bold"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
        />
      </label>
      <div className="flex flex-wrap justify-center gap-2">
        <button type="button" onClick={() => onSubmit(target)} className="btn-secondary !py-2">
          <Check /> Aynısı yazılmış
        </button>
        <button type="submit" className="btn-primary !py-2" disabled={!value.trim()}>
          Kontrol et
        </button>
      </div>
    </form>
  );
  if (compact) return body;
  return (
    <section className="card space-y-4 text-center">
      <h2 className="text-2xl font-bold text-slate-700">Büyüğümle kontrol 👀</h2>
      {preview}
      {body}
    </section>
  );
}
