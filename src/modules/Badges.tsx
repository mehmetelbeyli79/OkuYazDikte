import { maxStageReached, useApp } from '../context/AppContext';
import { BADGES, BADGE_CATEGORIES, S12_IDS, S3_IDS } from '../data/badges';
import { BadgeMedal } from '../components/BadgeMedal';
import { TopBar } from '../components/TopBar';
import { useSpeakOnMount } from '../hooks/useSpeakOnMount';
import { speak } from '../lib/speech';
import { HeroEmblem } from '../components/HeroEmblem';
import { HERO_RANKS, rankProgress, rankRange } from '../data/heroRanks';
import { HEROES, isHeroUnlocked, unlockText } from '../data/heroes';
import { HeroAvatar } from '../components/HeroAvatar';
import { CATEGORIES as BILSEM_CATS, LEVELS as BILSEM_LEVELS } from '../lib/bilsem';
import { navigate } from '../hooks/useHashRoute';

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
    { label: 'Hikâye', value: progress.extra.storiesDone, emoji: '📖' },
    { label: 'Dinleme', value: progress.extra.listeningDone, emoji: '🎧' },
    { label: 'Akıcı okuma', value: progress.extra.fluencyDone, emoji: '🐆' },
    { label: 'En uzun seri', value: progress.extra.bestStreak, emoji: '⚡' },
    { label: 'Kumbaradan', value: progress.extra.weakCleared, emoji: '🏺' },
    { label: 'Sulanan bahçe', value: progress.extra.cesmeLevel, emoji: '⛲' },
    { label: 'Saklambaç sokağı', value: progress.extra.saklambac.filter((v) => v > 0).length, emoji: '🙈' },
    { label: 'Lokum kavanozu', value: progress.extra.lokum.filter((v) => v > 0).length, emoji: '🍬' },
    { label: 'BİLSEM doğru', value: progress.extra.bilsem.correct, emoji: '🧠' },
    { label: 'Satranç dersi', value: Object.values(progress.extra.chess).filter((v) => v > 0).length, emoji: '♟️' },
    { label: 'Simit sokağı', value: progress.extra.simit.filter((v) => v > 0).length, emoji: '🥯' },
    { label: 'Kilim', value: progress.extra.kilim.filter((v) => v > 0).length, emoji: '🧶' },
    { label: 'Rozet', value: progress.badges.length, emoji: '🏅' },
  ];

  return (
    <>
      <TopBar title="Rozetlerim" emoji="🏆" instruction={summary} color="#db2777" />
      <div className="page space-y-5">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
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
        <HeroShowcase />
        <BilsemReport />

        <h2 className="pt-2 text-2xl font-bold text-slate-700">
          🏅 Rozet Koleksiyonum <span className="text-lg text-slate-400">({BADGES.filter((b) => progress.badges.includes(b.id)).length} / {BADGES.length})</span>
        </h2>
        {BADGE_CATEGORIES.map((cat) => {
          const list = BADGES.filter((b) => b.category === cat.id);
          const got = list.filter((b) => progress.badges.includes(b.id)).length;
          return (
            <section key={cat.id} aria-label={cat.title} data-badge-category={cat.id}>
              <h3 className="mb-2 flex items-center gap-2 text-xl font-bold" style={{ color: cat.colors[0] }}>
                <span className="grid h-9 w-9 place-items-center rounded-full text-xl" style={{ background: cat.colors[1] }}>
                  {cat.emoji}
                </span>
                {cat.title}
                <span className="rounded-full px-2 text-sm text-white" style={{ background: cat.colors[0] }}>
                  {got}/{list.length}
                </span>
              </h3>
              {cat.id === 'tarih' && (
                <p className="mb-2 rounded-2xl bg-rose-50 px-3 py-2 text-slate-600 ring-1 ring-rose-200">
                  Her rozette bir Türk devletinden kısa bir bilgi var. Rozete dokunursan bilgi sesli okunur. Hepsini toplayınca Cumhuriyet Çocuğu rozeti senin.
                </p>
              )}
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {list.map((b) => {
                  const earned = progress.badges.includes(b.id);
                  return (
                    <button
                      key={b.id}
                      data-badge={b.id}
                      data-earned={earned ? '1' : '0'}
                      onClick={() => void speak(earned ? `${b.title}. ${b.description}` : `${b.title} rozeti henüz kilitli. Çalışmaya devam et, onu da kazanacaksın!`)}
                      className={`card flex flex-col items-center gap-1 text-center transition active:scale-95 ${earned ? 'ring-4 ring-amber-300' : 'opacity-70'}`}
                    >
                      <BadgeMedal badge={b} locked={!earned} size={80} />
                      <span className={`text-lg font-bold leading-tight ${earned ? '' : 'text-slate-500'}`}>{b.title}</span>
                      <span className="text-sm text-slate-500">{b.description}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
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

/** Kahramanlarım: açılanlar renkli, kilitliler gri; her birinin gücünü kaç kez kullandığın */
function HeroShowcase() {
  const { progress } = useApp();
  const maxStage = maxStageReached(progress.game);
  const openCount = HEROES.filter((h) => isHeroUnlocked(h, progress.stars, maxStage)).length;
  return (
    <section aria-label="Kahramanlarım" data-heroes>
      <h2 className="mb-3 text-2xl font-bold text-slate-700">
        🦸 Kahramanlarım <span className="text-lg text-slate-400">({openCount} / {HEROES.length})</span>
      </h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {HEROES.map((h) => {
          const open = isHeroUnlocked(h, progress.stars, maxStage);
          const uses = progress.extra.powerUses[h.id] ?? 0;
          return (
            <button
              key={h.id}
              data-hero={h.id}
              onClick={() => void speak(open ? `${h.name}, ${h.title}. ${h.story} Süper gücü: ${h.powerName}.` : `${h.name} henüz kilitli. ${unlockText(h)}`)}
              className={`flex flex-col items-center gap-1 rounded-3xl p-3 text-center transition active:scale-95 ${open ? 'bg-white shadow-md ring-2' : 'bg-slate-100 ring-2 ring-slate-200'}`}
              style={open ? { ['--tw-ring-color' as string]: h.color } : undefined}
            >
              <HeroAvatar kind={h.avatar} size={88} locked={!open} />
              <span className={`text-lg font-bold leading-tight ${open ? '' : 'text-slate-400'}`} style={open ? { color: h.color } : undefined}>
                {h.name}
              </span>
              <span className="text-xs font-bold text-slate-500">{h.title}</span>
              <span className={`mt-1 rounded-full px-2 py-0.5 text-xs font-bold ${open ? 'bg-amber-100 text-amber-800' : 'bg-slate-200 text-slate-500'}`}>
                {open ? `⚡ ${h.powerName} · ${uses} kez` : `🔒 ${h.unlockStars} ⭐`}
              </span>
            </button>
          );
        })}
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
      <ol className="flex snap-x gap-3 overflow-x-auto pb-3 lg:grid lg:grid-cols-5 lg:overflow-visible">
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

/** BİLSEM Karnem: türlere göre geçilen seviyeler, deneme sonuçları */
function BilsemReport() {
  const { progress } = useApp();
  const b = progress.extra.bilsem;
  const passed = BILSEM_CATS.reduce((a, c) => a + (b.levels[c.id] ?? []).filter((v) => v > 0).length, 0);
  const total = BILSEM_CATS.length * BILSEM_LEVELS;
  const accuracy = b.answered ? Math.round((b.correct / b.answered) * 100) : 0;
  return (
    <section aria-label="BİLSEM Karnem" data-bilsem-report className="overflow-hidden rounded-[2rem] bg-gradient-to-br from-indigo-50 via-white to-violet-50 p-4 shadow-lg ring-4 ring-indigo-200 sm:p-6">
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <h2 className="flex-1 text-2xl font-bold text-indigo-900">🧠 BİLSEM Karnem</h2>
        <button onClick={() => navigate('bilsem')} className="rounded-full bg-indigo-600 px-4 py-2 font-bold text-white shadow-[0_4px_0_#3730a3] active:translate-y-0.5">
          Çalışmaya git ▶
        </button>
      </div>
      <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[
          ['🪜', 'Geçilen seviye', `${passed}/${total}`],
          ['🎯', 'Doğruluk', b.answered ? `%${accuracy}` : '—'],
          ['📝', 'Mini deneme', b.bestMini ? `%${b.bestMini}` : '—'],
          ['🏆', 'Büyük deneme', b.bestBuyuk ? `%${b.bestBuyuk}` : '—'],
        ].map(([e, l, v]) => (
          <div key={l} className="rounded-2xl bg-white p-3 text-center shadow ring-1 ring-indigo-100">
            <p className="text-2xl font-bold text-indigo-700">
              {e} {v}
            </p>
            <p className="text-xs font-bold text-slate-500">{l}</p>
          </div>
        ))}
      </div>
      {(
        [
          ['s12', '🖍️ 1. ve 2. Sınıf Denemeleri', S12_IDS],
          ['s3', '🎒 3. Sınıf Denemeleri', S3_IDS],
        ] as const
      ).map(([set, title, ids]) => (
        <div key={set} className="mb-4 rounded-2xl bg-white p-3 shadow ring-1 ring-emerald-100" data-s3-report={set}>
          <p className="mb-2 font-bold text-emerald-800">{title} (en iyi sonuç)</p>
          <div className="grid grid-cols-5 gap-2 text-center">
            {ids.map((id, i) => (
              <div key={id} className="rounded-xl bg-emerald-50 py-1.5">
                <p className="text-lg font-bold text-emerald-700">{b.s3.best[id] === undefined ? '—' : `%${b.s3.best[id]}`}</p>
                <p className="text-xs font-bold text-slate-500">{i + 1}. deneme</p>
              </div>
            ))}
          </div>
        </div>
      ))}
      <div className="grid gap-2 sm:grid-cols-2">
        {BILSEM_CATS.map((c) => {
          const lv = b.levels[c.id] ?? [];
          return (
            <div key={c.id} className="flex items-center gap-2 rounded-2xl bg-white/80 p-2 ring-1 ring-slate-100" data-bilsem-cat={c.id}>
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-xl" style={{ background: c.colors[1] }}>
                {c.emoji}
              </span>
              <span className="w-32 shrink-0 font-bold" style={{ color: c.colors[0] }}>
                {c.title}
              </span>
              <span className="flex flex-1 gap-1">
                {Array.from({ length: BILSEM_LEVELS }, (_, i) => {
                  const st = lv[i] ?? 0;
                  return (
                    <span
                      key={i}
                      title={`${i + 1}. seviye: ${st} yıldız`}
                      className="grid h-7 flex-1 place-items-center rounded-lg text-[10px] font-bold text-white"
                      style={{ background: st ? c.colors[0] : '#e2e8f0', opacity: st ? 0.55 + st * 0.15 : 1 }}
                    >
                      {st ? '★'.repeat(st) : ''}
                    </span>
                  );
                })}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
