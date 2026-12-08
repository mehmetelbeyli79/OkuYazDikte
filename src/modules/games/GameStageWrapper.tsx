/**
 * ORTAK OYUN MOTORU — 10 bölümlük macera haritası + bölüm çalışma zamanı.
 *
 * Oyun bileşenleri (Hece Arabası, Uçan Balonlar, Uzay Roketi, Drone) yalnızca soruları çizer;
 * can, combo, puan, kahraman gücü, bölüm sonu ödülü ve kutlama burada yönetilir.
 * Oyunlar bu motora useStage() ile bağlanır ve güç işleyicilerini useRegisterPower() ile bildirir.
 */
import { ArrowLeft, Map as MapIcon, RotateCcw, Sparkles, Zap } from 'lucide-react';
import confetti from 'canvas-confetti';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ComponentType, type MutableRefObject } from 'react';
import { unlockedStage, useApp } from '../../context/AppContext';
import { HeroAvatar } from '../../components/HeroAvatar';
import { HeroChip, HeroPicker } from '../../components/HeroPicker';
import { FREEZE_MS, heroById, POWER_USES_PER_STAGE, SAIL_BONUS, TIME_WARP_MS, TIME_WARP_SCALE } from '../../data/heroes';
import {
  COMBO_AT,
  MAX_HEARTS,
  POINTS_FIRST_TRY,
  POINTS_RETRY,
  STAGE_COUNT,
  STAGE_TITLES,
  stageConfig,
  stageStarsFor,
  type GameId,
  type StageConfig,
} from '../../data/stages';
import { syllableColor } from '../../lib/colors';
import { confettiBurst } from '../../lib/celebrate';
import { sfx } from '../../lib/sfx';
import { speak, speakSequence, stopSpeaking } from '../../lib/speech';

// ------------------------------------------------------------------ Bölüm API'si (oyunlar için)

export interface PowerHandlers {
  /** Hareketli oyun mu? (Zaman Bükümü yavaşlatır; değilse kalp geri getirir) */
  moving?: boolean;
  /** Tam İsabet Oku: vurulacak yanlış seçeneğin öğesi + elemeyi uygulayan fonksiyon */
  eliminate?: () => { el: Element | null; apply: () => void } | null;
  /** Akıllı Drone Taraması: kelimenin heceleri ve parlatılacak hece */
  hint?: () => { syl: string[]; focus: number } | null;
}

export interface StageApi {
  game: GameId;
  config: StageConfig;
  /** 0 tabanlı soru sırası */
  q: number;
  /** Bölüm bitti (kazanıldı/kaybedildi): oyun girdi almamalı */
  finished: boolean;
  completeQuestion: (word: string, mistakesInQuestion: number) => void;
  /** Yanlış cevap: combo sıfırlanır, kalkan yoksa 1 kalp gider. expected = aranan hece/kelime (zayıf halka kaydı) */
  addMistake: (expected?: string) => void;
  /** Doğru bulunan hece (zayıf halkadan düşmesi için) */
  hit: (syl: string) => void;
  /** Zaman Bükümü: 1 normal, 0.5 yavaş — rAF döngüleri bu ref'i okur */
  timeScaleRef: MutableRefObject<number>;
  /** İlk sorudan önce okunacak bölüm girişi */
  intro?: string;
  powerRef: MutableRefObject<PowerHandlers>;
}

const StageCtx = createContext<StageApi | null>(null);

export function useStage(): StageApi {
  const v = useContext(StageCtx);
  if (!v) throw new Error('useStage, GameStageWrapper içinde kullanılmalı');
  return v;
}

/** Oyun, kahraman gücü işleyicilerini her çizimde günceller (en güncel duruma erişir) */
export function useRegisterPower(h: PowerHandlers) {
  const { powerRef } = useStage();
  powerRef.current = h;
}

// ------------------------------------------------------------------ Sarmalayıcı

interface WrapperProps {
  game: GameId;
  title: string;
  emoji: string;
  color: string;
  /** Haritanın arka plan geçişi */
  mapBg: string;
  /** Oyunun kısa yönergesi (ilk bölümlerde ve özel bölümlerde okunur) */
  instruction: string;
  Game: ComponentType;
  onExit: () => void;
}

type View = { kind: 'map' } | { kind: 'play'; n: number; run: number } | { kind: 'won'; n: number; result: StageResult } | { kind: 'lost'; n: number };

interface StageResult {
  stageStars: number;
  points: number;
  starBonus: number;
  bonus: number;
  earned: number;
  best: number;
}

export function GameStageWrapper({ game, title, emoji, color, mapBg, instruction, Game, onExit }: WrapperProps) {
  const { progress } = useApp();
  const [view, setView] = useState<View>({ kind: 'map' });
  const [pickHero, setPickHero] = useState(false);
  const runRef = useRef(0);

  const start = (n: number) => {
    stopSpeaking();
    runRef.current += 1;
    setView({ kind: 'play', n, run: runRef.current });
  };
  const toMap = () => {
    stopSpeaking();
    setView({ kind: 'map' });
  };

  return (
    <>
      {view.kind === 'map' && (
        <SagaMap
          game={game}
          title={title}
          emoji={emoji}
          color={color}
          bg={mapBg}
          stages={progress.game.stages[game] ?? []}
          unlocked={unlockedStage(progress.game, game)}
          onStart={start}
          onExit={onExit}
          onPickHero={() => setPickHero(true)}
        />
      )}
      {view.kind === 'play' && (
        <StageRun
          key={view.run}
          game={game}
          title={title}
          emoji={emoji}
          color={color}
          n={view.n}
          instruction={instruction}
          Game={Game}
          onWin={(result) => setView({ kind: 'won', n: view.n, result })}
          onLose={() => setView({ kind: 'lost', n: view.n })}
          onMap={toMap}
        />
      )}
      {view.kind === 'won' && <WonScreen n={view.n} result={view.result} color={color} onNext={() => start(Math.min(STAGE_COUNT, view.n + 1))} onRetry={() => start(view.n)} onMap={toMap} />}
      {view.kind === 'lost' && <LostScreen onRetry={() => start(view.n)} onMap={toMap} />}
      {pickHero && <HeroPicker onClose={() => setPickHero(false)} />}
    </>
  );
}

// ------------------------------------------------------------------ Bölüm çalışma zamanı

interface RunProps {
  game: GameId;
  title: string;
  emoji: string;
  color: string;
  n: number;
  instruction: string;
  Game: ComponentType;
  onWin: (r: StageResult) => void;
  onLose: () => void;
  onMap: () => void;
}

interface ArrowShotState {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  fly: boolean;
}

function StageRun({ game, emoji, color, n, instruction, Game, onWin, onLose, onMap }: RunProps) {
  const { progress, completeStage, recordPractice, recordSyllable, settings, noteGame } = useApp();
  const config = useMemo(() => stageConfig(n), [n]);
  const hero = heroById(progress.game.heroId);
  const prevBest = progress.game.stages[game]?.[n - 1] ?? 0;

  const [q, setQ] = useState(0);
  const [hearts, setHearts] = useState(MAX_HEARTS);
  const [streak, setStreak] = useState(0);
  const [points, setPoints] = useState(0);
  const [finished, setFinished] = useState(false);
  const [shield, setShield] = useState(false);
  const [turbo, setTurbo] = useState(false);
  const [uses, setUses] = useState(POWER_USES_PER_STAGE);
  const [warpLeft, setWarpLeft] = useState(0);
  const [scan, setScan] = useState<{ syl: string[]; focus: number } | null>(null);
  const [arrow, setArrow] = useState<ArrowShotState | null>(null);
  const [toast, setToast] = useState<{ text: string; tone: 'good' | 'bad' | 'power'; id: number } | null>(null);
  const [heartShake, setHeartShake] = useState(false);

  // Ref'ler: aynı karede gelen olaylarda tutarlılık ve StrictMode'da yan etkisiz güncelleme
  const s = useRef({ q: 0, hearts: MAX_HEARTS, streak: 0, points: 0, finished: false, shield: false, turbo: false, uses: POWER_USES_PER_STAGE });
  const timeScaleRef = useRef(1);
  const powerRef = useRef<PowerHandlers>({});
  const avatarRef = useRef<HTMLButtonElement>(null);
  const timers = useRef<number[]>([]);
  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);
  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout);
      timeScaleRef.current = 1;
    },
    [],
  );
  // Oyun Koleksiyoneri rozeti: bu oyun oynandı
  useEffect(() => noteGame({ played: game }), [game, noteGame]);
  const bestStreak = useRef(progress.extra.bestStreak);

  const flash = useCallback((text: string, tone: 'good' | 'bad' | 'power') => setToast({ text, tone, id: Date.now() }), []);

  const finishWin = useCallback(() => {
    const st = s.current;
    st.finished = true;
    setFinished(true);
    const stageStars = stageStarsFor(st.hearts);
    const starBonus = stageStars * 2;
    const earned = st.points + starBonus + config.bonus;
    completeStage(game, n, stageStars, earned);
    sfx.stageClear();
    confettiBurst();
    if (config.special) later(() => confetti({ particleCount: 160, spread: 140, origin: { y: 0.5 }, zIndex: 70 }), 600);
    later(() => onWin({ stageStars, points: st.points, starBonus, bonus: config.bonus, earned, best: Math.max(prevBest, stageStars) }), 900);
  }, [completeStage, config, game, later, n, onWin, prevBest]);

  const completeQuestion = useCallback(
    (word: string, mistakesInQuestion: number) => {
      const st = s.current;
      if (st.finished) return;
      recordPractice(word, mistakesInQuestion === 0);
      st.streak = mistakesInQuestion === 0 ? st.streak + 1 : 1;
      const comboOn = st.streak >= COMBO_AT;
      const mult = comboOn ? (st.turbo ? 4 : 2) : 1;
      const gained = (mistakesInQuestion === 0 ? POINTS_FIRST_TRY : POINTS_RETRY) * mult;
      st.points += gained;
      setStreak(st.streak);
      setPoints(st.points);
      if (st.streak > bestStreak.current) {
        bestStreak.current = st.streak;
        noteGame({ streak: st.streak });
      }
      if (comboOn && st.streak % COMBO_AT === 0) {
        sfx.combo(st.streak / COMBO_AT);
        flash(`🔥 COMBO ×${mult}!`, 'good');
      } else flash(`+${gained} ⭐`, 'good');
      const next = st.q + 1;
      if (next >= config.questions) {
        finishWin();
        return;
      }
      st.q = next;
      setQ(next);
    },
    [config.questions, finishWin, flash, recordPractice, noteGame],
  );

  const addMistake = useCallback(
    (expected?: string) => {
      const st = s.current;
      if (st.finished) return;
      if (expected) recordSyllable(expected, false);
      st.streak = 0;
      setStreak(0);
      if (st.shield) {
        st.shield = false;
        setShield(false);
        sfx.shield();
        flash('🛡️ Kalkan korudu!', 'power');
        return;
      }
      st.hearts -= 1;
      setHearts(st.hearts);
      setHeartShake(true);
      later(() => setHeartShake(false), 500);
      sfx.heartLost();
      if (st.hearts <= 0) {
        st.finished = true;
        setFinished(true);
        later(onLose, 1100);
      }
    },
    [flash, later, onLose, recordSyllable],
  );

  const hit = useCallback((syl: string) => recordSyllable(syl, true), [recordSyllable]);

  // ---- Kahraman gücü
  const usePower = () => {
    const st = s.current;
    if (st.finished || st.uses <= 0) return;
    const consume = () => {
      st.uses -= 1;
      setUses(st.uses);
      noteGame({ power: hero.id });
    };
    const h = powerRef.current;
    switch (hero.power) {
      case 'isabet': {
        const target = h.eliminate?.();
        if (!target) {
          void speak('Vuracak yanlış seçenek kalmadı!');
          return;
        }
        consume();
        sfx.arrow();
        void speak(hero.powerName);
        const a = avatarRef.current?.getBoundingClientRect();
        const b = target.el?.getBoundingClientRect();
        if (a && b) {
          // Hedef (ör. yukarıdan henüz gelen hece) oyun alanının dışındaysa oku alanın kenarına yönelt
          const box = target.el?.parentElement?.getBoundingClientRect();
          const clamp = (v: number, lo?: number, hi?: number) => (lo === undefined || hi === undefined ? v : Math.min(Math.max(v, lo), hi));
          const x1 = clamp(b.left + b.width / 2, box && box.left + 30, box && box.right - 30);
          const y1 = clamp(b.top + b.height / 2, box && box.top + 30, box && box.bottom - 30);
          setArrow({ x0: a.left + a.width / 2, y0: a.top + a.height / 2, x1, y1, fly: false });
          requestAnimationFrame(() => requestAnimationFrame(() => setArrow((ar) => (ar ? { ...ar, fly: true } : ar))));
          later(() => {
            target.apply();
            setArrow(null);
          }, 520);
        } else target.apply();
        return;
      }
      case 'tarama': {
        const info = h.hint?.();
        if (!info) return;
        consume();
        sfx.droneScan();
        setScan(info);
        const focus = info.syl[info.focus];
        void speak('Drone taraması!').then(() => speak(focus, { rateFactor: 0.5 }));
        later(() => setScan(null), 5000);
        return;
      }
      case 'zaman': {
        if (h.moving) {
          if (timeScaleRef.current < 1) return;
          consume();
          sfx.timeWarp();
          void speak('Zaman Bükümü!');
          timeScaleRef.current = TIME_WARP_SCALE;
          const end = Date.now() + TIME_WARP_MS;
          setWarpLeft(Math.ceil(TIME_WARP_MS / 1000));
          const tick = () => {
            const left = Math.ceil((end - Date.now()) / 1000);
            if (left <= 0) {
              timeScaleRef.current = 1;
              setWarpLeft(0);
              sfx.timeResume();
              return;
            }
            setWarpLeft(left);
            later(tick, 250);
          };
          later(tick, 250);
        } else {
          if (st.hearts >= MAX_HEARTS) {
            void speak('Kalplerin zaten dolu! Gücü sonra kullanabilirsin.');
            return;
          }
          consume();
          sfx.timeWarp();
          st.hearts += 1;
          setHearts(st.hearts);
          flash('⏪ Zaman geri sarıldı! +1 ❤️', 'power');
          void speak('Zaman geri sarıldı! Bir kalp geri geldi.');
        }
        return;
      }
      case 'kalkan': {
        if (st.shield && st.turbo) {
          void speak('Kalkanın zaten açık!');
          return;
        }
        consume();
        sfx.power();
        st.shield = true;
        st.turbo = true;
        setShield(true);
        setTurbo(true);
        flash('🛡️ Kalkan açık! ⚡ Turbo hazır!', 'power');
        void speak('İcat kalkanı açık! Üç doğru yaparsan yıldızların iki katı!');
        return;
      }
      case 'tamir': {
        if (st.hearts < MAX_HEARTS) {
          consume();
          sfx.power();
          st.hearts += 1;
          setHearts(st.hearts);
          flash('🔧 Tamir edildi! +1 ❤️', 'power');
          void speak('Tamir modu! Bir kalp tamir edildi.');
        } else if (!st.shield) {
          consume();
          sfx.shield();
          st.shield = true;
          setShield(true);
          flash('🛡️ Teneke kalkan takıldı!', 'power');
          void speak('Kalplerin dolu. Tıkır sana bir kalkan taktı!');
        } else void speak('Her şey yolunda! Gücü sonra kullanabilirsin.');
        return;
      }
      case 'cifte': {
        const first = h.eliminate?.();
        if (!first) {
          void speak('Elenecek yanlış seçenek kalmadı!');
          return;
        }
        consume();
        sfx.pop();
        first.apply();
        flash('🐾 Pamuk iki yanlışı sildi!', 'power');
        void speak('Pamuk’un patisi!');
        // ikinci eleme, ilk eleme ekrana yansıdıktan sonra (oyun yeni durumla gücü yeniden kaydeder)
        later(() => {
          const second = powerRef.current.eliminate?.();
          if (second) {
            sfx.pop();
            second.apply();
          }
        }, 380);
        return;
      }
      case 'yelken': {
        if (st.turbo) {
          void speak('Yelkenlerin zaten rüzgârla dolu!');
          return;
        }
        consume();
        sfx.turbo();
        st.turbo = true;
        st.points += SAIL_BONUS;
        setTurbo(true);
        setPoints(st.points);
        flash(`⛵ +${SAIL_BONUS} ⭐ Rüzgâr arkanda!`, 'power');
        void speak(`Rüzgârlı yelken! ${SAIL_BONUS} bonus yıldız! Serilerde yıldızların dört katı!`);
        return;
      }
      case 'miknatis': {
        const first = h.eliminate?.();
        if (!first) {
          void speak('Çekilecek yanlış seçenek kalmadı!');
          return;
        }
        consume();
        sfx.power();
        first.apply();
        flash('🧲 Süper Mıknatıs!', 'power');
        void speak('Süper mıknatıs! Yanlışlar çekiliyor!');
        // kalan yanlışları birer birer çek (oyun her elemeden sonra gücü yeni durumla yeniden kaydeder)
        [380, 760].forEach((ms) =>
          later(() => {
            const next = powerRef.current.eliminate?.();
            if (next) {
              sfx.pop();
              next.apply();
            }
          }, ms),
        );
        return;
      }
      case 'buz': {
        if (h.moving) {
          if (timeScaleRef.current < 1) return;
          consume();
          sfx.timeWarp();
          void speak('Buz ışını! Zaman dondu!');
          timeScaleRef.current = 0;
          const end = Date.now() + FREEZE_MS;
          setWarpLeft(Math.ceil(FREEZE_MS / 1000));
          const tick = () => {
            const left = Math.ceil((end - Date.now()) / 1000);
            if (left <= 0) {
              timeScaleRef.current = 1;
              setWarpLeft(0);
              sfx.timeResume();
              return;
            }
            setWarpLeft(left);
            later(tick, 250);
          };
          later(tick, 250);
        } else {
          if (st.shield) {
            void speak('Buz kalkanın zaten açık!');
            return;
          }
          consume();
          sfx.shield();
          st.shield = true;
          setShield(true);
          flash('🧊 Buz kalkanı açık!', 'power');
          void speak('Buz kalkanı! Bir hatada seni koruyacak.');
        }
        return;
      }
      case 'bilgelik': {
        const target = h.eliminate?.();
        const info = h.hint?.();
        if (!target && !info) {
          void speak('Şu an fısıldayacak bir şey yok!');
          return;
        }
        consume();
        sfx.droneScan();
        target?.apply();
        if (info) {
          setScan(info);
          later(() => setScan(null), 5000);
          void speak('Baykuş fısıltısı!').then(() => speakSequence(info.syl, 350, { rateFactor: 0.55 }));
        } else void speak('Baykuş fısıltısı! Bir yanlış uçtu gitti.');
        flash('🦉 Baykuş fısıldadı!', 'power');
        return;
      }
    }
  };

  const intro = `${STAGE_TITLES[n] ? STAGE_TITLES[n] + '!' : `Bölüm ${n}.`}${n <= 2 ? ' ' + instruction : ''}${config.special === 'ara-gorev' ? ' Beş kelimeyi bil, bonus yıldızları kap!' : config.special === 'hazine' ? ' Hazine sandığını açmak için hepsini bil!' : ''}`;

  const api: StageApi = useMemo(
    () => ({ game, config, q, finished, completeQuestion, addMistake, hit, timeScaleRef, intro, powerRef }),
    [game, config, q, finished, completeQuestion, addMistake, hit, intro],
  );

  const comboOn = streak >= COMBO_AT;
  const mult = comboOn ? (turbo ? 4 : 2) : 1;

  return (
    <section className="card relative space-y-3 overflow-clip !p-3 sm:!p-5">
      {/* Üst çubuk: harita, bölüm, kalpler, ilerleme, combo */}
      <div className="flex flex-wrap items-center gap-2">
        <button onClick={onMap} className="btn-secondary !px-3 !py-2 !text-base" aria-label="Haritaya dön">
          <MapIcon size={20} /> Harita
        </button>
        <h2 className="flex items-center gap-1.5 text-xl font-bold sm:text-2xl" style={{ color }}>
          <span aria-hidden>{emoji}</span> {STAGE_TITLES[n] ?? `Bölüm ${n}`}
        </h2>
        <div className={`flex items-center gap-0.5 text-2xl sm:text-3xl ${heartShake ? 'animate-shake' : ''}`} aria-label={`${hearts} can`}>
          {Array.from({ length: MAX_HEARTS }, (_, i) => (
            <span key={i} className={i < hearts ? '' : 'opacity-25 grayscale'}>
              ❤️
            </span>
          ))}
          {shield && <span className="ml-1 animate-pulse" title="Kalkan">🛡️</span>}
        </div>
        <span className="ml-auto rounded-full bg-amber-100 px-3 py-1 text-lg font-bold text-amber-700" aria-label={`${points} puan`}>
          ⭐ {points}
        </span>
      </div>

      <div className="flex items-center gap-3">
        <ol className="flex gap-1.5" aria-label={`Soru ${Math.min(q + 1, config.questions)} / ${config.questions}`}>
          {Array.from({ length: config.questions }, (_, i) => (
            <li key={i} className={`h-3.5 w-3.5 rounded-full transition ${i < q || finished ? 'bg-amber-400' : i === q ? 'scale-125' : 'bg-slate-200'}`} style={i === q && !finished ? { background: color } : undefined} />
          ))}
        </ol>
        {/* Combo çubuğu */}
        <div className="flex flex-1 items-center gap-2" aria-label={`Seri: ${streak}`}>
          <div className="flex h-5 flex-1 gap-1 overflow-hidden rounded-full bg-slate-100 p-0.5">
            {Array.from({ length: COMBO_AT }, (_, i) => (
              <div
                key={i}
                className={`h-full flex-1 rounded-full transition-all duration-300 ${comboOn ? 'animate-pulse bg-gradient-to-r from-orange-500 to-yellow-300' : i < streak ? 'bg-gradient-to-r from-amber-400 to-orange-400' : 'bg-transparent'}`}
              />
            ))}
          </div>
          <span className={`text-lg font-bold ${comboOn ? 'text-orange-600' : 'text-slate-400'}`}>{comboOn ? `🔥 ×${mult}` : `🔥 ${streak}/${COMBO_AT}`}</span>
        </div>
      </div>

      {config.special && q === 0 && !finished && (
        <p className="rounded-2xl bg-gradient-to-r from-amber-100 to-yellow-100 px-4 py-2 text-center text-lg font-bold text-amber-800">
          {config.special === 'ara-gorev' ? '🚩 Ara Görev: 5 kelimeyi bil, +10 bonus yıldız!' : '🎁 Büyük Hazine Sandığı: hepsini bil, +25 bonus yıldız!'}
        </p>
      )}

      {/* Oyun */}
      <div className="relative">
        <StageCtx.Provider value={api}>
          <Game />
        </StageCtx.Provider>

        {/* Zaman Bükümü: mavi zaman dalgası */}
        {warpLeft > 0 && (
          <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl">
            <div className={`absolute inset-0 animate-pulse ring-8 ring-inset ${hero.power === 'buz' ? 'bg-cyan-200/30 ring-cyan-300/80' : 'bg-indigo-500/15 ring-indigo-400/60'}`} />
            <div className="absolute left-1/2 top-1/2 h-[140%] w-[140%] -translate-x-1/2 -translate-y-1/2 animate-spin-slow rounded-full bg-[repeating-radial-gradient(circle,transparent_0_28px,rgb(99_102_241/0.18)_28px_36px)]" />
            <span className={`absolute right-3 top-3 rounded-full px-3 py-1 text-lg font-bold text-white shadow ${hero.power === 'buz' ? 'bg-cyan-600' : 'bg-indigo-600'}`}>
              {hero.power === 'buz' ? '🧊' : '⏳'} {warpLeft}
            </span>
          </div>
        )}

        {/* Drone taraması: renkli heceler, aranan hece parlar */}
        {scan && (
          <div className="pointer-events-none absolute inset-x-2 top-2 z-20 flex animate-bounce-in flex-col items-center gap-2 rounded-3xl bg-sky-950/85 p-3 text-white shadow-2xl ring-4 ring-sky-300">
            <span className="flex items-center gap-2 text-sm font-bold tracking-wide text-sky-200">
              <Sparkles size={16} /> {hero.power === 'bilgelik' ? 'BAYKUŞ FISILTISI' : 'AKILLI DRONE TARAMASI'}
            </span>
            <div className="flex flex-wrap justify-center gap-2">
              {scan.syl.map((sy, i) => (
                <span
                  key={i}
                  className={`rounded-2xl px-3 py-1 text-4xl font-bold sm:text-5xl ${i === scan.focus ? 'scale-110 bg-yellow-300 shadow-[0_0_30px_rgb(253_224_71)] ring-4 ring-white' : 'bg-white/90'}`}
                  style={{ color: settings.syllableColors ? syllableColor(i) : '#1e293b' }}
                >
                  {sy}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Anlık bildirim (+puan, combo, kalkan) */}
        {toast && (
          <div
            key={toast.id}
            className={`pointer-events-none absolute left-1/2 top-1/3 z-30 -translate-x-1/2 animate-bounce-in whitespace-nowrap rounded-full px-5 py-2 text-2xl font-bold shadow-xl ${
              toast.tone === 'good' ? 'bg-amber-400 text-white' : toast.tone === 'power' ? 'bg-teal-500 text-white' : 'bg-rose-500 text-white'
            }`}
            onAnimationEnd={() => later(() => setToast((t) => (t?.id === toast.id ? null : t)), 700)}
          >
            {toast.text}
          </div>
        )}
      </div>

      {/* Alt çubuk: kahraman + güç */}
      <div
        className="sticky bottom-2 z-30 flex items-center gap-3 rounded-3xl p-2 shadow-lg"
        style={{ background: `linear-gradient(${hero.color}22, ${hero.color}22), #fff`, marginBottom: 'env(safe-area-inset-bottom)' }}
      >
        <button ref={avatarRef} onClick={() => void speak(`${hero.name}. ${hero.powerName}. ${hero.powerDesc}`)} aria-label={`Kahraman: ${hero.name}`} className="shrink-0 rounded-full active:scale-95">
          <HeroAvatar kind={hero.avatar} size={64} />
        </button>
        <div className="hidden min-w-0 leading-tight sm:block">
          <p className="text-lg font-bold" style={{ color: hero.color }}>
            {hero.name}
          </p>
          <p className="text-sm text-slate-500">{hero.powerName}</p>
        </div>
        <button
          onClick={usePower}
          disabled={uses <= 0 || finished}
          className="ml-auto flex items-center gap-2 rounded-full px-5 py-3 text-lg font-bold text-white shadow-[0_6px_0_rgb(0_0_0/0.25)] transition active:translate-y-1 active:shadow-none disabled:opacity-40 sm:text-xl"
          style={{ background: `linear-gradient(135deg, ${hero.color}, #f59e0b)`, boxShadow: uses > 0 && !finished ? `0 0 24px ${hero.color}88, 0 6px 0 rgb(0 0 0 / 0.25)` : undefined }}
          aria-label={`Kahraman gücünü kullan, ${uses} hak kaldı`}
        >
          <Zap size={26} className={uses > 0 ? 'animate-pulse' : ''} />
          <span>Kahraman Gücünü Kullan</span>
          <span className="flex gap-1">
            {Array.from({ length: POWER_USES_PER_STAGE }, (_, i) => (
              <span key={i} className={`h-3 w-3 rounded-full ${i < uses ? 'bg-white' : 'bg-white/30'}`} />
            ))}
          </span>
        </button>
      </div>

      {/* Tam İsabet Oku animasyonu */}
      {arrow && (
        <div
          className="pointer-events-none fixed z-[60]"
          style={{
            left: arrow.x0,
            top: arrow.y0,
            transform: arrow.fly ? `translate(${arrow.x1 - arrow.x0}px, ${arrow.y1 - arrow.y0}px)` : 'translate(0,0)',
            transition: 'transform 0.45s cubic-bezier(0.3, 0.6, 0.5, 1)',
          }}
        >
          <svg width="64" height="16" viewBox="0 0 64 16" style={{ transform: `translate(-50%, -50%) rotate(${(Math.atan2(arrow.y1 - arrow.y0, arrow.x1 - arrow.x0) * 180) / Math.PI}deg)` }}>
            <path d="M2 8 H52" stroke="#78350f" strokeWidth="3" strokeLinecap="round" />
            <path d="M50 2 L62 8 L50 14 Z" fill="#f59e0b" />
            <path d="M2 8 L-2 2 M2 8 L-2 14 M8 8 L4 2 M8 8 L4 14" stroke="#dc2626" strokeWidth="2.5" />
          </svg>
        </div>
      )}
    </section>
  );
}

// ------------------------------------------------------------------ Bölüm haritası

/** 10 bölüm için kıvrımlı yol üzerindeki konumlar (yüzde) — aşağıdan yukarı */
const NODE_POS: [number, number][] = [
  [18, 92],
  [44, 86],
  [72, 80],
  [82, 66],
  [56, 59],
  [26, 52],
  [18, 38],
  [42, 30],
  [70, 24],
  [50, 9],
];

interface MapProps {
  game: GameId;
  title: string;
  emoji: string;
  color: string;
  bg: string;
  stages: number[];
  unlocked: number;
  onStart: (n: number) => void;
  onExit: () => void;
  onPickHero: () => void;
}

function SagaMap({ title, emoji, color, bg, stages, unlocked, onStart, onExit, onPickHero }: MapProps) {
  const { progress } = useApp();
  const hero = heroById(progress.game.heroId);
  const total = stages.reduce((a, b) => a + (b || 0), 0);
  const pathD = NODE_POS.map(([x, y], i) => {
    if (i === 0) return `M ${x} ${y * 1.4}`;
    const [px, py] = NODE_POS[i - 1];
    const cx = (px + x) / 2 + (i % 2 ? 12 : -12);
    return `Q ${cx} ${((py + y) / 2) * 1.4} ${x} ${y * 1.4}`;
  }).join(' ');

  useEffect(() => {
    const t = setTimeout(() => void speak(`${title}. Macera haritası. ${unlocked}. bölüm seni bekliyor!`), 300);
    return () => clearTimeout(t);
  }, [title, unlocked]);

  return (
    <section className="card space-y-3 !p-3 sm:!p-5">
      <div className="flex flex-wrap items-center gap-2">
        <button onClick={onExit} className="btn-secondary !px-3 !py-2 !text-base" aria-label="Oyunlara dön">
          <ArrowLeft size={20} /> Oyunlar
        </button>
        <h2 className="flex items-center gap-2 text-2xl font-bold" style={{ color }}>
          <span aria-hidden>{emoji}</span> {title}
        </h2>
        <span className="rounded-full bg-amber-100 px-3 py-1 font-bold text-amber-700">⭐ {total} / {STAGE_COUNT * 3}</span>
        <div className="ml-auto">
          <HeroChip onClick={onPickHero} />
        </div>
      </div>

      <div className={`relative mx-auto aspect-[5/7] w-full max-w-xl overflow-hidden rounded-[2rem] bg-gradient-to-b ${bg} ring-4 ring-white shadow-inner`}>
        {/* yol */}
        <svg viewBox="0 0 100 140" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
          <path d={pathD} fill="none" stroke="rgb(255 255 255 / 0.85)" strokeWidth="7" strokeLinecap="round" />
          <path d={pathD} fill="none" stroke="rgb(120 53 15 / 0.35)" strokeWidth="1.6" strokeDasharray="3 3" strokeLinecap="round" />
        </svg>
        {/* süsler */}
        <span className="absolute left-[6%] top-[66%] text-3xl opacity-80">🌳</span>
        <span className="absolute right-[8%] top-[42%] text-3xl opacity-80">⛰️</span>
        <span className="absolute left-[60%] top-[44%] text-2xl opacity-70">🌼</span>
        <span className="absolute left-[8%] top-[14%] text-3xl opacity-80">☁️</span>

        {NODE_POS.map(([x, y], i) => {
          const n = i + 1;
          const stars = stages[i] ?? 0;
          const done = stars > 0;
          const open = n <= unlocked;
          const current = n === unlocked && !done;
          const special = n === 5 || n === 10;
          return (
            <div key={n} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${x}%`, top: `${y}%` }}>
              {current && (
                <div className="absolute -top-16 left-1/2 -translate-x-1/2 animate-float">
                  <HeroAvatar kind={hero.avatar} size={56} />
                </div>
              )}
              <button
                onClick={() => {
                  if (!open) {
                    sfx.wrong();
                    void speak(`Bu bölüm kilitli. Önce ${n - 1}. bölümü bitir.`);
                    return;
                  }
                  sfx.correct();
                  onStart(n);
                }}
                className={`relative grid place-items-center rounded-full border-4 font-bold shadow-lg transition active:scale-90 ${
                  special ? 'h-20 w-20 text-3xl sm:h-24 sm:w-24' : 'h-14 w-14 text-2xl sm:h-16 sm:w-16'
                } ${done ? 'border-amber-300 bg-gradient-to-b from-yellow-300 to-amber-500 text-white' : open ? 'border-white text-white' : 'border-slate-300 bg-slate-200 text-slate-400'} ${
                  current ? 'animate-pulse-ring' : ''
                }`}
                style={open && !done ? { background: color } : undefined}
                aria-label={`${STAGE_TITLES[n] ?? `Bölüm ${n}`}${done ? `, ${stars} yıldız` : open ? ', açık' : ', kilitli'}`}
              >
                {n === 10 ? <TreasureChest open={done} /> : n === 5 ? <span>{open ? '🚩' : '🔒'}</span> : open ? n : '🔒'}
              </button>
              {special && <span className="absolute left-1/2 top-full mt-0.5 -translate-x-1/2 whitespace-nowrap rounded-full bg-white/90 px-2 text-xs font-bold text-slate-700 shadow">{STAGE_TITLES[n]}</span>}
              {done && (
                <span className={`absolute left-1/2 -translate-x-1/2 whitespace-nowrap text-base leading-none ${special ? 'top-[calc(100%+1.3rem)]' : 'top-full mt-0.5'}`}>
                  {[1, 2, 3].map((k) => (
                    <span key={k} className={k <= stars ? '' : 'opacity-30 grayscale'}>
                      ⭐
                    </span>
                  ))}
                </span>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex justify-center">
        <button onClick={() => onStart(unlocked)} className="btn-primary !text-2xl" style={{ background: color }}>
          ▶ {STAGE_TITLES[unlocked] ?? `Bölüm ${unlocked}`}
        </button>
      </div>
    </section>
  );
}

function TreasureChest({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 60 50" className="h-12 w-12 sm:h-14 sm:w-14" aria-hidden>
      {open && <path d="M30 18 L22 2 M30 18 L38 2 M30 18 L30 0" stroke="#fde047" strokeWidth="3" strokeLinecap="round" />}
      <rect x="6" y="22" width="48" height="24" rx="4" fill="#b45309" stroke="#78350f" strokeWidth="2.5" />
      {open ? (
        <path d="M6 22 L10 8 H50 L54 22 Z" fill="#d97706" stroke="#78350f" strokeWidth="2.5" />
      ) : (
        <path d="M6 24 C6 12 54 12 54 24 Z" fill="#d97706" stroke="#78350f" strokeWidth="2.5" />
      )}
      <rect x="6" y="28" width="48" height="5" fill="#fbbf24" />
      <rect x="26" y="24" width="8" height="12" rx="2" fill="#fde047" stroke="#78350f" strokeWidth="1.5" />
      {open && <circle cx="30" cy="22" r="6" fill="#fef08a" />}
    </svg>
  );
}

// ------------------------------------------------------------------ Sonuç ekranları

function WonScreen({ n, result, color, onNext, onRetry, onMap }: { n: number; result: StageResult; color: string; onNext: () => void; onRetry: () => void; onMap: () => void }) {
  const special = n === 5 || n === 10;
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const ids = [1, 2, 3].filter((k) => k <= result.stageStars).map((k) => window.setTimeout(() => {
      setShown(k);
      sfx.correct();
    }, 350 * k));
    const say = window.setTimeout(
      () =>
        void speak(
          `${n === 10 ? 'Hazine sandığını açtın!' : n === 5 ? 'Ara görev tamam!' : `Bölüm ${n} tamam!`} ${result.stageStars} yıldız aldın ve ${result.earned} yıldız kazandın!`,
          { pitch: 1.15 },
        ),
      1300,
    );
    return () => [...ids, say].forEach(clearTimeout);
  }, [n, result]);

  return (
    <section className="card flex flex-col items-center gap-3 py-8 text-center">
      {n === 10 ? <div className="animate-bounce-in"><TreasureChest open /></div> : <p className="text-6xl">{special ? '🚩' : '🏆'}</p>}
      <h2 className="text-3xl font-bold text-slate-800">{n === 10 ? 'Hazine Sandığı Açıldı!' : n === 5 ? 'Ara Görev Tamam!' : `Bölüm ${n} Tamam!`}</h2>
      <div className="flex gap-2 text-6xl" aria-label={`${result.stageStars} yıldız`}>
        {[1, 2, 3].map((k) => (
          <span key={k} className={`transition-all duration-300 ${k <= shown ? 'scale-100' : 'scale-50 opacity-20 grayscale'}`}>
            ⭐
          </span>
        ))}
      </div>
      <div className="w-full max-w-sm space-y-1 rounded-3xl bg-amber-50 p-4 text-left text-lg ring-2 ring-amber-200">
        <p className="flex justify-between">
          <span>Doğru cevaplar ve combo</span> <b>+{result.points}</b>
        </p>
        <p className="flex justify-between">
          <span>Bölüm yıldızı ({result.stageStars} × 2)</span> <b>+{result.starBonus}</b>
        </p>
        {result.bonus > 0 && (
          <p className="flex justify-between text-amber-700">
            <span>{n === 10 ? '🎁 Hazine bonusu' : '🚩 Görev bonusu'}</span> <b>+{result.bonus}</b>
          </p>
        )}
        <p className="flex justify-between border-t border-amber-200 pt-1 text-xl font-bold text-amber-700">
          <span>Toplam</span> <span>⭐ +{result.earned}</span>
        </p>
        <p className="text-sm text-slate-500">Yıldızlar rütbene eklendi; aynı miktar Yıldız Atölyesi'nde harcanabilir.</p>
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        <button onClick={onMap} className="btn-secondary">
          <MapIcon /> Harita
        </button>
        <button onClick={onRetry} className="btn-secondary">
          <RotateCcw /> Tekrar oyna
        </button>
        {n < STAGE_COUNT && (
          <button onClick={onNext} className="btn-primary" style={{ background: color }}>
            Sonraki bölüm ▶
          </button>
        )}
      </div>
    </section>
  );
}

function LostScreen({ onRetry, onMap }: { onRetry: () => void; onMap: () => void }) {
  const { progress } = useApp();
  const hero = heroById(progress.game.heroId);
  useEffect(() => {
    const t = setTimeout(() => void speak(`Pes etmek yok, tekrar dene! ${hero.name} sana inanıyor.`), 400);
    return () => clearTimeout(t);
  }, [hero.name]);
  return (
    <section className="card flex flex-col items-center gap-4 py-8 text-center">
      <HeroAvatar kind={hero.avatar} size={130} className="animate-float" />
      <h2 className="text-3xl font-bold text-slate-800">Pes Etmek Yok, Tekrar Dene!</h2>
      <p className="max-w-md text-lg text-slate-600">
        Kalpler bitti ama {hero.name} sana inanıyor. Yavaşça dinle, sonra seç. Her deneme seni daha güçlü yapar! 💪
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <button onClick={onMap} className="btn-secondary">
          <MapIcon /> Harita
        </button>
        <button onClick={onRetry} className="btn-primary">
          <RotateCcw /> Tekrar dene
        </button>
      </div>
    </section>
  );
}

/** Oyun menüsünde kart üzerinde gösterilecek kısa ilerleme */
export function useGameMapSummary(game: GameId): { stage: number; stars: number } {
  const { progress } = useApp();
  const arr = progress.game.stages[game] ?? [];
  return { stage: unlockedStage(progress.game, game), stars: arr.reduce((a, b) => a + (b || 0), 0) };
}

