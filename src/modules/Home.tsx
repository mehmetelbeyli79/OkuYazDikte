import { Download, Settings as SettingsIcon } from "lucide-react";
import { useApp } from "../context/AppContext";
import { navigate, type Route } from "../hooks/useHashRoute";
import { useInstallPrompt } from "../hooks/useInstallPrompt";
import { SpeakButton } from "../components/SpeakButton";
import { StatChips } from "../components/TopBar";
import { DailyQuests } from "../components/DailyQuests";
import { trUpper } from "../lib/turkish";
import { CiniBand, TulipLogo, TurkFlag } from "../components/TurkishMotifs";

interface Tile {
  route: Route;
  emoji: string;
  title: string;
  spoken: string;
  /** Türk sanatı paleti: [açık, koyu, gölge] */
  colors: [string, string, string];
}

const TILES: Tile[] = [
  {
    route: "harfler",
    emoji: "🔤",
    title: "Harflerim",
    spoken: "Harflerim. Okulda öğrendiğin harfleri seç.",
    colors: ["#f43f5e", "#c8102e", "#8f0a1f"],
  },
  {
    route: "atolye",
    emoji: "✏️",
    title: "Hece ve Yazı",
    spoken: "Hece ve yazı atölyesi. Heceleri dinle, harfleri parmağınla yaz.",
    colors: ["#fbbf24", "#e08a00", "#a16207"],
  },
  {
    route: "kelimeler",
    emoji: "🧩",
    title: "Kelime ve Cümle",
    spoken: "Kelime ve cümle. Öğrendiğin harflerle kelimeler oku.",
    colors: ["#34d399", "#059669", "#065f46"],
  },
  {
    route: "okuma",
    emoji: "🎤",
    title: "Sesli Oku",
    spoken: "Sesli oku. Kelimeyi bana yüksek sesle oku.",
    colors: ["#22d3ee", "#0e9aa7", "#155e75"],
  },
  {
    route: "dikte",
    emoji: "📷",
    title: "Dikte",
    spoken: "Dikte. Dinle, defterine yaz, fotoğrafını çek.",
    colors: ["#60a5fa", "#1d4ed8", "#1e3a8a"],
  },
  {
    route: "hikaye",
    emoji: "📚",
    title: "Oku, Dinle, Anla",
    spoken:
      "Oku, dinle, anla. Hikâye oku, dinle ve soruları cevapla, akıcı okuma çalış.",
    colors: ["#818cf8", "#3730a3", "#1e1b4b"],
  },
  {
    route: "oyunlar",
    emoji: "🎮",
    title: "Okuma Yazma Oyunları",
    spoken: "Okuma yazma oyunları. Öğrendiğin harflerle hece ve kelime oyunları oyna, macera haritasında ilerle.",
    colors: ["#2dd4bf", "#0f766e", "#134e4a"],
  },
  {
    route: "zeka",
    emoji: "🧩",
    title: "Zeka Oyunları",
    spoken: "Zeka oyunları. Bulmacalar, hafıza ve mantık oyunlarıyla zihnini çalıştır.",
    colors: ["#e879f9", "#c026d3", "#86198f"],
  },
  {
    route: "bilsem",
    emoji: "🧠",
    title: "BİLSEM Hazırlık",
    spoken:
      "BİLSEM hazırlık. Şekillerle düşünme sorularını çöz, deneme sınavına gir.",
    colors: ["#a78bfa", "#4f46e5", "#312e81"],
  },
  {
    route: "satranc",
    emoji: "♟️",
    title: "Satranç Okulu",
    spoken: "Satranç okulu. Satrancı sıfırdan öğren: taşlar nasıl gider, şah ve mat.",
    colors: ["#2dd4bf", "#0f766e", "#134e4a"],
  },
  {
    route: "garaj",
    emoji: "🛠️",
    title: "Yıldız Atölyesi",
    spoken:
      "Yıldız Atölyesi. Oyunlarda kazandığın yıldızlarla araba, drone ve roket görünümleri al.",
    colors: ["#fb923c", "#ea580c", "#9a3412"],
  },
  {
    route: "yazdir",
    emoji: "🖨️",
    title: "Çalışma Kağıdı",
    spoken:
      "Çalışma kağıdı. Büyüğünle birlikte yazdırılabilir bir sayfa hazırla.",
    colors: ["#94a3b8", "#475569", "#1e293b"],
  },
  {
    route: "kumbara",
    emoji: "🏺",
    title: "Hata Kumbarası",
    spoken: "Hata kumbarası. Zorlandığın kelimeleri çalış, kumbaradan çıkar.",
    colors: ["#f0a374", "#c2410c", "#7c2d12"],
  },
  {
    route: "rozetler",
    emoji: "🏆",
    title: "Rozetlerim",
    spoken: "Rozetlerim. Kazandığın yıldızlara ve rozetlere bak.",
    colors: ["#f472b6", "#be185d", "#831843"],
  },
];

export function Home() {
  const { settings, learned } = useApp();
  const install = useInstallPrompt();
  const hello = settings.childName
    ? `Merhaba ${settings.childName}!`
    : "Merhaba!";
  const welcome = `${hello} Ne yapmak istersin? Resimlere dokunabilir, hoparlöre basıp dinleyebilirsin.`;

  return (
    <div className="page">
      <header
        className="mb-4 flex flex-wrap items-center gap-3"
        style={{ paddingTop: "env(safe-area-inset-top)" }}
      >
        <div className="flex items-center gap-3">
          <TulipLogo size={60} />
          <div>
            <h1 className="flex items-center gap-2 text-3xl font-bold tracking-tight text-[#c8102e]">
              OkuYaz <TurkFlag className="h-6" />
            </h1>
            <p className="text-lg font-bold text-[#0f5f68]">{hello}</p>
          </div>
          <SpeakButton text={welcome} label="Karşılamayı dinle" />
        </div>
        <div className="ml-auto flex items-center gap-2">
          <StatChips />
          <button
            onClick={() => navigate("ayarlar")}
            aria-label="Ayarlar (büyükler için)"
            className="grid h-12 w-12 place-items-center rounded-2xl bg-white text-slate-500 shadow ring-1 ring-slate-900/5"
          >
            <SettingsIcon />
          </button>
        </div>
      </header>

      <div className="mb-4 overflow-hidden rounded-full shadow-sm ring-1 ring-[#1e3a8a]/20">
        <CiniBand className="h-5" />
      </div>

      <button
        onClick={() => navigate("harfler")}
        className="mb-5 flex w-full flex-wrap items-center gap-2 rounded-3xl bg-white/95 p-3 text-left shadow ring-1 ring-slate-900/5"
        aria-label="Öğrendiğim harfler"
      >
        <span className="mr-1 text-base font-bold text-slate-500">
          Harflerim:
        </span>
        {learned.map((l) => (
          <span
            key={l}
            className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-b from-cyan-50 to-teal-100 text-2xl font-bold text-[#0f5f68] ring-1 ring-teal-200"
          >
            {l}
          </span>
        ))}
        <span className="ml-1 text-sm text-slate-400">
          ({trUpper(learned[learned.length - 1] ?? "")} harfine kadar)
        </span>
      </button>

      <DailyQuests />

      <nav className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
        {TILES.map((t) => (
          <div key={t.route} className="relative">
            <button
              onClick={() => navigate(t.route)}
              className="tile-cini flex aspect-[4/3] w-full flex-col items-center justify-center gap-2 rounded-[2rem] text-white ring-1 ring-white/30 transition hover:-translate-y-0.5 active:translate-y-1.5 active:!shadow-none"
              style={{
                ["--tile-grad" as string]: `linear-gradient(145deg, ${t.colors[0]}, ${t.colors[1]})`,
                boxShadow: `0 8px 0 ${t.colors[2]}, 0 14px 24px -8px ${t.colors[2]}88`,
              }}
            >
              <span className="text-6xl drop-shadow sm:text-7xl">
                {t.emoji}
              </span>
              <span className="text-xl font-bold drop-shadow sm:text-2xl">
                {t.title}
              </span>
            </button>
            <SpeakButton
              text={t.spoken}
              size="sm"
              className="absolute right-2 top-2 !bg-white/30 !shadow-none"
              label={`${t.title} — dinle`}
            />
          </div>
        ))}
      </nav>

      <footer className="mt-8 flex flex-col items-center gap-2 text-center text-sm font-bold text-slate-500">
        <div className="w-full max-w-md overflow-hidden rounded-full opacity-80">
          <CiniBand className="h-3" scale={0.6} />
        </div>
        <span className="flex items-center gap-2">
          <TurkFlag className="h-4" waving={false} /> Türkçe ilk okuma yazma ·
          MEB 1. sınıf
        </span>
      </footer>

      {install && (
        <button onClick={install} className="btn-secondary mx-auto mt-8 flex">
          <Download /> Uygulamayı yükle
        </button>
      )}
    </div>
  );
}
