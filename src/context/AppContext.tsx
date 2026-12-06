import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { lettersUpTo } from '../data/mebCurriculum';
import { BADGES, type BadgeDef, type ProgressCounters } from '../data/badges';
import { HERO_RANKS, rankIndexFor, type HeroRank } from '../data/heroRanks';
import { DEFAULT_HERO_ID } from '../data/heroes';
import { FREE_ITEMS, itemById, type ShopSlot } from '../data/shopItems';
import { GAME_IDS, STAGE_COUNT, type GameId } from '../data/stages';
import type { AnalyzerConfig } from '../lib/handwriting';
import { setSpeechPrefs } from '../lib/speech';

export interface Settings {
  childName: string;
  /** Çocuğun okulda geldiği son harf (MEB sırasına göre öncekiler de öğrenilmiş sayılır) */
  currentLetter: string;
  syllableColors: boolean;
  speechRate: number;
  /** Boşsa en kaliteli Türkçe ses otomatik seçilir */
  voiceName: string;
  /** Heceler iki kez okunsun ("na … na") */
  repeatSyllables: boolean;
  analyzer: AnalyzerConfig;
  /** Ses Stüdyosu'nda Gemini TTS modeli */
  ttsModel: string;
}

/** Kelime bazında başarı kaydı — zorlanılan kelimeler daha sık sorulur ve veli raporunda görünür */
export interface PracticeStat {
  ok: number;
  miss: number;
  last: string;
}

/** Oyun Merkezi ilerlemesi (macera haritası, kahraman, atölye) */
export interface GameProgress {
  /** Harcanabilir yıldız: oyunlardan kazanılan yıldız kadar artar; Atölye'de harcanır (rütbe yıldızı düşmez) */
  spendableStars: number;
  /** Oyun → bölüm yıldızları (indeks 0 = 1. bölüm; 0 = oynanmadı, 1–3 = kazanılan yıldız) */
  stages: Partial<Record<GameId, number[]>>;
  heroId: string;
  /** Satın alınan görünümler */
  owned: string[];
  /** Yuvada takılı görünüm */
  equipped: Partial<Record<ShopSlot, string>>;
  /** Oyunlarda yanlış yapılan heceler (zayıf halka) */
  weakSyllables: Record<string, { ok: number; miss: number }>;
}

export interface Progress {
  stars: number;
  streak: number;
  lastActiveDate: string | null;
  badges: string[];
  counters: ProgressCounters;
  practice: Record<string, PracticeStat>;
  game: GameProgress;
}

const DEFAULT_GAME: GameProgress = {
  spendableStars: 0,
  stages: {},
  heroId: DEFAULT_HERO_ID,
  owned: [...FREE_ITEMS],
  equipped: {},
  weakSyllables: {},
};

interface PersistedState {
  version: 4;
  settings: Settings;
  progress: Progress;
}

const STORAGE_KEY = 'okuyaz:v1';

const DEFAULT_STATE: PersistedState = {
  version: 4,
  settings: {
    childName: '',
    currentLetter: 'l',
    syllableColors: true,
    speechRate: 0.75,
    voiceName: '',
    repeatSyllables: true,
    analyzer: { provider: 'otomatik', model: '', apiKey: '', proxyUrl: '' },
    ttsModel: '',
  },
  progress: {
    stars: 0,
    streak: 0,
    lastActiveDate: null,
    badges: [],
    counters: { tracing: 0, reading: 0, dictation: 0, syllables: 0, games: 0 },
    practice: {},
    game: DEFAULT_GAME,
  },
};

function load(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<Omit<PersistedState, 'version'>> & { version?: number };
    const settings: Settings = {
      ...DEFAULT_STATE.settings,
      ...parsed.settings,
      analyzer: { ...DEFAULT_STATE.settings.analyzer, ...parsed.settings?.analyzer },
    };
    // v1 → v2: eski varsayılan "demo" (fotoğrafı okumayan simülasyon) yerine "büyüğümle kontrol"
    if ((parsed.version ?? 1) < 2 && settings.analyzer.provider === 'mock') settings.analyzer.provider = 'manual';
    // v2 → v3: varsayılan artık "önce kendisi okusun" (otomatik); büyük yine düzeltebilir
    if ((parsed.version ?? 1) < 3 && settings.analyzer.provider === 'manual') settings.analyzer.provider = 'otomatik';
    // v3 → v4: Oyun Merkezi ilerlemesi eklendi (eski kayıtlar varsayılanlarla tamamlanır)
    const g = parsed.progress?.game;
    const game: GameProgress = {
      ...DEFAULT_GAME,
      ...g,
      spendableStars: Math.max(0, Number(g?.spendableStars) || 0),
      stages: sanitizeStages(g?.stages),
      owned: [...new Set([...FREE_ITEMS, ...(Array.isArray(g?.owned) ? g.owned : [])])],
      equipped: { ...g?.equipped },
      weakSyllables: { ...g?.weakSyllables },
    };
    return {
      version: 4,
      settings,
      progress: {
        ...DEFAULT_STATE.progress,
        ...parsed.progress,
        counters: { ...DEFAULT_STATE.progress.counters, ...parsed.progress?.counters },
        practice: { ...parsed.progress?.practice },
        game,
      },
    };
  } catch {
    return DEFAULT_STATE;
  }
}

function sanitizeStages(raw: unknown): GameProgress['stages'] {
  const out: GameProgress['stages'] = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const id of GAME_IDS) {
    const arr = (raw as Record<string, unknown>)[id];
    if (Array.isArray(arr)) out[id] = Array.from({ length: STAGE_COUNT }, (_, i) => Math.max(0, Math.min(3, Number(arr[i]) || 0)));
  }
  return out;
}

/** Tamamlanan en yüksek bölüm (tüm oyunlarda) — kahraman kilitleri için */
export function maxStageReached(game: GameProgress): number {
  let max = 0;
  for (const id of GAME_IDS) (game.stages[id] ?? []).forEach((s, i) => s > 0 && (max = Math.max(max, i + 1)));
  return max;
}

/** Oyunda açık olan son bölüm (1 tabanlı): ilk tamamlanmamış bölüm */
export function unlockedStage(game: GameProgress, id: GameId): number {
  const arr = game.stages[id] ?? [];
  let n = 1;
  while (n < STAGE_COUNT && (arr[n - 1] ?? 0) > 0) n++;
  return n;
}

const today = () => new Date().toLocaleDateString('sv-SE'); // YYYY-MM-DD (yerel saat)
function daysBetween(a: string, b: string) {
  return Math.round((new Date(b + 'T00:00:00').getTime() - new Date(a + 'T00:00:00').getTime()) / 86400000);
}

function touchStreak(p: Progress): Progress {
  const t = today();
  if (p.lastActiveDate === t) return p;
  const gap = p.lastActiveDate ? daysBetween(p.lastActiveDate, t) : Infinity;
  return { ...p, lastActiveDate: t, streak: gap === 1 ? p.streak + 1 : 1 };
}

/** Saf fonksiyon: kazanılan yeni rozetleri ilerlemeye ekler */
function withBadges(p: Progress, s: Settings): Progress {
  const ctx = { stars: p.stars, streak: p.streak, counters: p.counters, currentLetter: s.currentLetter };
  const fresh = BADGES.filter((b) => !p.badges.includes(b.id) && b.earned(ctx));
  return fresh.length ? { ...p, badges: [...p.badges, ...fresh.map((b) => b.id)] } : p;
}

/** Zorlanılan kelimeler: hata sayısı başarıdan fazla olanlar, en zorlu önce */
export function weakWords(practice: Record<string, PracticeStat>): string[] {
  return Object.entries(practice)
    .filter(([, s]) => s.miss > s.ok)
    .sort((a, b) => b[1].miss - b[1].ok - (a[1].miss - a[1].ok))
    .map(([w]) => w);
}

interface AppContextValue {
  settings: Settings;
  progress: Progress;
  /** Öğrenilen harfler — tüm modüller YALNIZCA bunları kullanır */
  learned: string[];
  /** Zorlanılan kelimeler (öğrenilen harflerle sınırlı değildir; kullanırken filtrelenir) */
  weak: string[];
  updateSettings: (patch: Partial<Settings>) => void;
  /** Etkinlik tamamlandı: yıldız ekler, sayaç artırır, seriyi ve rozetleri günceller */
  award: (stars: number, counter?: keyof ProgressCounters) => void;
  /** Bir kelime/cümlede başarılı mı oldu? (tekrar listesi için) */
  recordPractice: (text: string, ok: boolean) => void;
  resetProgress: () => void;
  /** Bölüm bitti: yıldız (rütbe + harcanabilir), oyun sayacı, bölüm yıldızı kaydı */
  completeStage: (game: GameId, stage: number, stageStars: number, earned: number) => void;
  selectHero: (id: string) => void;
  /** Satın al ve tak; yetersiz bakiye/sahipse false */
  buyItem: (id: string) => boolean;
  equipItem: (id: string) => void;
  /** Oyunlarda hece doğru/yanlış kaydı (zayıf halka) */
  recordSyllable: (syl: string, ok: boolean) => void;
  /** Zorlanılan heceler, en zorlu önce */
  weakSyllables: string[];
  newBadges: BadgeDef[];
  dismissBadges: () => void;
  /** Yeni ulaşılan kahraman rütbesi (kutlama penceresi için); yoksa null */
  rankUp: HeroRank | null;
  dismissRankUp: () => void;
}

const Ctx = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>(load);
  const [newBadges, setNewBadges] = useState<BadgeDef[]>([]);
  const [rankUp, setRankUp] = useState<HeroRank | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* gizli mod / kota dolu — uygulama yine çalışır */
    }
  }, [state]);

  const { speechRate, voiceName, repeatSyllables } = state.settings;
  useEffect(() => setSpeechPrefs({ rate: speechRate, voiceName, repeatSyllables }), [speechRate, voiceName, repeatSyllables]);

  // Yeni kazanılan rozetleri bildirim için yakala (ilk yüklemedekiler hariç)
  const knownBadges = useRef<string[]>(state.progress.badges);
  useEffect(() => {
    const fresh = state.progress.badges.filter((id) => !knownBadges.current.includes(id));
    knownBadges.current = state.progress.badges;
    if (fresh.length) setNewBadges((b) => [...b, ...BADGES.filter((d) => fresh.includes(d.id))]);
  }, [state.progress.badges]);

  // Rütbe atlama: yıldızlar bir eşiği geçince kutla (ilk yükleme ve sıfırlama kutlanmaz)
  const knownRank = useRef(rankIndexFor(state.progress.stars));
  useEffect(() => {
    const idx = rankIndexFor(state.progress.stars);
    if (idx > knownRank.current) setRankUp(HERO_RANKS[idx]);
    knownRank.current = idx;
  }, [state.progress.stars]);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setState((s) => {
      const settings = { ...s.settings, ...patch };
      return { ...s, settings, progress: withBadges(s.progress, settings) };
    });
  }, []);

  const award = useCallback((stars: number, counter?: keyof ProgressCounters) => {
    setState((s) => {
      let p = touchStreak(s.progress);
      p = { ...p, stars: p.stars + Math.max(0, stars) };
      if (counter) p = { ...p, counters: { ...p.counters, [counter]: p.counters[counter] + 1 } };
      // Oyun yıldızları Yıldız Atölyesi'nde de harcanabilir (toplam/rütbe yıldızı düşmez)
      if (counter === 'games') p = { ...p, game: { ...p.game, spendableStars: p.game.spendableStars + Math.max(0, stars) } };
      return { ...s, progress: withBadges(p, s.settings) };
    });
  }, []);

  const recordPractice = useCallback((text: string, ok: boolean) => {
    const key = text.trim();
    if (!key) return;
    setState((s) => {
      const prev = s.progress.practice[key] ?? { ok: 0, miss: 0, last: '' };
      const next = { ok: prev.ok + (ok ? 1 : 0), miss: prev.miss + (ok ? 0 : 1), last: today() };
      return { ...s, progress: { ...s.progress, practice: { ...s.progress.practice, [key]: next } } };
    });
  }, []);

  const stateRef = useRef(state);
  stateRef.current = state;

  const completeStage = useCallback((gameId: GameId, stage: number, stageStars: number, earned: number) => {
    setState((s) => {
      let p = touchStreak(s.progress);
      const prev = p.game.stages[gameId] ?? Array<number>(STAGE_COUNT).fill(0);
      const stages = { ...p.game.stages, [gameId]: prev.map((v, i) => (i === stage - 1 ? Math.max(v, stageStars) : v)) };
      p = {
        ...p,
        stars: p.stars + Math.max(0, earned),
        counters: { ...p.counters, games: p.counters.games + 1 },
        game: { ...p.game, stages, spendableStars: p.game.spendableStars + Math.max(0, earned) },
      };
      return { ...s, progress: withBadges(p, s.settings) };
    });
  }, []);

  const selectHero = useCallback((id: string) => {
    setState((s) => ({ ...s, progress: { ...s.progress, game: { ...s.progress.game, heroId: id } } }));
  }, []);

  const buyItem = useCallback((id: string) => {
    const item = itemById(id);
    const g = stateRef.current.progress.game;
    if (!item || g.owned.includes(id) || g.spendableStars < item.price) return false;
    setState((s) => {
      const gg = s.progress.game;
      if (gg.owned.includes(id) || gg.spendableStars < item.price) return s;
      return {
        ...s,
        progress: {
          ...s.progress,
          game: { ...gg, spendableStars: gg.spendableStars - item.price, owned: [...gg.owned, id], equipped: { ...gg.equipped, [item.slot]: id } },
        },
      };
    });
    return true;
  }, []);

  const equipItem = useCallback((id: string) => {
    const item = itemById(id);
    if (!item) return;
    setState((s) =>
      s.progress.game.owned.includes(id)
        ? { ...s, progress: { ...s.progress, game: { ...s.progress.game, equipped: { ...s.progress.game.equipped, [item.slot]: id } } } }
        : s,
    );
  }, []);

  const recordSyllable = useCallback((syl: string, ok: boolean) => {
    const key = syl.trim().toLocaleLowerCase('tr-TR');
    if (!key) return;
    setState((s) => {
      const ws = s.progress.game.weakSyllables;
      const prev = ws[key] ?? { ok: 0, miss: 0 };
      const next = { ok: prev.ok + (ok ? 1 : 0), miss: prev.miss + (ok ? 0 : 1) };
      return { ...s, progress: { ...s.progress, game: { ...s.progress.game, weakSyllables: { ...ws, [key]: next } } } };
    });
  }, []);

  const resetProgress = useCallback(() => {
    setState((s) => ({ ...s, progress: DEFAULT_STATE.progress }));
  }, []);

  const learned = useMemo(() => lettersUpTo(state.settings.currentLetter), [state.settings.currentLetter]);
  const weak = useMemo(() => weakWords(state.progress.practice), [state.progress.practice]);
  const weakSyllables = useMemo(
    () =>
      Object.entries(state.progress.game.weakSyllables)
        .filter(([, v]) => v.miss > v.ok)
        .sort((a, b) => b[1].miss - b[1].ok - (a[1].miss - a[1].ok))
        .map(([k]) => k),
    [state.progress.game.weakSyllables],
  );

  const value = useMemo<AppContextValue>(
    () => ({
      settings: state.settings,
      progress: state.progress,
      learned,
      weak,
      updateSettings,
      award,
      recordPractice,
      resetProgress,
      completeStage,
      selectHero,
      buyItem,
      equipItem,
      recordSyllable,
      weakSyllables,
      newBadges,
      dismissBadges: () => setNewBadges([]),
      rankUp,
      dismissRankUp: () => setRankUp(null),
    }),
    [state, learned, weak, weakSyllables, updateSettings, award, recordPractice, resetProgress, completeStage, selectHero, buyItem, equipItem, recordSyllable, newBadges, rankUp],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp, AppProvider içinde kullanılmalı');
  return v;
}
