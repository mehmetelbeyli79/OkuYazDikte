import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { DAILY_CHEST_STARS, dailyDef, dailyDone, type DailyKind } from '../data/dailyTasks';
import { navigate, type Route } from '../hooks/useHashRoute';
import { confettiBurst } from '../lib/celebrate';
import { sfx } from '../lib/sfx';
import { speak } from '../lib/speech';

const ROUTE_FOR: Record<DailyKind, Route> = {
  hikaye: 'hikaye',
  dinle: 'hikaye',
  akici: 'hikaye',
  oyun: 'oyunlar',
  kumbara: 'kumbara',
  yazi: 'atolye',
  okuma: 'okuma',
  dikte: 'dikte',
};

/** Ana sayfadaki Günlük 3 Görev Panosu: üçü bitince Günlük Sürpriz Sandık (+50 ⭐) açılır */
export function DailyQuests() {
  const { daily, openDailyChest } = useApp();
  const [opening, setOpening] = useState(false);
  const all = dailyDone(daily);
  const doneCount = daily.tasks.filter((k) => (daily.counts[k] ?? 0) >= dailyDef(k).goal).length;

  const say = () =>
    void speak(
      `Bugünün görevleri: ${daily.tasks.map((k) => dailyDef(k).text).join('. ')}. ${all ? (daily.chestOpened ? 'Bugünün sandığını açtın, yarın yeni görevler gelecek!' : 'Hepsini bitirdin, sürpriz sandığı aç!') : `${doneCount} görev tamam.`}`,
    );

  const open = () => {
    if (!openDailyChest()) return;
    setOpening(true);
    sfx.unlock();
    setTimeout(() => {
      sfx.fanfare();
      confettiBurst();
    }, 400);
    void speak(`Günlük sürpriz sandık açıldı! ${DAILY_CHEST_STARS} yıldız kazandın!`, { pitch: 1.15 });
  };

  return (
    <section className="mb-5 rounded-3xl bg-gradient-to-r from-amber-100 via-orange-50 to-rose-100 p-4 shadow ring-2 ring-amber-200" aria-label="Günlük görevler" data-daily>
      <div className="mb-3 flex items-center gap-2">
        <h2 className="flex-1 text-2xl font-bold text-amber-900">🗓️ Günlük 3 Görev</h2>
        <span className="rounded-full bg-white px-3 py-1 font-bold text-amber-700">
          {doneCount}/3
        </span>
        <button onClick={say} className="grid h-11 w-11 place-items-center rounded-full bg-sky-500 text-xl text-white shadow" aria-label="Görevleri dinle">
          🔊
        </button>
      </div>
      <div className="flex flex-col gap-3 lg:flex-row">
        <ol className="grid flex-1 gap-2 sm:grid-cols-3">
          {daily.tasks.map((k) => {
            const d = dailyDef(k);
            const n = Math.min(daily.counts[k] ?? 0, d.goal);
            const ok = n >= d.goal;
            return (
              <li key={k}>
                <button
                  onClick={() => {
                    void speak(d.text);
                    navigate(ROUTE_FOR[k]);
                  }}
                  data-task={k}
                  data-done={ok ? '1' : '0'}
                  className={`flex h-full w-full items-center gap-3 rounded-2xl p-3 text-left transition active:scale-[0.98] ${ok ? 'bg-emerald-100 ring-2 ring-emerald-400' : 'bg-white shadow'}`}
                >
                  <span className="text-3xl">{ok ? '✅' : d.emoji}</span>
                  <span className="min-w-0 flex-1">
                    <span className={`block font-bold leading-tight ${ok ? 'text-emerald-800 line-through decoration-2' : 'text-slate-800'}`}>{d.text}</span>
                    <span className="mt-1 block h-2 overflow-hidden rounded-full bg-slate-200">
                      <span className="block h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all" style={{ width: `${(n / d.goal) * 100}%` }} />
                    </span>
                  </span>
                  <span className="text-sm font-bold text-slate-500">
                    {n}/{d.goal}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
        <button
          onClick={all && !daily.chestOpened ? open : say}
          disabled={daily.chestOpened}
          className={`flex shrink-0 items-center justify-center gap-2 rounded-2xl px-4 py-3 font-bold transition lg:w-48 lg:flex-col ${
            all && !daily.chestOpened ? 'animate-pulse bg-gradient-to-b from-yellow-300 to-amber-500 text-amber-950 shadow-[0_0_24px_rgb(251_191_36/0.8)]' : daily.chestOpened ? 'bg-emerald-100 text-emerald-700' : 'bg-white/70 text-slate-400'
          }`}
          aria-label="Günlük Sürpriz Sandık"
          data-chest={daily.chestOpened ? 'acik' : all ? 'hazir' : 'kilitli'}
        >
          <ChestIcon open={daily.chestOpened || opening} locked={!all} />
          <span className="text-center">
            {daily.chestOpened ? `Açıldı! ⭐ +${DAILY_CHEST_STARS}` : all ? 'Sürpriz Sandığı Aç!' : 'Günlük Sürpriz Sandık'}
          </span>
        </button>
      </div>
    </section>
  );
}

function ChestIcon({ open, locked }: { open: boolean; locked: boolean }) {
  return (
    <svg viewBox="0 0 60 50" className={`h-14 w-14 ${locked ? 'opacity-50 grayscale' : ''}`} aria-hidden>
      {open && <path d="M30 18 L22 2 M30 18 L38 2 M30 18 L30 0" stroke="#fde047" strokeWidth="3" strokeLinecap="round" />}
      <rect x="6" y="22" width="48" height="24" rx="4" fill="#b45309" stroke="#78350f" strokeWidth="2.5" />
      {open ? <path d="M6 22 L10 8 H50 L54 22 Z" fill="#d97706" stroke="#78350f" strokeWidth="2.5" /> : <path d="M6 24 C6 12 54 12 54 24 Z" fill="#d97706" stroke="#78350f" strokeWidth="2.5" />}
      <rect x="6" y="28" width="48" height="5" fill="#fbbf24" />
      <rect x="26" y="24" width="8" height="12" rx="2" fill="#fde047" stroke="#78350f" strokeWidth="1.5" />
      {open && <circle cx="30" cy="22" r="6" fill="#fef08a" />}
    </svg>
  );
}
