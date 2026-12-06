import { Download, Settings as SettingsIcon } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { navigate, type Route } from '../hooks/useHashRoute';
import { useInstallPrompt } from '../hooks/useInstallPrompt';
import { SpeakButton } from '../components/SpeakButton';
import { StatChips } from '../components/TopBar';
import { DailyQuests } from '../components/DailyQuests';
import { trUpper } from '../lib/turkish';

interface Tile {
  route: Route;
  emoji: string;
  title: string;
  spoken: string;
  bg: string;
  shadow: string;
}

const TILES: Tile[] = [
  { route: 'harfler', emoji: '🔤', title: 'Harflerim', spoken: 'Harflerim. Okulda öğrendiğin harfleri seç.', bg: 'bg-rose-400', shadow: '#be123c' },
  { route: 'atolye', emoji: '✏️', title: 'Hece ve Yazı', spoken: 'Hece ve yazı atölyesi. Heceleri dinle, harfleri parmağınla yaz.', bg: 'bg-amber-400', shadow: '#b45309' },
  { route: 'kelimeler', emoji: '🧩', title: 'Kelime ve Cümle', spoken: 'Kelime ve cümle. Öğrendiğin harflerle kelimeler oku.', bg: 'bg-emerald-400', shadow: '#047857' },
  { route: 'okuma', emoji: '🎤', title: 'Sesli Oku', spoken: 'Sesli oku. Kelimeyi bana yüksek sesle oku.', bg: 'bg-sky-400', shadow: '#0369a1' },
  { route: 'dikte', emoji: '📷', title: 'Dikte', spoken: 'Dikte. Dinle, defterine yaz, fotoğrafını çek.', bg: 'bg-violet-400', shadow: '#6d28d9' },
  { route: 'hikaye', emoji: '📚', title: 'Oku, Dinle, Anla', spoken: 'Oku, dinle, anla. Hikâye oku, dinle ve soruları cevapla, akıcı okuma çalış.', bg: 'bg-blue-500', shadow: '#1e3a8a' },
  { route: 'oyunlar', emoji: '🎮', title: 'Oyunlar', spoken: 'Oyunlar. Kahramanını seç, macera haritasında bölüm bölüm ilerle.', bg: 'bg-teal-400', shadow: '#0f766e' },
  { route: 'garaj', emoji: '🛠️', title: 'Yıldız Atölyesi', spoken: 'Yıldız Atölyesi. Oyunlarda kazandığın yıldızlarla araba, drone ve roket görünümleri al.', bg: 'bg-orange-400', shadow: '#c2410c' },
  { route: 'yazdir', emoji: '🖨️', title: 'Çalışma Kağıdı', spoken: 'Çalışma kağıdı. Büyüğünle birlikte yazdırılabilir bir sayfa hazırla.', bg: 'bg-slate-500', shadow: '#334155' },
  { route: 'kumbara', emoji: '🐷', title: 'Hata Kumbarası', spoken: 'Hata kumbarası. Zorlandığın kelimeleri çalış, kumbaradan çıkar.', bg: 'bg-fuchsia-400', shadow: '#a21caf' },
  { route: 'rozetler', emoji: '🏆', title: 'Rozetlerim', spoken: 'Rozetlerim. Kazandığın yıldızlara ve rozetlere bak.', bg: 'bg-pink-400', shadow: '#be185d' },
];

export function Home() {
  const { settings, learned } = useApp();
  const install = useInstallPrompt();
  const hello = settings.childName ? `Merhaba ${settings.childName}!` : 'Merhaba!';
  const welcome = `${hello} Ne yapmak istersin? Resimlere dokunabilir, hoparlöre basıp dinleyebilirsin.`;

  return (
    <div className="page">
      <header className="mb-4 flex flex-wrap items-center gap-3" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
        <div className="flex items-center gap-3">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-violet-600 text-3xl shadow-lg">⭐</span>
          <div>
            <h1 className="text-3xl font-bold text-violet-700">OkuYaz</h1>
            <p className="text-lg text-slate-600">{hello}</p>
          </div>
          <SpeakButton text={welcome} label="Karşılamayı dinle" />
        </div>
        <div className="ml-auto flex items-center gap-2">
          <StatChips />
          <button
            onClick={() => navigate('ayarlar')}
            aria-label="Ayarlar (büyükler için)"
            className="grid h-12 w-12 place-items-center rounded-2xl bg-white text-slate-500 shadow"
          >
            <SettingsIcon />
          </button>
        </div>
      </header>

      <button
        onClick={() => navigate('harfler')}
        className="mb-5 flex w-full flex-wrap items-center gap-2 rounded-3xl bg-white p-3 text-left shadow"
        aria-label="Öğrendiğim harfler"
      >
        <span className="mr-1 text-base font-bold text-slate-500">Harflerim:</span>
        {learned.map((l) => (
          <span key={l} className="grid h-10 w-10 place-items-center rounded-xl bg-violet-100 text-2xl font-bold text-violet-700">
            {l}
          </span>
        ))}
        <span className="ml-1 text-sm text-slate-400">({trUpper(learned[learned.length - 1] ?? '')} harfine kadar)</span>
      </button>

      <DailyQuests />

      <nav className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
        {TILES.map((t) => (
          <div key={t.route} className="relative">
            <button
              onClick={() => navigate(t.route)}
              className={`${t.bg} flex aspect-[4/3] w-full flex-col items-center justify-center gap-2 rounded-[2rem] text-white transition active:translate-y-1.5 active:!shadow-none`}
              style={{ boxShadow: `0 8px 0 ${t.shadow}` }}
            >
              <span className="text-6xl drop-shadow sm:text-7xl">{t.emoji}</span>
              <span className="text-xl font-bold drop-shadow sm:text-2xl">{t.title}</span>
            </button>
            <SpeakButton text={t.spoken} size="sm" className="absolute right-2 top-2 !bg-white/30 !shadow-none" label={`${t.title} — dinle`} />
          </div>
        ))}
      </nav>

      {install && (
        <button onClick={install} className="btn-secondary mx-auto mt-8 flex">
          <Download /> Uygulamayı yükle
        </button>
      )}
    </div>
  );
}
