import { CheckCircle2, KeyRound, Mic, MicVocal, RotateCcw, ScanText, Server, Sparkles, UserCheck, Volume2, XCircle } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { useApp } from '../context/AppContext';
import { TopBar } from '../components/TopBar';
import { navigate } from '../hooks/useHashRoute';
import { DEFAULT_GEMINI_MODEL, type AnalyzerProvider } from '../lib/handwriting';
import {
  devicePlatform,
  hasTurkishVoice,
  listenOnce,
  listTurkishVoices,
  micPermissionState,
  micPermissionSteps,
  onVoicesChanged,
  recognitionErrorMessage,
  RecognitionError,
  recognitionSupported,
  requestMicPermission,
  speak,
  speakSyllable,
  turkishVoiceName,
  currentVoiceGender,
  voiceGender,
  voiceQualityLabel,
  type VoiceGender,
} from '../lib/speech';
import { clipCount } from '../lib/audioStore';
import { DEFAULT_TTS_MODEL } from '../lib/geminiTts';
import { CLOUD_VOICES, clearCloudCache, cloudCacheCount, defaultCloudVoice } from '../lib/cloudVoice';
import { useClipsVersion } from '../hooks/useClips';
import { trUpper } from '../lib/turkish';
import { SOUND_CREDITS } from '../data/bundledSounds';

function Status({ ok, children }: { ok: boolean; children: ReactNode }) {
  return (
    <li className="flex items-start gap-2">
      {ok ? <CheckCircle2 className="mt-0.5 shrink-0 text-green-600" /> : <XCircle className="mt-0.5 shrink-0 text-rose-500" />}
      <span>{children}</span>
    </li>
  );
}

const PROVIDERS: { id: AnalyzerProvider; title: string; desc: string; icon: ReactNode }[] = [
  {
    id: 'otomatik',
    title: 'Otomatik (önerilen)',
    desc: 'Önce uygulama kendisi okur. Aşağıya Gemini anahtarı girilirse yapay zekâ ile, girilmezse telefonun içinde internetsiz okur (Tesseract). Emin olamazsa büyüğe sorar; büyük her zaman düzeltebilir.',
    icon: <ScanText />,
  },
  { id: 'manual', title: 'Yalnızca büyüğümle kontrol', desc: 'Fotoğraf okunmaz. Veli/öğretmen defterde yazanı aynen yazar, uygulama harf harf karşılaştırır.', icon: <UserCheck /> },
  { id: 'gemini', title: 'Gemini API (cihazdan)', desc: 'Yapay zekâ defteri hedefi bilmeden okur; karşılaştırmayı uygulama yapar. Anahtar bu cihazda saklanır.', icon: <KeyRound /> },
  { id: 'proxy', title: 'Kendi sunucum', desc: 'Önerilen üretim yapısı: anahtar sunucuda kalır. POST { imageBase64, mimeType, prompt } → { text, reversedLetters, unreadable, tip }', icon: <Server /> },
  { id: 'mock', title: 'Simülasyon (geliştirici testi)', desc: 'Fotoğrafı OKUMAZ; rastgele sonuç üretir. Yalnızca arayüzü denemek için.', icon: <Sparkles /> },
];

export function Settings() {
  const { settings, updateSettings, progress, resetProgress, weak } = useApp();
  useClipsVersion();
  const [, force] = useState(0);
  const [confirmReset, setConfirmReset] = useState(false);
  useEffect(() => onVoicesChanged(() => force((n) => n + 1)), []);

  const a = settings.analyzer;
  const setAnalyzer = (patch: Partial<typeof a>) => updateSettings({ analyzer: { ...a, ...patch } });
  const voice = turkishVoiceName();

  return (
    <>
      <TopBar title="Ayarlar (Büyükler İçin)" emoji="⚙️" color="#475569" />
      <div className="page mx-auto max-w-3xl space-y-5">
        <section className="card space-y-3">
          <h2 className="text-xl font-bold">Öğrenci</h2>
          <label className="block">
            <span className="text-slate-600">Çocuğun adı (karşılamada kullanılır)</span>
            <input
              value={settings.childName}
              onChange={(e) => updateSettings({ childName: e.target.value.slice(0, 20) })}
              className="mt-1 w-full rounded-xl border-2 border-slate-200 px-4 py-3 text-lg"
              placeholder="Ör. Ela"
            />
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-slate-600">
              Öğrenilen son harf: <b className="text-2xl">{trUpper(settings.currentLetter)}{settings.currentLetter}</b>
            </span>
            <button onClick={() => navigate('harfler')} className="btn-secondary !py-2 !text-base">
              Harfleri düzenle
            </button>
          </div>
        </section>

        <section className="card space-y-3">
          <h2 className="text-xl font-bold">Ses</h2>
          <label className="block">
            <span className="text-slate-600">Okuma hızı: {settings.speechRate.toFixed(2)}</span>
            <input
              type="range"
              min={0.5}
              max={1.1}
              step={0.05}
              value={settings.speechRate}
              onChange={(e) => updateSettings({ speechRate: parseFloat(e.target.value) })}
              className="w-full accent-violet-600"
            />
          </label>
          <GenderPicker />
          <CurrentVoice />
          <VoicePicker />
          <MaleVoiceHelp />
          <PitchSlider />
          <CloudVoicePanel />
          <label className="flex items-center gap-3">
            <input type="checkbox" className="h-6 w-6 accent-violet-600" checked={settings.repeatSyllables} onChange={(e) => updateSettings({ repeatSyllables: e.target.checked })} />
            <span className="text-slate-700">Heceleri iki kez söyle ("na … na") — kısa heceler daha iyi anlaşılır</span>
          </label>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => void speak('Merhaba! Ali at al. Ela el ele.')} className="btn-secondary !py-2 !text-base">
              <Volume2 /> Cümleyi dene
            </button>
            <button onClick={() => void speakSyllable('na')} className="btn-secondary !py-2 !text-base">
              <Volume2 /> Heceyi dene
            </button>
          </div>
          <div className="rounded-2xl bg-rose-50 p-3">
            <p className="text-slate-700">
              <b>Harf sesleri:</b> n, m, l, s, ş, z, j, f, h ve ünlüler için uygulamayla <b>gerçek insan sesi</b> gelir (aşağıdaki kaynaklar).
              Diğer ünsüzleri (t, k, p, b, d, g, c, ç, r, y, v, ğ) telefon sesi tek başına söyleyemez; bunlar hecelerle verilir.
              Öğretmeninizin söylediği gibi kaydederseniz her zaman sizin kaydınız çalınır. Şu an <b>{clipCount()}</b> kayıt var.
            </p>
            <button onClick={() => navigate('studyo')} className="btn-primary mt-2 !bg-rose-600 !py-2 !text-base !shadow-[0_5px_0_#9f1239]">
              <MicVocal /> Ses Stüdyosu'nu aç
            </button>
          </div>
          <ul className="space-y-1 text-slate-700">
            <Status ok={hasTurkishVoice()}>
              Türkçe ses: {voice ?? 'Bulunamadı — Windows: Ayarlar › Zaman ve dil › Konuşma bölümünden "Türkçe" ses paketi ekleyin; Android: Google Konuşma Hizmetleri dil paketini indirin.'}
            </Status>
            <Status ok={recognitionSupported()}>
              Konuşma tanıma {recognitionSupported() ? 'destekleniyor' : 'bu tarayıcıda yok (Firefox/Safari bazı sürümler). Chrome veya Edge önerilir; yoksa "Okudum" düğmesiyle devam edilir.'}
            </Status>
            <Status ok={window.isSecureContext}>
              Güvenli bağlantı {window.isSecureContext ? '(mikrofon ve kamera kullanılabilir)' : 'yok — mikrofon/kamera için https veya localhost gerekir'}
            </Status>
          </ul>
        </section>

        <MicSection />

        <section className="card space-y-3">
          <h2 className="flex items-center gap-2 text-xl font-bold">
            <Mic /> Dikte — El Yazısı Analizi
          </h2>
          <div className="grid gap-2">
            {PROVIDERS.map((p) => (
              <label
                key={p.id}
                className={`flex cursor-pointer items-start gap-3 rounded-2xl border-2 p-3 ${a.provider === p.id ? 'border-violet-500 bg-violet-50' : 'border-slate-200'}`}
              >
                <input type="radio" name="provider" checked={a.provider === p.id} onChange={() => setAnalyzer({ provider: p.id })} className="mt-1.5 h-5 w-5 accent-violet-600" />
                <span className="text-violet-600">{p.icon}</span>
                <span>
                  <span className="block font-bold">{p.title}</span>
                  <span className="text-sm text-slate-500">{p.desc}</span>
                </span>
              </label>
            ))}
          </div>

          {a.provider === 'otomatik' && (
            <p className="rounded-xl bg-sky-50 p-3 text-sm text-sky-800">
              {a.apiKey
                ? '✅ Gemini anahtarı var: defter önce yapay zekâ ile okunur; internet yoksa telefon içinde okunur.'
                : a.proxyUrl
                  ? '✅ Sunucu adresi var: defter önce sunucuda okunur; ulaşılamazsa telefon içinde okunur.'
                  : 'ℹ️ Telefon içinde okunur (internetsiz, ücretsiz). İlk kullanımda okuma motoru bir kez indirilir (~6 MB). Dik temel harflerle, koyu kurşun kalemle ve iyi ışıkta en iyi sonucu verir. Daha isabetli okuma için Gemini anahtarı ekleyebilirsiniz.'}
            </p>
          )}

          {a.provider === 'gemini' && (
            <div className="space-y-2">
              <label className="block">
                <span className="text-slate-600">Gemini API anahtarı</span>
                <input
                  type="password"
                  autoComplete="off"
                  value={a.apiKey ?? ''}
                  onChange={(e) => setAnalyzer({ apiKey: e.target.value.trim() })}
                  className="mt-1 w-full rounded-xl border-2 border-slate-200 px-4 py-3 font-mono"
                  placeholder="AIza..."
                />
              </label>
              <label className="block">
                <span className="text-slate-600">Model</span>
                <input
                  value={a.model ?? ''}
                  onChange={(e) => setAnalyzer({ model: e.target.value })}
                  className="mt-1 w-full rounded-xl border-2 border-slate-200 px-4 py-3 font-mono"
                  placeholder={DEFAULT_GEMINI_MODEL}
                />
              </label>
              <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
                ⚠️ Anahtar yalnızca bu cihazın tarayıcı deposunda tutulur. Uygulamayı başkalarıyla paylaşacaksanız "Kendi sunucum" seçeneğini kullanın.
                Defter fotoğrafı analiz için Google'a gönderilir; fotoğrafta çocuğun yüzü veya adı olmamasına dikkat edin.
              </p>
            </div>
          )}

          {a.provider !== 'gemini' && (
            <label className="block">
              <span className="text-slate-600">
                Gemini API anahtarı (isteğe bağlı —{a.provider === 'otomatik' ? ' dikteyi yapay zekâ ile okumak,' : ''} bulut sesi ve Ses Stüdyosu'nda ses üretmek için)
              </span>
              <input
                type="password"
                autoComplete="off"
                value={a.apiKey ?? ''}
                onChange={(e) => setAnalyzer({ apiKey: e.target.value.trim() })}
                className="mt-1 w-full rounded-xl border-2 border-slate-200 px-4 py-3 font-mono"
                placeholder="AIza..."
              />
            </label>
          )}
          {a.apiKey && (
            <label className="block">
              <span className="text-slate-600">Ses üretim modeli (Ses Stüdyosu)</span>
              <input
                value={settings.ttsModel}
                onChange={(e) => updateSettings({ ttsModel: e.target.value.trim() })}
                className="mt-1 w-full rounded-xl border-2 border-slate-200 px-4 py-3 font-mono"
                placeholder={DEFAULT_TTS_MODEL}
              />
            </label>
          )}

          {(a.provider === 'proxy' || a.provider === 'otomatik') && (
            <label className="block">
              <span className="text-slate-600">Sunucu adresi{a.provider === 'otomatik' ? ' (isteğe bağlı)' : ''}</span>
              <input
                value={a.proxyUrl ?? ''}
                onChange={(e) => setAnalyzer({ proxyUrl: e.target.value.trim() })}
                className="mt-1 w-full rounded-xl border-2 border-slate-200 px-4 py-3 font-mono"
                placeholder="https://ornek.com/api/analyze-handwriting"
              />
            </label>
          )}
        </section>

        <section className="card space-y-3">
          <h2 className="text-xl font-bold">Veli / Öğretmen Raporu</h2>
          <p className="text-slate-600">
            Okuma, dikte ve oyunlarda zorlandığı kelimeler. Bunlar çalışmalarda daha sık karşısına çıkar; doğru yaptıkça listeden düşer.
          </p>
          {weak.length ? (
            <div className="flex flex-wrap gap-2">
              {weak.slice(0, 30).map((w) => {
                const st = progress.practice[w];
                return (
                  <span key={w} className="rounded-xl bg-amber-50 px-3 py-1.5 text-lg ring-1 ring-amber-200">
                    <b>{w}</b> <span className="text-sm text-amber-700">✗{st.miss} ✓{st.ok}</span>
                  </span>
                );
              })}
            </div>
          ) : (
            <p className="text-green-700">Şu an zorlandığı bir kelime yok. 🎉</p>
          )}
          <p className="text-sm text-slate-500">Toplam çalışılan kelime/cümle: {Object.keys(progress.practice).length}</p>
        </section>

        <section className="card space-y-3">
          <h2 className="text-xl font-bold">Kaynaklar ve Lisanslar</h2>
          <p className="text-slate-600">
            Hazır harf sesleri Wikimedia Commons'taki IPA ses kayıtlarından alınmıştır. Ünsüz kayıtlarından (ör. "na ana") yalnızca ünsüz bölümü kesildi,
            sesler uzatıldı ve seviyeleri eşitlendi. Türev dosyalar da{' '}
            <a className="underline" href="https://creativecommons.org/licenses/by-sa/3.0/deed.tr" target="_blank" rel="noreferrer">
              CC BY-SA 3.0
            </a>{' '}
            lisansıyla paylaşılır.
          </p>
          <details className="rounded-xl bg-slate-50 p-3">
            <summary className="cursor-pointer font-bold text-slate-700">Ses dosyaları ({SOUND_CREDITS.length})</summary>
            <ul className="mt-2 space-y-1 text-sm text-slate-600">
              {SOUND_CREDITS.map((c) => (
                <li key={c.letter}>
                  <b className="text-base text-slate-800">{c.letter}</b> —{' '}
                  <a className="underline" href={c.page} target="_blank" rel="noreferrer">
                    {c.source}
                  </a>
                  , {c.author}, {c.license}
                </li>
              ))}
            </ul>
          </details>
          <ul className="list-disc space-y-1 pl-6 text-sm text-slate-600">
            <li>El yazısı okuma: Tesseract.js ve Tesseract Türkçe modeli (Apache-2.0)</li>
            <li>Yazı tipi: Andika, SIL International (SIL Open Font License 1.1)</li>
            <li>Simgeler: Lucide (ISC)</li>
          </ul>
        </section>

        <section className="card space-y-3">
          <h2 className="text-xl font-bold">İlerleme</h2>
          <p className="text-slate-600">
            {progress.stars} yıldız · {progress.badges.length} rozet · {progress.streak} günlük seri
          </p>
          {confirmReset ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold text-rose-600">Tüm yıldız ve rozetler silinsin mi?</span>
              <button
                onClick={() => {
                  resetProgress();
                  setConfirmReset(false);
                }}
                className="rounded-xl bg-rose-600 px-4 py-2 font-bold text-white"
              >
                Evet, sıfırla
              </button>
              <button onClick={() => setConfirmReset(false)} className="rounded-xl bg-slate-100 px-4 py-2 font-bold">
                Vazgeç
              </button>
            </div>
          ) : (
            <button onClick={() => setConfirmReset(true)} className="btn-secondary !py-2 !text-base">
              <RotateCcw /> İlerlemeyi sıfırla
            </button>
          )}
        </section>
      </div>
    </>
  );
}

const SAMPLE = 'Merhaba! Ben senin okuma arkadaşınım. Haydi, birlikte okuyalım!';

/** Cihazdaki Türkçe sesler: kalite etiketiyle listelenir, her biri dinlenip seçilebilir */
function VoicePicker() {
  const { settings, updateSettings } = useApp();
  const voices = listTurkishVoices();
  const active = turkishVoiceName();
  if (!voices.length) return null;
  const choose = (name: string) => {
    updateSettings({ voiceName: name });
    // seçim uygulandıktan sonra örnek cümleyi okut
    setTimeout(() => void speak(SAMPLE, { ttsOnly: true }), 60);
  };
  return (
    <div className="space-y-2">
      <p className="text-slate-600">
        Cihaz sesi <span className="text-sm">(dokunup dinleyin, beğendiğinizi seçin)</span>
      </p>
      <div className="grid gap-2 sm:grid-cols-2">
        <button
          onClick={() => choose('')}
          className={`flex items-center gap-2 rounded-2xl px-3 py-2 text-left ring-2 ${settings.voiceName === '' ? 'bg-teal-50 ring-teal-500' : 'bg-white ring-slate-200'}`}
          data-voice=""
        >
          <Volume2 className="shrink-0 text-teal-600" />
          <span>
            <b className="block">Otomatik</b>
            <span className="text-sm text-slate-500">Seçtiğin ses tipine en uygun ses{active ? `: ${active}` : ''}</span>
          </span>
        </button>
        {voices.map((v) => (
          <button
            key={v.name}
            onClick={() => choose(v.name)}
            className={`flex items-center gap-2 rounded-2xl px-3 py-2 text-left ring-2 ${settings.voiceName === v.name ? 'bg-teal-50 ring-teal-500' : 'bg-white ring-slate-200'}`}
            data-voice={v.name}
          >
            <Volume2 className="shrink-0 text-teal-600" />
            <span className="min-w-0">
              <b className="block truncate">{v.name.replace(/^Microsoft |^Google /, '').replace(/ - Turkish.*| \(Turkey\)/i, '')}</b>
              <span className="text-sm text-slate-500">
                {voiceGender(v) === 'erkek' ? '👨 Erkek · ' : voiceGender(v) === 'kadin' ? '👩 Kadın · ' : ''}
                {voiceQualityLabel(v)}
              </span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

/** Bulut sesi (Gemini TTS): en doğal öğretmen sesi; anahtar gerektirir, sesler cihazda saklanır */
function CloudVoicePanel() {
  const { settings, updateSettings } = useApp();
  const [count, setCount] = useState<number | null>(null);
  const hasKey = !!settings.analyzer.apiKey?.trim();
  useEffect(() => {
    void cloudCacheCount().then(setCount);
  }, [settings.cloudVoice, settings.cloudVoiceName]);
  return (
    <div className="space-y-2 rounded-2xl bg-gradient-to-r from-violet-50 to-fuchsia-50 p-3 ring-2 ring-violet-200">
      <label className="flex items-center gap-3">
        <input
          type="checkbox"
          className="h-6 w-6 accent-violet-600"
          checked={settings.cloudVoice}
          onChange={(e) => updateSettings({ cloudVoice: e.target.checked })}
          data-cloud-toggle
        />
        <span>
          <b className="text-violet-800">✨ Bulut sesi (en doğal öğretmen sesi)</b>
          <span className="block text-sm text-slate-600">
            Metinler Gemini yapay zekâ sesiyle okunur ve bu cihaza kaydedilir; aynı metin sonra internetsiz çalar.
          </span>
        </span>
      </label>
      {settings.cloudVoice && (
        <>
          {!hasKey && (
            <p className="rounded-xl bg-amber-100 p-2 text-sm font-bold text-amber-900">
              Bulut sesi için aşağıdaki “Dikte” bölümüne Gemini API anahtarı girin. Anahtar yokken cihaz sesi kullanılır.
            </p>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={settings.cloudVoiceName}
              onChange={(e) => updateSettings({ cloudVoiceName: e.target.value })}
              className="min-w-0 flex-1 rounded-xl border-2 border-violet-200 px-3 py-2 text-base"
              aria-label="Bulut sesi seçimi"
            >
              <option value="">Otomatik — ses tipine göre ({defaultCloudVoice(settings.voiceGender)})</option>
              {CLOUD_VOICES.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.label}
                </option>
              ))}
            </select>
            <button onClick={() => void speak(SAMPLE)} className="btn-secondary !py-2 !text-base" disabled={!hasKey}>
              <Volume2 /> Dinle
            </button>
          </div>
          <p className="text-xs text-slate-500">
            Okunacak metinler (ör. karşılamadaki çocuk adı) Google’a gönderilir. İlk okumada 1–3 sn gecikme olabilir. Kayıtlı bulut sesi:{' '}
            {count ?? '…'}{' '}
            <button
              className="underline"
              onClick={() =>
                void clearCloudCache()
                  .then(cloudCacheCount)
                  .then(setCount)
              }
            >
              temizle
            </button>
          </p>
        </>
      )}
    </div>
  );
}

const GENDERS: { id: VoiceGender; label: string }[] = [
  { id: 'erkek', label: '👨 Erkek sesi' },
  { id: 'kadin', label: '👩 Kadın sesi' },
  { id: 'farketmez', label: 'Fark etmez' },
];

/** Ses tipi: cihazda o tipte Türkçe ses varsa otomatik olarak o seçilir */
function GenderPicker() {
  const { settings, updateSettings } = useApp();
  return (
    <div>
      <p className="mb-1 text-slate-600">Ses tipi</p>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Ses tipi">
        {GENDERS.map((g) => (
          <button
            key={g.id}
            role="radio"
            aria-checked={settings.voiceGender === g.id}
            data-gender={g.id}
            onClick={() => {
              updateSettings({ voiceGender: g.id, voiceName: '' });
              setTimeout(() => void speak(SAMPLE, { ttsOnly: true }), 80);
            }}
            className={`rounded-full px-4 py-2 font-bold ring-2 ${settings.voiceGender === g.id ? 'bg-teal-600 text-white ring-teal-600' : 'bg-white text-slate-700 ring-slate-200'}`}
          >
            {g.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Cihazda istenen tipte ses yoksa: telefona/tablete göre nasıl ekleneceği */
function MaleVoiceHelp() {
  const { settings } = useApp();
  const want = settings.voiceGender;
  const voices = listTurkishVoices();
  const platform = devicePlatform();
  const has = voices.some((v) => voiceGender(v) === want);
  if (want === 'farketmez' || has) return null;
  const isMale = want === 'erkek';
  return (
    <div className="rounded-2xl bg-amber-50 p-3 text-sm text-slate-700 ring-2 ring-amber-200" data-voice-help>
      <p className="mb-1 font-bold text-amber-900">
        {isMale ? 'Erkek' : 'Kadın'} sesi seçili, ama bu cihazda {isMale ? 'erkek' : 'kadın'} Türkçe ses yüklü değil. Uygulama cihazda olmayan bir sesi
        çalamaz; bu yüzden cihazın kendi sesi geliyor. Şunlardan birini yapın:
      </p>
      {isMale && (
        <p className="mb-2">
          <b>En kolay yol:</b> aşağıdaki <b>Ses kalınlığı</b> ayarını “Kalın”a çekin (sesi erkek sesine yaklaştırır) ya da hemen{' '}
          <QuickDeepen /> düğmesine basın. <b>En doğal erkek ses</b> için <b>Bulut sesi</b>ni açın (Google AI Studio’dan ücretsiz Gemini
          anahtarı gerekir).
        </p>
      )}
      {platform === 'android' ? (
        <ol className="list-decimal space-y-1 pl-5">
          <li>
            Telefon <b>Ayarlar › Sistem (Samsung: Genel yönetim) › Dil ve giriş › Metin okuma çıkışı</b> bölümünü açın.
          </li>
          <li>
            Tercih edilen motor <b>Google Konuşma Hizmetleri</b> olsun; yanındaki ⚙ simgesine dokunun ve <b>Ses verilerini yükle › Türkçe</b> seçin.
          </li>
          <li>Açılan seslerden {isMale ? 'erkek' : 'kadın'} olanı dinleyip seçin (gerekirse indirin).</li>
          <li>Chrome’u tamamen kapatıp OkuYaz’ı yeniden açın. Uygulama bu sesi kullanır.</li>
        </ol>
      ) : platform === 'ios' ? (
        <ol className="list-decimal space-y-1 pl-5">
          <li>
            <b>Ayarlar › Erişilebilirlik › Seslendirilen İçerik › Sesler › Türkçe</b> bölümüne bakın; {isMale ? 'erkek' : 'kadın'} bir ses varsa
            indirip seçin.
          </li>
          <li>
            iPhone/iPad’de çoğu zaman yalnızca <b>Yelda</b> (kadın) sesi bulunur. Bu durumda aşağıdaki <b>Bulut sesi</b>ni açın: “Achird”
            ya da “Puck” erkek sesleri her cihazda aynı çalar.
          </li>
          <li>Ya da Ses Stüdyosu’nda kendi sesinizle kayıt yapın; kayıtlar her zaman önce çalınır.</li>
        </ol>
      ) : (
        <ol className="list-decimal space-y-1 pl-5">
          <li>
            Microsoft Edge ile açın: <b>{isMale ? 'Ahmet' : 'Emel'} (Doğal)</b> sesi listede görünür.
          </li>
          <li>Ya da Windows Ayarlar › Zaman ve dil › Konuşma bölümünden Türkçe ses paketi ekleyin.</li>
        </ol>
      )}
    </div>
  );
}

/** Mikrofon izni: durum, izin isteme, deneme ve cihaza göre adımlar */
function MicSection() {
  const [state, setState] = useState<string>('…');
  const [test, setTest] = useState<string>('');
  const [busy, setBusy] = useState(false);
  const platform = devicePlatform();
  const refresh = () => void micPermissionState().then(setState);
  useEffect(refresh, []);
  const label =
    state === 'granted' ? '✅ İzin verildi' : state === 'denied' ? '⛔ İzin verilmedi (aşağıdaki adımlarla açın)' : state === 'prompt' ? '❔ Henüz sorulmadı' : '❔ Bilinmiyor';

  const ask = async () => {
    const ok = await requestMicPermission();
    setTest(ok ? 'Mikrofon izni var. Şimdi “Mikrofonu dene” ile sesinizi deneyin.' : 'İzin alınamadı. Aşağıdaki adımları izleyin.');
    refresh();
  };
  const tryIt = async () => {
    setBusy(true);
    setTest('🎤 Dinliyorum… “Ali at al” deyin.');
    try {
      const alts = await listenOnce(6000).result;
      setTest(`✅ Duyduğum: “${alts[0] ?? ''}”. Mikrofon çalışıyor!`);
    } catch (err) {
      setTest('⚠️ ' + recognitionErrorMessage(err instanceof RecognitionError ? err.kind : 'other'));
    } finally {
      setBusy(false);
      refresh();
    }
  };

  return (
    <section className="card space-y-3" data-mic-section>
      <h2 className="flex items-center gap-2 text-xl font-bold">
        <Mic /> Mikrofon (Sesli Oku için)
      </h2>
      <p className="text-slate-700">
        Durum: <b data-mic-state={state}>{label}</b>
      </p>
      <div className="flex flex-wrap gap-2">
        <button onClick={() => void ask()} className="btn-secondary !py-2 !text-base">
          <Mic /> Mikrofon iznini iste
        </button>
        <button onClick={() => void tryIt()} disabled={busy || !recognitionSupported()} className="btn-secondary !py-2 !text-base">
          <Volume2 /> Mikrofonu dene
        </button>
      </div>
      {test && <p className="rounded-xl bg-slate-100 p-2 text-slate-700">{test}</p>}
      <div className="rounded-2xl bg-sky-50 p-3 text-sm text-slate-700">
        <p className="mb-1 font-bold">
          {platform === 'ios' ? 'iPad / iPhone' : platform === 'android' ? 'Android tablet / telefon' : 'Bilgisayar'} için mikrofon izni:
        </p>
        <ul className="space-y-1">
          {micPermissionSteps(platform).map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        {platform === 'ios' && (
          <p className="mt-1">
            Ana ekrana eklenmiş uygulamada sorun olursa OkuYaz’ı Safari’de açıp deneyin.
          </p>
        )}
      </div>
    </section>
  );
}

/** Şu an çalan cihaz sesi ve tipi: seçim ile uyuşmuyorsa açıkça söyler */
function CurrentVoice() {
  const { settings } = useApp();
  const name = turkishVoiceName();
  const g = currentVoiceGender();
  if (!name) return null;
  const mismatch = settings.voiceGender !== 'farketmez' && g !== null && g !== settings.voiceGender;
  return (
    <p className={`rounded-xl px-3 py-2 text-sm ${mismatch ? 'bg-rose-50 text-rose-800 ring-2 ring-rose-200' : 'bg-slate-50 text-slate-600'}`} data-current-voice>
      Şu an çalan ses: <b>{name}</b> {g === 'erkek' ? '(👨 erkek)' : g === 'kadin' ? '(👩 kadın)' : '(tipi telefon ayarına bağlı)'}
      {mismatch && ' — seçtiğiniz tipte ses bu cihazda yok, aşağıya bakın.'}
    </p>
  );
}

function QuickDeepen() {
  const { updateSettings } = useApp();
  return (
    <button
      onClick={() => {
        updateSettings({ voicePitch: 0.72 });
        setTimeout(() => void speak(SAMPLE, { ttsOnly: true }), 80);
      }}
      className="mx-1 inline-flex items-center gap-1 rounded-full bg-amber-500 px-3 py-1 font-bold text-white"
      data-deepen
    >
      🔊 Sesi kalınlaştır
    </button>
  );
}

/** Ses kalınlığı: perde ayarı (cihaz sesinin tipini değiştiremez ama kalınlaştırabilir) */
function PitchSlider() {
  const { settings, updateSettings } = useApp();
  return (
    <label className="block">
      <span className="text-slate-600">
        Ses kalınlığı: {settings.voicePitch < 0.95 ? 'kalın' : settings.voicePitch > 1.05 ? 'ince' : 'doğal'} ({settings.voicePitch.toFixed(2)})
      </span>
      <div className="flex items-center gap-2">
        <span className="text-sm font-bold text-slate-500">Kalın</span>
        <input
          type="range"
          min={0.6}
          max={1.3}
          step={0.02}
          value={settings.voicePitch}
          onChange={(e) => updateSettings({ voicePitch: parseFloat(e.target.value) })}
          onPointerUp={() => void speak(SAMPLE, { ttsOnly: true })}
          className="w-full accent-teal-600"
          aria-label="Ses kalınlığı"
        />
        <span className="text-sm font-bold text-slate-500">İnce</span>
      </div>
    </label>
  );
}
