import { Flame, Home, Star } from "lucide-react";
import type { ReactNode } from "react";
import { useApp } from "../context/AppContext";
import { navigate } from "../hooks/useHashRoute";
import { SpeakButton } from "./SpeakButton";
import { HeroEmblem } from "./HeroEmblem";
import { rankProgress } from "../data/heroRanks";
import { CiniBand } from "./TurkishMotifs";

interface Props {
  title: string;
  emoji?: string;
  /** Ekrana girince ve hoparlöre dokununca okunan yönerge */
  instruction?: string;
  color?: string;
  right?: ReactNode;
}

export function StatChips() {
  const { progress } = useApp();
  const { current, index } = rankProgress(progress.stars);
  return (
    <div className="flex items-center gap-2">
      <button
        onClick={() => navigate("rozetler")}
        className="flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1.5 text-lg font-bold text-amber-700"
        aria-label={`${progress.stars} yıldız`}
      >
        <Star className="fill-amber-400 text-amber-500" size={22} />{" "}
        {progress.stars}
      </button>
      <button
        onClick={() => navigate("rozetler")}
        className="flex items-center gap-1 rounded-full bg-white py-0.5 pl-0.5 pr-3 text-sm font-bold shadow-sm ring-2 ring-amber-300"
        style={{ color: current.colors[0] }}
        aria-label={`Kahraman rütbesi: ${current.title}`}
        title={current.title}
      >
        <HeroEmblem rank={current} tier={index} size={32} />
        <span className="hidden max-w-[9rem] truncate md:inline">
          {current.title}
        </span>
      </button>
      <button
        onClick={() => navigate("rozetler")}
        className="flex items-center gap-1 rounded-full bg-orange-100 px-3 py-1.5 text-lg font-bold text-orange-700"
        aria-label={`${progress.streak} günlük seri`}
      >
        <Flame className="fill-orange-400 text-orange-500" size={22} />{" "}
        {progress.streak}
      </button>
    </div>
  );
}

export function TopBar({
  title,
  emoji,
  instruction,
  color = "#c8102e",
  right,
}: Props) {
  return (
    <div className="sticky top-0 z-20 shadow-md">
      <header
        className="flex items-center gap-3 px-3 py-2 text-white sm:px-5"
        style={{
          background: `linear-gradient(120deg, ${color}, color-mix(in srgb, ${color} 72%, #0b1a3a))`,
          paddingTop: "max(0.5rem, env(safe-area-inset-top))",
        }}
      >
        <button
          onClick={() => navigate("home")}
          aria-label="Ana menü"
          className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white/25 active:scale-95"
        >
          <Home size={28} />
        </button>
        <h1 className="flex min-w-0 flex-1 items-center gap-2 truncate text-xl font-bold sm:text-2xl">
          {emoji && <span aria-hidden>{emoji}</span>}
          <span className="truncate">{title}</span>
        </h1>
        {instruction && (
          <SpeakButton
            text={instruction}
            size="sm"
            label="Yönergeyi dinle"
            className="!bg-white/25 !shadow-none"
          />
        )}
        {right}
        <div className="hidden sm:block">
          <StatChips />
        </div>
      </header>
      <CiniBand className="h-3" scale={0.6} />
    </div>
  );
}
