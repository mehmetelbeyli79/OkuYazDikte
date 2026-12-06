import { useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { speak } from '../lib/speech';
import { confettiBurst } from '../lib/celebrate';
import { BadgeMedal } from './BadgeMedal';

export function BadgeToast() {
  const { newBadges, dismissBadges, rankUp } = useApp();
  // Rütbe kutlaması açıkken rozet bildirimi bekler (iki ses üst üste binmesin)
  const badge = rankUp ? undefined : newBadges[0];

  useEffect(() => {
    if (!badge) return;
    confettiBurst();
    void speak(`Yeni rozet kazandın: ${badge.title}!`);
    const t = setTimeout(dismissBadges, 4500);
    return () => clearTimeout(t);
  }, [badge, dismissBadges]);

  if (!badge) return null;
  return (
    <button
      onClick={dismissBadges}
      className="fixed inset-x-0 top-20 z-50 mx-auto flex w-fit max-w-[90vw] animate-bounce-in items-center gap-3 rounded-3xl bg-white px-6 py-4 shadow-2xl ring-4 ring-amber-300"
    >
      <BadgeMedal badge={badge} size={64} />
      <span className="text-left">
        <span className="block text-sm font-bold text-amber-600">YENİ ROZET!</span>
        <span className="block text-2xl font-bold text-slate-800">{badge.title}</span>
        {newBadges.length > 1 && <span className="text-sm text-slate-500">+{newBadges.length - 1} rozet daha</span>}
      </span>
    </button>
  );
}
