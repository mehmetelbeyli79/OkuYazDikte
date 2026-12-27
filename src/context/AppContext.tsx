import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { lettersUpTo } from '../data/mebCurriculum';
import { BADGES, CHESS_PLAY_LEVELS, DEFAULT_BILSEM, DEFAULT_EXTRA, S12_IDS, S3_IDS, type BadgeDef, type ChessPlayStats, type BilsemProgress, type ExtraProgress, type ProgressCounters } from '../data/badges';
import { practiceStars } from '../lib/bilsem';
import { s3Gain, s3LearnGain } from '../lib/s3Gain';

const count = (v: unknown) => Math.max(0, Math.floor(Number(v) || 0));
/** Satranç maç sayaçları: negatif, kesirli ya da bozuk değerler 0 olur */
const BADGE_IDS = new Set(BADGES.map((b) => b.id));

function sanitizeChessPlay(v: unknown): ChessPlayStats {
  const o = (v && typeof v === 'object' ? v : {}) as Partial<Record<keyof ChessPlayStats, unknown>>;
  const w = Array.isArray(o.wins) ? o.wins : [];
  return { wins: Array.from({ length: CHESS_PLAY_LEVELS }, (_, i) => count(w[i])), draws: count(o.draws), losses: count(o.losses) };
}

/** Kayıttaki BİLSEM ilerlemesini güvenli hâle getir (eski/bozuk kayıtlar için) */
function sanitizeBilsem(b: Partial<BilsemProgress> | undefined): BilsemProgress {
  const n = (v: unknown, max = 1e9) => Math.max(0, Math.min(max, Math.floor(Number(v) || 0)));
  const levels: Record<string, number[]> = {};
  if (b?.levels && typeof b.levels === 'object')
    for (const [k, arr] of Object.entries(b.levels)) if (Array.isArray(arr)) levels[k] = arr.slice(0, 5).map((v) => n(v, 3));
  const s3: BilsemProgress['s3'] = { best: {}, ogren: [], drafts: {} };
  for (const id of [...S12_IDS, ...S3_IDS]) {
    if (b?.s3?.best?.[id] !== undefined) s3.best[id] = n(b.s3.best[id], 100);
    if (Array.isArray(b?.s3?.ogren) && b.s3.ogren.includes(id)) s3.ogren.push(id);
    for (const key of [`${id}:sinav`, `${id}:ogren`]) {
      const d = b?.s3?.drafts?.[key];
      if (Array.isArray(d)) s3.drafts[key] = d.slice(0, 50).map((v) => (Number.isInteger(v) && v >= 0 && v < 6 ? v : -1));
    }
  }
  return { ...DEFAULT_BILSEM, s3, levels, correct: n(b?.correct), answered: n(b?.answered), exams: n(b?.exams), bestMini: n(b?.bestMini, 100), bestBuyuk: n(b?.bestBuyuk, 100) };
}
import { DAILY_CHEST_STARS, dailyDone, pickDailyTasks, type DailyKind, type DailyState } from '../data/dailyTasks';
import { HERO_RANKS, rankIndexFor, type HeroRank } from '../data/heroRanks';
import { DEFAULT_HERO_ID } from '../data/heroes';
import { FREE_ITEMS, itemById, type ShopSlot } from '../data/shopItems';
import { GAME_IDS, STAGE_COUNT, type GameId } from '../data/stages';
import type { AnalyzerConfig } from '../lib/handwriting';
import { setSpeechPrefs, type VoiceGender } from '../lib/speech';
import { defaultCloudVoice, setCloudConfig } from '../lib/cloudVoice';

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
  /** Bulut sesi (Gemini TTS): açıksa ve anahtar varsa tüm metinler bu sesle okunur, cihazda önbelleğe alınır */
  cloudVoice: boolean;
  /** Gemini hazır ses adı (ör. Achird); boşsa ses tipine göre otomatik */
  cloudVoiceName: string;
  /** İstenen ses tipi: cihazda o tipte ses varsa önce o seçilir */
  voiceGender: VoiceGender;
  /** Ses kalınlığı (1 = doğal, küçük = kalın) */
  voicePitch: number;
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
  /** Okuma Atölyesi, kahraman ve azim istatistikleri */
  extra: ExtraProgress;
  /** Günlük 3 görev */
  daily: DailyState;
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
  version: 6;
  settings: Settings;
  progress: Progress;
}

const STORAGE_KEY = 'okuyaz:v1';

const DEFAULT_STATE: PersistedState = {
  version: 6,
  settings: {
    childName: '',
    currentLetter: 'l',
    syllableColors: true,
    speechRate: 0.75,
    voiceName: '',
    repeatSyllables: true,
    analyzer: { provider: 'otomatik', model: '', apiKey: '', proxyUrl: '' },
    ttsModel: '',
    cloudVoice: false,
    cloudVoiceName: '',
    voiceGender: 'erkek',
    voicePitch: 1,
  },
  progress: {
    stars: 0,
    streak: 0,
    lastActiveDate: null,
    badges: [],
    counters: { tracing: 0, reading: 0, dictation: 0, syllables: 0, games: 0 },
    practice: {},
    game: DEFAULT_GAME,
    extra: DEFAULT_EXTRA,
    daily: { date: '', tasks: [], counts: {}, chestOpened: false },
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
    // v5 → v6: ses tipi seçimi eklendi; bulut sesi artık ses tipine göre otomatik (eski varsayılan Sulafat'tı)
    if ((parsed.version ?? 1) < 6 && settings.cloudVoiceName === 'Sulafat') settings.cloudVoiceName = '';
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
    // v4 → v5: Okuma Atölyesi istatistikleri ve günlük görevler
    const x = parsed.progress?.extra;
    const extra: ExtraProgress = {
      ...DEFAULT_EXTRA,
      ...x,
      storyIds: Array.isArray(x?.storyIds) ? x.storyIds : [],
      gamesPlayed: Array.isArray(x?.gamesPlayed) ? x.gamesPlayed : [],
      powerUses: { ...x?.powerUses },
      kumbara: { ...x?.kumbara },
      cesmeLevel: Math.max(0, Math.floor(Number(x?.cesmeLevel) || 0)),
      saklambac: Array.isArray(x?.saklambac) ? x.saklambac.map((v: unknown) => Math.max(0, Math.min(3, Number(v) || 0))) : [],
      friendsFound: Array.isArray(x?.friendsFound) ? x.friendsFound.filter((v: unknown) => typeof v === 'string') : [],
      bilsem: sanitizeBilsem(x?.bilsem),
      chess: Object.fromEntries(Object.entries(x?.chess && typeof x.chess === 'object' ? x.chess : {}).map(([k, v]) => [k, Math.max(0, Math.min(3, Number(v) || 0))])),
      simit: Array.isArray(x?.simit) ? x.simit.map((v: unknown) => Math.max(0, Math.min(3, Number(v) || 0))) : [],
      kilim: Array.isArray(x?.kilim) ? x.kilim.map((v: unknown) => Math.max(0, Math.min(2, Number(v) || 0))) : [],
      lokum: Array.isArray(x?.lokum) ? x.lokum.map((v: unknown) => Math.max(0, Math.min(2, Number(v) || 0))) : [],
      cini: Array.isArray(x?.cini) ? x.cini.map((v: unknown) => Math.max(0, Math.min(2, Number(v) || 0))) : [],
      sudoku: Array.isArray(x?.sudoku) ? x.sudoku.map((v: unknown) => Math.max(0, Math.min(2, Number(v) || 0))) : [],
      chessPlay: sanitizeChessPlay(x?.chessPlay),
      nehir: Array.isArray(x?.nehir) ? x.nehir.slice(0, 50).map((v: unknown) => Math.max(0, Math.min(2, Number(v) || 0))) : [],
      hanoi: Array.isArray(x?.hanoi) ? x.hanoi.slice(0, 50).map((v: unknown) => Math.max(0, Math.min(2, Number(v) || 0))) : [],
      isik: [0, 1].map((i) => (Array.isArray(x?.isik) ? Math.max(0, Math.min(20, Math.floor(Number(x.isik[i]) || 0))) : 0)),
      wordGames: [0, 1, 2].map((i) => (Array.isArray(x?.wordGames) ? Math.max(0, Math.floor(Number(x.wordGames[i]) || 0)) : 0)),
    };
    const d = parsed.progress?.daily;
    const daily: DailyState =
      d && typeof d.date === 'string' && Array.isArray(d.tasks)
        ? { date: d.date, tasks: d.tasks, counts: { ...d.counts }, chestOpened: !!d.chestOpened }
        : DEFAULT_STATE.progress.daily;
    return {
      version: 6,
      settings,
      progress: {
        ...DEFAULT_STATE.progress,
        ...parsed.progress,
        counters: { ...DEFAULT_STATE.progress.counters, ...parsed.progress?.counters },
        // kaldırılmış ya da bozuk rozet kimliklerini at
        badges: Array.isArray(parsed.progress?.badges) ? [...new Set<string>(parsed.progress.badges.filter((id: unknown) => typeof id === 'string' && BADGE_IDS.has(id)))] : [],
        practice: { ...parsed.progress?.practice },
        game,
        extra,
        daily,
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

/** Bugünün görev kaydı (gün değiştiyse yeni 3 görev) */
function ensureDaily(p: Progress): Progress {
  const t = today();
  if (p.daily.date === t) return p;
  return { ...p, daily: { date: t, tasks: pickDailyTasks(t, weakWords(p.practice).length > 0), counts: {}, chestOpened: false } };
}

/** Günlük görev sayacını artır */
function bumpDaily(p: Progress, kind: DailyKind, n = 1): Progress {
  const q = ensureDaily(p);
  return { ...q, daily: { ...q.daily, counts: { ...q.daily.counts, [kind]: (q.daily.counts[kind] ?? 0) + n } } };
}

const COUNTER_DAILY: Partial<Record<keyof ProgressCounters, DailyKind>> = { tracing: 'yazi', reading: 'okuma', dictation: 'dikte' };

/** Okuma Atölyesi etkinlikleri */
export type ActivityKind = 'story' | 'listening' | 'fluency';

/** Saf fonksiyon: kazanılan yeni rozetleri ilerlemeye ekler */
function withBadges(p: Progress, s: Settings): Progress {
  const ctx = { stars: p.stars, streak: p.streak, counters: p.counters, currentLetter: s.currentLetter, extra: p.extra, stages: p.game.stages };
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
  /** Okuma Atölyesi etkinliği bitti: yıldız + istatistik + günlük görev */
  recordActivity: (kind: ActivityKind, opts: { stars: number; id?: string; perfect?: boolean }) => void;
  /** Oyun istatistikleri: güç kullanımı, seri, oynanan oyun */
  noteGame: (n: { power?: string; streak?: number; played?: GameId }) => void;
  /** Hata Kumbarası denemesi; 3 üst üste doğru → temizlenir (+15 ⭐). Yeni seri ve temizlendi mi döner. */
  kumbaraAttempt: (word: string, ok: boolean) => { streak: number; cleared: boolean };
  /** Bugünün görevleri (gün değiştiyse sıfırlanmış hâli) */
  daily: DailyState;
  /** Günlük Sürpriz Sandık: 3 görev bittiyse +50 ⭐ */
  openDailyChest: () => boolean;
  /** Çeşme Yolu: seviye bitti; ilk kez bitince +2 ⭐ (dönüş: kazanılan yıldız) */
  completeCesme: (level: number) => number;
  /** Saklambaç: seviye bitti (1–3 yıldız, bulunan tayfa); ilk bitiş +2 ⭐, ilk kez 3 yıldız +1 ⭐ */
  completeSaklambac: (level: number, stars: number, friends: string[]) => number;
  /** Lokumcu Dükkânı: seviye bitti; ilk bitiş +2 ⭐, ilk kez ipucusuz bitiş +1 ⭐ */
  completeLokum: (level: number, clean: boolean) => number;
  /** BİLSEM çalışma seti bitti (8 soru): ilk geçiş +2 ⭐, ilk 3 yıldız +1 ⭐ */
  completeBilsemPractice: (cat: string, level: number, correct: number, total: number) => number;
  /** BİLSEM denemesi bitti: her 5 doğruya +1 ⭐; ilk kez %80+ olursa +3 ⭐ */
  completeBilsemExam: (kind: 'mini' | 'buyuk', correct: number, total: number) => number;
  /** Sınıf denemesi bitti. Sınav: en iyi sonucu geçtikçe yıldız; öğrenerek çözme: ilk bitiş +3 ⭐ */
  completeS3Exam: (id: string, mode: 'sinav' | 'ogren', correct: number, blank: number, total: number) => number;
  /** Yarım kalan sınıf denemesini sakla (null: sil) */
  saveS3Draft: (id: string, mode: 'sinav' | 'ogren', picks: number[] | null) => void;
  /** Satranç dersi bitti (1–3 yıldız): ilk bitiş +3 ⭐, ilk 3 yıldız +2 ⭐ */
  completeChessLesson: (id: string, stars: number) => number;
  /** Simit Arabası seviyesi (1–3 yıldız): ilk bitiş +2 ⭐, ilk 3 yıldız +1 ⭐ */
  completeSimit: (level: number, stars: number) => number;
  /** Kilim Atölyesi seviyesi: ilk bitiş +2 ⭐, ilk ipucusuz bitiş +1 ⭐ */
  completeKilim: (level: number, clean: boolean) => number;
  /** Gizli Çini seviyesi: ilk bitiş +2 ⭐, ilk ipucusuz bitiş +1 ⭐ */
  completeCini: (level: number, clean: boolean) => number;
  /** Lale Sudoku seviyesi: ilk bitiş +2 ⭐, ilk ipucusuz bitiş +1 ⭐ */
  completeSudoku: (level: number, clean: boolean) => number;
  /** Bilgisayarla satranç maçı bitti (level: 0 Çırak, 1 Kalfa, 2 Usta); kazanılan yıldızı döndürür */
  /** Karşıya Geçirme bulmacası: ilk bitiş +2 ⭐, ilk temiz bitiş +1 ⭐ */
  completeNehir: (level: number, clean: boolean) => number;
  /** Halka Kulesi: ilk bitiş +2 ⭐, ilk en az hamleyle bitiş +1 ⭐ */
  completeHanoi: (level: number, perfect: boolean) => number;
  /** Işık Hafızası oyunu bitti (mode 0 sırayla, 1 tersten): yeni rekorun her adımı +1 ⭐ (en çok 5) */
  finishIsik: (mode: number, span: number) => number;
  /** Okuma yazma oyunlarında biten tur (0 Bulmaca, 1 Oku ve Bul, 2 Kelime Hafızası) */
  noteWordGame: (game: number) => void;
  finishChessGame: (level: number, result: 'win' | 'draw' | 'loss') => number;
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
  // sabit kimlik: rozet bildirimi her kayıtta yeniden kutlama başlatmasın
  const dismissBadges = useCallback(() => setNewBadges([]), []);
  const [rankUp, setRankUp] = useState<HeroRank | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* gizli mod / kota dolu — uygulama yine çalışır */
    }
  }, [state]);

  const { speechRate, voiceName, repeatSyllables, voiceGender, voicePitch } = state.settings;
  useEffect(
    () => setSpeechPrefs({ rate: speechRate, voiceName, repeatSyllables, gender: voiceGender, pitch: voicePitch }),
    [speechRate, voiceName, repeatSyllables, voiceGender, voicePitch],
  );
  const { cloudVoice, cloudVoiceName, ttsModel } = state.settings;
  const apiKey = state.settings.analyzer.apiKey;
  useEffect(
    () => setCloudConfig({ enabled: cloudVoice, voice: cloudVoiceName || defaultCloudVoice(voiceGender), apiKey: (apiKey ?? '').trim(), model: ttsModel }),
    [cloudVoice, cloudVoiceName, apiKey, ttsModel, voiceGender],
  );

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
      const dk = counter && COUNTER_DAILY[counter];
      if (dk) p = bumpDaily(p, dk);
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
      p = bumpDaily(p, 'oyun');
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

  const recordActivity = useCallback((kind: ActivityKind, opts: { stars: number; id?: string; perfect?: boolean }) => {
    setState((s) => {
      let p = touchStreak(s.progress);
      const x = p.extra;
      p = {
        ...p,
        stars: p.stars + Math.max(0, opts.stars),
        extra:
          kind === 'story'
            ? { ...x, storiesDone: x.storiesDone + 1, storyIds: opts.id && !x.storyIds.includes(opts.id) ? [...x.storyIds, opts.id] : x.storyIds }
            : kind === 'listening'
              ? { ...x, listeningDone: x.listeningDone + 1, listeningPerfect: x.listeningPerfect + (opts.perfect ? 1 : 0) }
              : { ...x, fluencyDone: x.fluencyDone + 1 },
      };
      p = bumpDaily(p, kind === 'story' ? 'hikaye' : kind === 'listening' ? 'dinle' : 'akici');
      return { ...s, progress: withBadges(p, s.settings) };
    });
  }, []);

  const noteGame = useCallback((n: { power?: string; streak?: number; played?: GameId }) => {
    setState((s) => {
      const x = s.progress.extra;
      const next: ExtraProgress = {
        ...x,
        powerUses: n.power ? { ...x.powerUses, [n.power]: (x.powerUses[n.power] ?? 0) + 1 } : x.powerUses,
        bestStreak: Math.max(x.bestStreak, n.streak ?? 0),
        gamesPlayed: n.played && !x.gamesPlayed.includes(n.played) ? [...x.gamesPlayed, n.played] : x.gamesPlayed,
      };
      if (next.powerUses === x.powerUses && next.bestStreak === x.bestStreak && next.gamesPlayed === x.gamesPlayed) return s;
      return { ...s, progress: withBadges({ ...s.progress, extra: next }, s.settings) };
    });
  }, []);

  const kumbaraAttempt = useCallback((word: string, ok: boolean) => {
    const cur = stateRef.current.progress.extra.kumbara[word] ?? 0;
    const streak = ok ? cur + 1 : 0;
    const cleared = streak >= 3;
    setState((s) => {
      let p = s.progress;
      const kumbara = { ...p.extra.kumbara };
      if (cleared) {
        delete kumbara[word];
        // Öğrenildi: başarı sayısı hatayı geçsin → zorlanılanlar listesinden düşer
        const prev = p.practice[word] ?? { ok: 0, miss: 0, last: '' };
        p = touchStreak(p);
        p = {
          ...p,
          stars: p.stars + 15,
          practice: { ...p.practice, [word]: { ok: Math.max(prev.ok, prev.miss) + 1, miss: prev.miss, last: today() } },
          extra: { ...p.extra, kumbara, weakCleared: p.extra.weakCleared + 1 },
        };
      } else {
        kumbara[word] = streak;
        p = { ...p, extra: { ...p.extra, kumbara } };
      }
      if (ok) p = bumpDaily(p, 'kumbara');
      return { ...s, progress: withBadges(p, s.settings) };
    });
    return { streak: cleared ? 3 : streak, cleared };
  }, []);

  const completeCesme = useCallback((level: number) => {
    const first = level > stateRef.current.progress.extra.cesmeLevel;
    if (!first) return 0;
    setState((s) => {
      if (level <= s.progress.extra.cesmeLevel) return s;
      const p = touchStreak(s.progress);
      return { ...s, progress: withBadges({ ...p, stars: p.stars + 2, extra: { ...p.extra, cesmeLevel: level } }, s.settings) };
    });
    return 2;
  }, []);

  const completeSaklambac = useCallback((level: number, stars: number, friends: string[]) => {
    const prev = stateRef.current.progress.extra.saklambac[level - 1] ?? 0;
    const gain = (prev === 0 ? 2 : 0) + (stars >= 3 && prev < 3 ? 1 : 0);
    setState((s) => {
      const x = s.progress.extra;
      const arr = [...x.saklambac];
      while (arr.length < level) arr.push(0);
      arr[level - 1] = Math.max(arr[level - 1], stars);
      const found = [...new Set([...x.friendsFound, ...friends])];
      const p = touchStreak(s.progress);
      return { ...s, progress: withBadges({ ...p, stars: p.stars + gain, extra: { ...p.extra, saklambac: arr, friendsFound: found } }, s.settings) };
    });
    return gain;
  }, []);

  const completeLokum = useCallback((level: number, clean: boolean) => {
    const prev = stateRef.current.progress.extra.lokum[level - 1] ?? 0;
    const result = clean ? 2 : 1;
    const gain = (prev === 0 ? 2 : 0) + (clean && prev < 2 ? 1 : 0);
    setState((s) => {
      const x = s.progress.extra;
      const arr = [...x.lokum];
      while (arr.length < level) arr.push(0);
      arr[level - 1] = Math.max(arr[level - 1], result);
      const p = touchStreak(s.progress);
      return { ...s, progress: withBadges({ ...p, stars: p.stars + gain, extra: { ...p.extra, lokum: arr } }, s.settings) };
    });
    return gain;
  }, []);

  const completeBilsemPractice = useCallback((cat: string, level: number, correct: number, total: number) => {
    const prev = stateRef.current.progress.extra.bilsem.levels[cat]?.[level - 1] ?? 0;
    const stars = practiceStars(correct);
    const gain = (prev === 0 && stars > 0 ? 2 : 0) + (stars === 3 && prev < 3 ? 1 : 0);
    setState((s) => {
      const b = s.progress.extra.bilsem;
      const arr = [...(b.levels[cat] ?? [])];
      while (arr.length < level) arr.push(0);
      arr[level - 1] = Math.max(arr[level - 1], stars);
      const p = touchStreak(s.progress);
      const bilsem = { ...b, levels: { ...b.levels, [cat]: arr }, correct: b.correct + correct, answered: b.answered + total };
      return { ...s, progress: withBadges({ ...p, stars: p.stars + gain, extra: { ...p.extra, bilsem } }, s.settings) };
    });
    return gain;
  }, []);

  const completeBilsemExam = useCallback((kind: 'mini' | 'buyuk', correct: number, total: number) => {
    const pct = total ? Math.round((correct / total) * 100) : 0;
    const b0 = stateRef.current.progress.extra.bilsem;
    const best0 = kind === 'mini' ? b0.bestMini : b0.bestBuyuk;
    const gain = Math.floor(correct / 5) + (pct >= 80 && best0 < 80 ? 3 : 0);
    setState((s) => {
      const b = s.progress.extra.bilsem;
      const p = touchStreak(s.progress);
      const bilsem = {
        ...b,
        correct: b.correct + correct,
        answered: b.answered + total,
        exams: b.exams + 1,
        bestMini: kind === 'mini' ? Math.max(b.bestMini, pct) : b.bestMini,
        bestBuyuk: kind === 'buyuk' ? Math.max(b.bestBuyuk, pct) : b.bestBuyuk,
      };
      return { ...s, progress: withBadges({ ...p, stars: p.stars + gain, extra: { ...p.extra, bilsem } }, s.settings) };
    });
    return gain;
  }, []);

  const completeS3Exam = useCallback((id: string, mode: 'sinav' | 'ogren', correct: number, blank: number, total: number) => {
    const s0 = stateRef.current.progress.extra.bilsem.s3;
    const learnDone = mode === 'ogren' && blank === 0 && !s0.ogren.includes(id);
    const gain = mode === 'sinav' ? s3Gain(correct, total, s0.best[id] ?? 0) : learnDone ? s3LearnGain : 0;
    const pct = total ? Math.round((correct / total) * 100) : 0;
    setState((s) => {
      const b = s.progress.extra.bilsem;
      const p = touchStreak(s.progress);
      const { [`${id}:${mode}`]: _done, ...drafts } = b.s3.drafts;
      const bilsem = {
        ...b,
        correct: b.correct + correct,
        answered: b.answered + total - blank,
        s3: {
          drafts,
          best: mode === 'sinav' ? { ...b.s3.best, [id]: Math.max(b.s3.best[id] ?? 0, pct) } : b.s3.best,
          ogren: learnDone ? [...b.s3.ogren, id] : b.s3.ogren,
        },
      };
      return { ...s, progress: withBadges({ ...p, stars: p.stars + gain, extra: { ...p.extra, bilsem } }, s.settings) };
    });
    return gain;
  }, []);

  const saveS3Draft = useCallback((id: string, mode: 'sinav' | 'ogren', picks: number[] | null) => {
    setState((s) => {
      const b = s.progress.extra.bilsem;
      const { [`${id}:${mode}`]: _old, ...rest } = b.s3.drafts;
      const drafts = picks ? { ...rest, [`${id}:${mode}`]: picks } : rest;
      return { ...s, progress: { ...s.progress, extra: { ...s.progress.extra, bilsem: { ...b, s3: { ...b.s3, drafts } } } } };
    });
  }, []);

  const completeChessLesson = useCallback((id: string, stars: number) => {
    const prev = stateRef.current.progress.extra.chess[id] ?? 0;
    const gain = (prev === 0 ? 3 : 0) + (stars >= 3 && prev < 3 ? 2 : 0);
    setState((s) => {
      const x = s.progress.extra;
      const p = touchStreak(s.progress);
      return { ...s, progress: withBadges({ ...p, stars: p.stars + gain, extra: { ...p.extra, chess: { ...x.chess, [id]: Math.max(x.chess[id] ?? 0, stars) } } }, s.settings) };
    });
    return gain;
  }, []);

  /** Seviye dizisi tutan oyunlar için ortak kayıt: ilk bitiş +2, en yüksek sonuca ilk ulaşma +1 */
  const levelResult = useCallback((key: 'simit' | 'kilim' | 'lokum' | 'cini' | 'sudoku' | 'nehir' | 'hanoi', level: number, result: number, top: number) => {
    const prev = stateRef.current.progress.extra[key][level - 1] ?? 0;
    const gain = (prev === 0 ? 2 : 0) + (result >= top && prev < top ? 1 : 0);
    setState((s) => {
      const arr = [...s.progress.extra[key]];
      while (arr.length < level) arr.push(0);
      arr[level - 1] = Math.max(arr[level - 1], result);
      const p = touchStreak(s.progress);
      return { ...s, progress: withBadges({ ...p, stars: p.stars + gain, extra: { ...p.extra, [key]: arr } }, s.settings) };
    });
    return gain;
  }, []);
  const completeSimit = useCallback((level: number, stars: number) => levelResult('simit', level, stars, 3), [levelResult]);
  const completeKilim = useCallback((level: number, clean: boolean) => levelResult('kilim', level, clean ? 2 : 1, 2), [levelResult]);
  const completeCini = useCallback((level: number, clean: boolean) => levelResult('cini', level, clean ? 2 : 1, 2), [levelResult]);
  const completeSudoku = useCallback((level: number, clean: boolean) => levelResult('sudoku', level, clean ? 2 : 1, 2), [levelResult]);
  const completeNehir = useCallback((level: number, clean: boolean) => levelResult('nehir', level, clean ? 2 : 1, 2), [levelResult]);
  const completeHanoi = useCallback((level: number, perfect: boolean) => levelResult('hanoi', level, perfect ? 2 : 1, 2), [levelResult]);
  const finishIsik = useCallback((mode: number, span: number) => {
    const prev = stateRef.current.progress.extra.isik[mode] ?? 0;
    const gain = span > prev ? Math.min(5, span - prev) : 0;
    setState((s) => {
      const isik = [...s.progress.extra.isik];
      isik[mode] = Math.max(isik[mode] ?? 0, span);
      const p = touchStreak(s.progress);
      return { ...s, progress: withBadges({ ...p, stars: p.stars + gain, extra: { ...p.extra, isik } }, s.settings) };
    });
    return gain;
  }, []);
  const noteWordGame = useCallback((game: number) => {
    setState((s) => {
      const wordGames = [...s.progress.extra.wordGames];
      wordGames[game] = (wordGames[game] ?? 0) + 1;
      return { ...s, progress: withBadges({ ...s.progress, extra: { ...s.progress.extra, wordGames } }, s.settings) };
    });
  }, []);

  /** Bilgisayarla satranç maçı bitti. Galibiyet: Çırak +3, Kalfa +6, Usta +10 ⭐; beraberlik +1 ⭐; yenilgi 0 */
  const finishChessGame = useCallback((level: number, result: 'win' | 'draw' | 'loss') => {
    const gain = result === 'win' ? ([3, 6, 10][level] ?? 3) : result === 'draw' ? 1 : 0;
    setState((s) => {
      const c = s.progress.extra.chessPlay;
      const chessPlay: ChessPlayStats = {
        wins: c.wins.map((w, i) => (result === 'win' && i === level ? w + 1 : w)),
        draws: c.draws + (result === 'draw' ? 1 : 0),
        losses: c.losses + (result === 'loss' ? 1 : 0),
      };
      const p = touchStreak(s.progress);
      return { ...s, progress: withBadges({ ...p, stars: p.stars + gain, extra: { ...p.extra, chessPlay } }, s.settings) };
    });
    return gain;
  }, []);

  const openDailyChest = useCallback(() => {
    const d = ensureDaily(stateRef.current.progress).daily;
    if (d.chestOpened || !dailyDone(d)) return false;
    setState((s) => {
      const p = ensureDaily(s.progress);
      if (p.daily.chestOpened || !dailyDone(p.daily)) return s;
      return { ...s, progress: withBadges({ ...p, stars: p.stars + DAILY_CHEST_STARS, daily: { ...p.daily, chestOpened: true } }, s.settings) };
    });
    return true;
  }, []);

  const resetProgress = useCallback(() => {
    setState((s) => ({ ...s, progress: DEFAULT_STATE.progress }));
  }, []);

  const learned = useMemo(() => lettersUpTo(state.settings.currentLetter), [state.settings.currentLetter]);
  const weak = useMemo(() => weakWords(state.progress.practice), [state.progress.practice]);
  const daily = useMemo(() => ensureDaily(state.progress).daily, [state.progress]);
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
      recordActivity,
      noteGame,
      kumbaraAttempt,
      daily,
      openDailyChest,
      completeCesme,
      completeSaklambac,
      completeLokum,
      completeBilsemPractice,
      completeBilsemExam,
      completeS3Exam,
      saveS3Draft,
      completeChessLesson,
      completeSimit,
      completeKilim,
      completeCini,
      completeSudoku,
      completeNehir,
      completeHanoi,
      finishIsik,
      noteWordGame,
      finishChessGame,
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
      dismissBadges,
      rankUp,
      dismissRankUp: () => setRankUp(null),
    }),
    [state, learned, weak, daily, recordActivity, noteGame, kumbaraAttempt, openDailyChest, completeCesme, completeSaklambac, completeLokum, completeBilsemPractice, completeBilsemExam, completeS3Exam, saveS3Draft, completeChessLesson, completeSimit, completeKilim, completeCini, completeSudoku, completeNehir, completeHanoi, finishIsik, noteWordGame, finishChessGame, weakSyllables, updateSettings, award, recordPractice, resetProgress, completeStage, selectHero, buyItem, equipItem, recordSyllable, newBadges, dismissBadges, rankUp],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp, AppProvider içinde kullanılmalı');
  return v;
}
