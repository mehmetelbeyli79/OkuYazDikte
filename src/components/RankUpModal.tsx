import { useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { useApp } from '../context/AppContext';
import { HERO_RANKS } from '../data/heroRanks';
import { HeroEmblem } from './HeroEmblem';
import { sfx } from '../lib/sfx';
import { speak } from '../lib/speech';

/** "Tebrikler! Yeni Kahraman Rütbesi Kazandın!" — konfeti + fanfar + sesli kutlama */
export function RankUpModal() {
  const { rankUp, dismissRankUp, settings } = useApp();
  const btnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!rankUp) return;
    sfx.fanfare();
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const timers: number[] = [];
    if (!reduce) {
      const colors = [...rankUp.colors, '#f59e0b', '#fde047', '#ffffff'];
      const shoot = () => {
        confetti({ particleCount: 70, angle: 60, spread: 70, origin: { x: 0, y: 0.7 }, colors, zIndex: 70 });
        confetti({ particleCount: 70, angle: 120, spread: 70, origin: { x: 1, y: 0.7 }, colors, zIndex: 70 });
      };
      shoot();
      timers.push(window.setTimeout(shoot, 700), window.setTimeout(() => confetti({ particleCount: 140, spread: 120, origin: { y: 0.45 }, colors, zIndex: 70 }), 1400));
    }
    const name = settings.childName.trim();
    timers.push(
      window.setTimeout(() => {
        void speak(`Tebrikler${name ? ' ' + name : ''}! Yeni kahraman rütbesi kazandın: ${rankUp.title}! ${rankUp.description}`, { pitch: 1.15 });
      }, 1500),
    );
    btnRef.current?.focus();
    return () => timers.forEach(clearTimeout);
  }, [rankUp, settings.childName]);

  if (!rankUp) return null;
  const tier = HERO_RANKS.findIndex((r) => r.id === rankUp.id);

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-slate-900/55 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="rankup-title">
      <div
        className="relative w-full max-w-md animate-bounce-in overflow-hidden rounded-[2rem] bg-gradient-to-b from-amber-50 to-orange-100 p-6 text-center shadow-2xl ring-8 ring-amber-300"
      >
        <p className="relative text-lg font-bold tracking-wide text-amber-600">⭐ YENİ RÜTBE ⭐</p>
        <h2 id="rankup-title" className="relative mt-1 text-2xl font-bold text-slate-800 sm:text-3xl">
          Tebrikler! Yeni Kahraman Rütbesi Kazandın!
        </h2>
        <div className="relative my-4 flex justify-center">
          {/* amblemin arkasında dönen ışık hüzmeleri */}
          <div className="pointer-events-none absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 animate-spin-slow rounded-full bg-[repeating-conic-gradient(rgb(253_224_71/0.5)_0deg_12deg,transparent_12deg_30deg)] [mask-image:radial-gradient(circle,black_30%,transparent_70%)]" />
          <HeroEmblem rank={rankUp} tier={tier} size={170} animated className="relative" />
        </div>
        <p className="relative text-3xl font-bold" style={{ color: rankUp.colors[0] }}>
          {rankUp.title}
        </p>
        <p className="relative mt-2 text-lg text-slate-600">{rankUp.description}</p>
        <button ref={btnRef} onClick={dismissRankUp} className="btn-primary relative mx-auto mt-5 !bg-amber-500 !shadow-[0_6px_0_#b45309]">
          Harika! 🎉
        </button>
      </div>
    </div>
  );
}
