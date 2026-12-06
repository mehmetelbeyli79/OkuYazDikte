import { Check, X } from 'lucide-react';
import { maxStageReached, useApp } from '../context/AppContext';
import { HEROES, heroById, isHeroUnlocked, unlockText } from '../data/heroes';
import { sfx } from '../lib/sfx';
import { speak } from '../lib/speech';
import { HeroAvatar } from './HeroAvatar';

/** Aktif kahramanı gösteren küçük düğme: dokununca seçim penceresi açılır */
export function HeroChip({ onClick }: { onClick: () => void }) {
  const { progress } = useApp();
  const hero = heroById(progress.game.heroId);
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-2 rounded-full bg-white py-1 pl-1 pr-4 shadow ring-2 transition active:scale-95"
      style={{ ['--tw-ring-color' as string]: hero.color }}
      aria-label={`Kahramanım: ${hero.name}. Değiştirmek için dokun.`}
    >
      <HeroAvatar kind={hero.avatar} size={48} />
      <span className="text-left leading-tight">
        <span className="block text-xs font-bold text-slate-400">KAHRAMANIM</span>
        <span className="block text-lg font-bold" style={{ color: hero.color }}>
          {hero.name}
        </span>
      </span>
    </button>
  );
}

export function HeroPicker({ onClose }: { onClose: () => void }) {
  const { progress, selectHero } = useApp();
  const maxStage = maxStageReached(progress.game);

  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-slate-900/50 p-3 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Kahramanını seç">
      <div className="w-full max-w-4xl animate-bounce-in rounded-[2rem] bg-gradient-to-b from-amber-50 to-orange-50 p-4 shadow-2xl ring-8 ring-amber-200 sm:p-6">
        <div className="mb-4 flex items-center gap-2">
          <h2 className="flex-1 text-2xl font-bold text-slate-800 sm:text-3xl">🦸 Kahramanını Seç</h2>
          <button onClick={onClose} className="grid h-12 w-12 place-items-center rounded-2xl bg-white text-slate-500 shadow" aria-label="Kapat">
            <X />
          </button>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {HEROES.map((h) => {
            const open = isHeroUnlocked(h, progress.stars, maxStage);
            const active = progress.game.heroId === h.id;
            return (
              <button
                key={h.id}
                onClick={() => {
                  if (!open) {
                    sfx.wrong();
                    void speak(`${h.name} henüz kilitli. ${unlockText(h)}`);
                    return;
                  }
                  sfx.power();
                  selectHero(h.id);
                  void speak(`${h.name}, ${h.title}! Süper gücü: ${h.powerName}. ${h.powerDesc}`);
                  onClose();
                }}
                className={`flex items-start gap-3 rounded-3xl p-3 text-left transition active:scale-[0.98] ${
                  active ? 'bg-white shadow-lg ring-4' : open ? 'bg-white/80 shadow ring-2 ring-slate-200' : 'bg-slate-100 ring-2 ring-slate-200'
                }`}
                style={active ? { ['--tw-ring-color' as string]: h.color } : undefined}
              >
                <HeroAvatar kind={h.avatar} size={96} locked={!open} className="shrink-0" />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className={`text-xl font-bold ${open ? '' : 'text-slate-400'}`} style={open ? { color: h.color } : undefined}>
                      {h.name}
                    </span>
                    {active && (
                      <span className="flex items-center gap-1 rounded-full bg-emerald-500 px-2 py-0.5 text-xs font-bold text-white">
                        <Check size={14} /> SEÇİLİ
                      </span>
                    )}
                  </span>
                  <span className="block text-sm font-bold text-slate-500">{h.title}</span>
                  <span className="mt-1 block text-sm text-slate-600">{h.story}</span>
                  <span className={`mt-2 block rounded-2xl px-3 py-2 text-sm ${open ? 'bg-amber-100 text-amber-900' : 'bg-slate-200 text-slate-500'}`}>
                    <b>⚡ {h.powerName}:</b> {h.powerDesc}
                  </span>
                  {!open && <span className="mt-2 block text-sm font-bold text-slate-500">🔒 {unlockText(h)}</span>}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
