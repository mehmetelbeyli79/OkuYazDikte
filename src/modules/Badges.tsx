import { useApp } from '../context/AppContext';
import { BADGES } from '../data/badges';
import { TopBar } from '../components/TopBar';
import { useSpeakOnMount } from '../hooks/useSpeakOnMount';
import { speak } from '../lib/speech';
import { HeroEmblem } from '../components/HeroEmblem';
import { HERO_RANKS, rankProgress, rankRange } from '../data/heroRanks';

export function Badges() {
  const { progress } = useApp();
  const rp = rankProgress(progress.stars);
  const summary = `${progress.stars} yıldızın ve ${progress.badges.length} rozetin var. Kahraman rütben: ${rp.current.title}. ${rp.next ? `${rp.next.title} olmana ${rp.remaining} yıldız kaldı.` : ''} ${progress.streak > 1 ? `${progress.streak} gündür her gün çalışıyorsun!` : ''}`;
  useSpeakOnMount(summary);

  const stats = [
    { label: 'Yıldız', value: progress.stars, emoji: '⭐' },
    { label: 'Günlük seri', value: progress.streak, emoji: '🔥' },
    { label: 'Yazılan harf', value: progress.counters.tracing, emoji: '✏️' },
    { label: 'Doğru okuma', value: progress.counters.reading, emoji: '🎤' },
    { label: 'Dikte', value: progress.counters.dictation, emoji: '📝' },
  ];

  return (
    <>
      <TopBar title="Rozetlerim" emoji="🏆" instruction={summary} color="#db2777" />
      <div className="page space-y-5">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {stats.map((s) => (
            <div key={s.label} className="card flex flex-col items-center !p-3">
              <span className="text-3xl">{s.emoji}</span>
              <span className="text-3xl font-bold">{s.value}</span>
              <span className="text-sm text-slate-500">{s.label}</span>
            </div>
          ))}
        </div>
        <RankCard stars={progress.stars} />
        <RankShowcase stars={progress.stars} />

        <h2 className="pt-2 text-2xl font-bold text-slate-700">🏅 Rozetlerim</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {BADGES.map((b) => {
            const earned = progress.badges.includes(b.id);
            return (
              <button
                key={b.id}
                onClick={() => void speak(earned ? `${b.title}. ${b.description}` : 'Bu rozet henüz kilitli. Çalışmaya devam et, onu da kazanacaksın!')}
                className={`card flex flex-col items-center gap-1 text-center transition active:scale-95 ${earned ? 'ring-4 ring-amber-300' : 'opacity-50 grayscale'}`}
              >
                <span className="text-5xl">{b.emoji}</span>
                <span className="text-lg font-bold">{b.title}</span>
                <span className="text-sm text-slate-500">{b.description}</span>
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}

/** Mevcut kahraman rütbesi: amblem + açıklama + bir sonraki rütbeye ilerleme çubuğu */
function RankCard({ stars }: { stars: number }) {
  const { current, index, next, remaining, ratio } = rankProgress(stars);
  const pct = Math.round(ratio * 100);
  const say = () =>
    void speak(`${current.title}. ${current.description} ${next ? `${next.title} rütbesine ${remaining} yıldız kaldı.` : 'En yüksek rütbedesin!'}`);
  return (
    <section
      className="card relative overflow-hidden bg-gradient-to-br from-amber-50 via-white to-orange-50 ring-4 ring-amber-200"
      aria-label="Kahraman rütbem"
    >
      <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center">
        <button onClick={say} className="shrink-0 rounded-full transition active:scale-95" aria-label={`Rütbeni dinle: ${current.title}`}>
          <HeroEmblem rank={current} tier={index} size={140} animated />
        </button>
        <div className="w-full min-w-0 flex-1 text-center sm:text-left">
          <p className="text-sm font-bold tracking-wide text-amber-600">KAHRAMAN RÜTBEM · {index + 1}/{HERO_RANKS.length}</p>
          <h2 className="text-3xl font-bold" style={{ color: current.colors[0] }}>
            {current.title}
          </h2>
          <p className="mt-1 text-lg text-slate-600">{current.description}</p>

          <div className="mt-4">
            <div className="mb-1 flex items-center justify-between text-sm font-bold text-slate-500">
              <span>⭐ {stars}</span>
              <span>{next ? `${next.title}: ${next.minStars} ⭐` : 'Zirvedesin! 👑'}</span>
            </div>
            <div
              className="h-7 overflow-hidden rounded-full bg-amber-100 shadow-inner ring-2 ring-amber-200"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={pct}
              aria-label="Sonraki rütbeye ilerleme"
            >
              <div
                className="relative h-full rounded-full bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 transition-[width] duration-700"
                style={{ width: `${Math.max(pct, 4)}%`, animation: 'grow-bar 1.2s cubic-bezier(0.22, 1, 0.36, 1)' }}
              >
                <span className="absolute inset-0 bg-[repeating-linear-gradient(135deg,transparent_0_12px,rgb(255_255_255/0.35)_12px_24px)]" />
              </div>
            </div>
            <p className="mt-2 text-lg font-bold text-slate-700">
              {next ? (
                <>
                  Sonraki rütbeye <span className="text-amber-600">{remaining} yıldız</span> kaldı!
                </>
              ) : (
                'Efsane oldun! Tüm rütbeleri kazandın. 🏆'
              )}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Tüm rütbelerin vitrini: kazanılanlar altın çerçeveli, kilitliler gri silüet */
function RankShowcase({ stars }: { stars: number }) {
  const { index: currentIdx } = rankProgress(stars);
  return (
    <section aria-label="Kahraman yolculuğu">
      <h2 className="mb-3 text-2xl font-bold text-slate-700">🗺️ Kahraman Yolculuğu</h2>
      <ol className="flex snap-x gap-3 overflow-x-auto pb-3 lg:grid lg:grid-cols-7 lg:overflow-visible">
        {HERO_RANKS.map((r, i) => {
          const earned = i <= currentIdx;
          const isCurrent = i === currentIdx;
          return (
            <li key={r.id} className="w-36 shrink-0 snap-start lg:w-auto">
              <button
                onClick={() =>
                  void speak(earned ? `${r.title}. ${r.description}` : `${r.title} rütbesi kilitli. ${r.minStars} yıldız toplayınca açılacak.`)
                }
                className={`flex h-full w-full flex-col items-center gap-1 rounded-3xl p-3 text-center transition active:scale-95 ${
                  earned
                    ? 'bg-gradient-to-b from-yellow-50 to-amber-100 shadow-md ring-4 ring-amber-400'
                    : 'bg-slate-100 ring-2 ring-slate-200'
                } ${isCurrent ? 'scale-[1.03] shadow-xl shadow-amber-200' : ''}`}
              >
                <HeroEmblem rank={r} tier={i} size={84} locked={!earned} animated={isCurrent} />
                <span className={`text-base font-bold leading-tight ${earned ? 'text-slate-800' : 'text-slate-400'}`}>{r.title}</span>
                <span className={`text-xs font-bold ${earned ? 'text-amber-700' : 'text-slate-400'}`}>
                  {earned ? `⭐ ${rankRange(i)}` : `🔒 ${r.minStars} ⭐`}
                </span>
                {isCurrent && <span className="rounded-full bg-amber-500 px-2 py-0.5 text-xs font-bold text-white">ŞU AN</span>}
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
