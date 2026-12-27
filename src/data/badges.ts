import { LETTER_GROUPS, LETTER_ORDER } from './mebCurriculum';
import { STORIES } from './storiesAndListening';
import { HEROES, isHeroUnlocked } from './heroes';
import { CATEGORIES as BILSEM_CATS, type Category as BilsemCat } from '../lib/bilsem';
import { LEVEL_COUNT as CINI_COUNT } from '../lib/ciniPuzzle';
import { LEVEL_COUNT as NEHIR_COUNT } from '../lib/riverPuzzle';
import { LEVEL_COUNT as HANOI_COUNT } from '../lib/hanoiPuzzle';

export interface ProgressCounters {
  tracing: number;
  reading: number;
  dictation: number;
  syllables: number;
  games: number;
}

/** Okuma Atölyesi, kahraman ve azim istatistikleri (rozetler ve günlük görevler için) */
export interface ExtraProgress {
  /** Okuduğunu anlama soruları tamamlanan hikâye sayısı (tekrarlar dahil) */
  storiesDone: number;
  /** Bitirilen farklı hikâyeler */
  storyIds: string[];
  listeningDone: number;
  /** Hatasız tamamlanan dinlediğini anlama sayısı */
  listeningPerfect: number;
  /** Kelime merdiveni + ritmik okuma çalışmaları */
  fluencyDone: number;
  /** Kahraman → güç kullanım sayısı */
  powerUses: Record<string, number>;
  /** Oyunlarda en uzun doğru serisi */
  bestStreak: number;
  /** Hata Kumbarası'nda öğrenilip temizlenen kelime sayısı */
  weakCleared: number;
  /** En az bir bölümüne başlanan oyunlar */
  gamesPlayed: string[];
  /** Hata Kumbarası: kelime → üst üste doğru sayısı */
  kumbara: Record<string, number>;
  /** Çeşme Yolu (rahatlatıcı bulmaca): tamamlanan en yüksek seviye */
  cesmeLevel: number;
  /** Çınar Sokağı Saklambaç: seviye başına en iyi yıldız (0 = oynanmadı) */
  saklambac: number[];
  /** Saklambaç'ta en az bir kez bulunan tayfa üyeleri (kahraman kimlikleri) */
  friendsFound: string[];
  /** Lokumcu Dükkânı: seviye başına sonuç (0 = oynanmadı, 1 = bitti, 2 = ipucusuz bitti) */
  lokum: number[];
  /** BİLSEM Hazırlık ilerlemesi */
  bilsem: BilsemProgress;
  /** Satranç Okulu: ders → en iyi yıldız (1–3) */
  chess: Record<string, number>;
  /** Simit Arabası: seviye başına en iyi yıldız (0 = oynanmadı) */
  simit: number[];
  /** Kilim Atölyesi: seviye başına sonuç (1 = bitti, 2 = ipucusuz) */
  kilim: number[];
  /** Gizli Çini (resimli mantık bulmacası): seviye başına sonuç (1 = bitti, 2 = ipucusuz) */
  cini: number[];
  /** Lale Sudoku: seviye başına sonuç (1 = bitti, 2 = ipucusuz) */
  sudoku: number[];
  /** Satranç Okulu, bilgisayarla oyun: seviye başına galibiyet (Çırak, Kalfa, Usta) */
  chessPlay: ChessPlayStats;
  /** Karşıya Geçirme: seviye başına sonuç (1 = bitti, 2 = ipucusuz ve kuralı bozmadan) */
  nehir: number[];
  /** Halka Kulesi: seviye başına sonuç (1 = bitti, 2 = en az hamleyle) */
  hanoi: number[];
  /** Işık Hafızası: [sırayla en uzun dizi, tersten en uzun dizi] */
  isik: number[];
  /** Okuma yazma oyunları: [Kelime Bulmacası, Oku ve Bul, Kelime Hafızası] biten tur sayısı */
  wordGames: number[];
}

export interface ChessPlayStats {
  wins: number[];
  draws: number;
  losses: number;
}
export const CHESS_PLAY_LEVELS = 3;

export interface BilsemProgress {
  /** tür → seviye başına en iyi yıldız (0 = geçilmedi) */
  levels: Record<string, number[]>;
  /** toplam doğru / cevaplanan soru */
  correct: number;
  answered: number;
  exams: number;
  /** en iyi deneme yüzdeleri */
  bestMini: number;
  bestBuyuk: number;
  /** sınıf denemeleri: 1.–2. sınıf (k1–k5) ve 3. sınıf (d1–d5) */
  s3: S3Progress;
}

export interface S3Progress {
  /** deneme → sınav olarak en iyi yüzde */
  best: Record<string, number>;
  /** öğrenerek çözme ödülü alınmış denemeler */
  ogren: string[];
  /** yarım kalanlar: `${deneme}:${sinav|ogren}` → verilen cevaplar (-1 = boş) */
  drafts: Record<string, number[]>;
}
/** 1. ve 2. sınıf denemeleri */
export const S12_IDS = ['k1', 'k2', 'k3', 'k4', 'k5'];
/** 3. sınıf denemeleri */
export const S3_IDS = ['d1', 'd2', 'd3', 'd4', 'd5'];
/** verilen denemelerin en iyi yüzdeleri (çözülmeyen 0) */
const sinifBest = (c: BadgeCtx, ids: string[]) => ids.map((id) => c.extra.bilsem.s3.best[id] ?? 0);

export const DEFAULT_BILSEM: BilsemProgress = { levels: {}, correct: 0, answered: 0, exams: 0, bestMini: 0, bestBuyuk: 0, s3: { best: {}, ogren: [], drafts: {} } };

export const DEFAULT_EXTRA: ExtraProgress = {
  storiesDone: 0,
  storyIds: [],
  listeningDone: 0,
  listeningPerfect: 0,
  fluencyDone: 0,
  powerUses: {},
  bestStreak: 0,
  weakCleared: 0,
  gamesPlayed: [],
  kumbara: {},
  cesmeLevel: 0,
  saklambac: [],
  friendsFound: [],
  lokum: [],
  bilsem: DEFAULT_BILSEM,
  chess: {},
  simit: [],
  kilim: [],
  cini: [],
  sudoku: [],
  chessPlay: { wins: [0, 0, 0], draws: 0, losses: 0 },
  nehir: [],
  hanoi: [],
  isik: [0, 0],
  wordGames: [0, 0, 0],
};

export interface BadgeCtx {
  stars: number;
  streak: number;
  counters: ProgressCounters;
  currentLetter: string;
  extra: ExtraProgress;
  /** Oyun → bölüm yıldızları */
  stages: Partial<Record<string, number[]>>;
}

export type BadgeCategory = 'genel' | 'okuma' | 'oyun' | 'kahraman' | 'bilsem' | 'satranc' | 'tarih';

export const BADGE_CATEGORIES: { id: BadgeCategory; title: string; emoji: string; colors: [string, string] }[] = [
  { id: 'genel', title: 'Genel Başarılar', emoji: '⭐', colors: ['#f59e0b', '#fde68a'] },
  { id: 'okuma', title: 'Okuma & Anlama', emoji: '📚', colors: ['#0ea5e9', '#bae6fd'] },
  { id: 'oyun', title: 'Oyun Ustası', emoji: '🎮', colors: ['#10b981', '#a7f3d0'] },
  { id: 'kahraman', title: 'Kahraman & Azim', emoji: '🦸', colors: ['#8b5cf6', '#ddd6fe'] },
  { id: 'bilsem', title: 'BİLSEM Yolu', emoji: '🧠', colors: ['#4f46e5', '#c7d2fe'] },
  { id: 'satranc', title: 'Satranç Okulu', emoji: '♟️', colors: ['#0f766e', '#99f6e4'] },
  { id: 'tarih', title: 'Türk Devletleri', emoji: '📜', colors: ['#b91c1c', '#fecaca'] },
];

export interface BadgeDef {
  id: string;
  emoji: string;
  title: string;
  description: string;
  category: BadgeCategory;
  earned: (c: BadgeCtx) => boolean;
}

const letterIndex = (c: BadgeCtx) => LETTER_ORDER.indexOf(c.currentLetter);
const stageDone = (c: BadgeCtx, game: string, n: number) => (c.stages[game]?.[n - 1] ?? 0) > 0;

/** Kahramanların hepsi (rozet: Kahraman Takımı) */
export const ALL_HERO_IDS = ['iskender', 'yigit', 'mavi-ay', 'icat', 'tikir', 'defne', 'deniz', 'bilge', 'efe', 'ada'];
const powers = (c: BadgeCtx, id: string) => c.extra.powerUses[id] ?? 0;
const totalPowers = (c: BadgeCtx) => Object.values(c.extra.powerUses).reduce((a, b) => a + b, 0);
const saklambacDone = (c: BadgeCtx) => c.extra.saklambac.filter((v) => v > 0).length;
const lokumDone = (c: BadgeCtx) => c.extra.lokum.filter((v) => v > 0).length;
const lokumClean = (c: BadgeCtx) => c.extra.lokum.filter((v) => v >= 2).length;
const bLevel = (c: BadgeCtx, cat: BilsemCat, lv: number) => (c.extra.bilsem.levels[cat]?.[lv - 1] ?? 0) > 0;
const bAll = (c: BadgeCtx, lv: number) => BILSEM_CATS.every((k) => bLevel(c, k.id, lv));
const bPerfectSets = (c: BadgeCtx) => Object.values(c.extra.bilsem.levels).reduce((a, arr) => a + arr.filter((v) => v >= 3).length, 0);
const BILSEM_MASTER: Record<BilsemCat, [string, string, string]> = {
  oruntu: ['🕵️', 'Örüntü Dedektifi', 'Örüntü'],
  matris: ['🔳', 'Matris Ustası', 'Matris'],
  farkli: ['🦅', 'Keskin Göz', 'Farklı Olan'],
  analoji: ['🔗', 'İlişki Kâşifi', 'Şekil İlişkisi'],
  sayma: ['🔢', 'Sayı Avcısı', 'Sayı ve Sayma'],
  kup: ['🧱', 'Küp Mimarı', 'Küp Sayma'],
  ayna: ['🪞', 'Ayna Ustası', 'Ayna ve Simetri'],
  dondurme: ['🌀', 'Döndürme Ustası', 'Döndürme'],
  parca: ['🧩', 'Yapboz Ustası', 'Eksik Parça'],
  hafiza: ['📸', 'Fotoğraf Hafızası', 'Görsel Hafıza'],
  katlama: ['🦢', 'Origami Ustası', 'Kâğıt Katlama'],
  gizli: ['🕶️', 'Gizli Şekil Avcısı', 'Gizli Şekil'],
  yol: ['🧭', 'Yol Bulucu', 'Yol Takibi'],
  terazi: ['🧮', 'Terazi Ustası', 'Terazi'],
  meyve: ['🍉', 'Meyve Matematikçisi', 'Meyve Hesabı'],
  makine: ['⚙️', 'Makine Mühendisi', 'Şekil Makinesi'],
};
const chessDone = (c: BadgeCtx, id: string) => (c.extra.chess[id] ?? 0) > 0;
const PIECE_LESSONS = ['kale', 'fil', 'vezir', 'sah', 'at', 'piyon'];
const ALL_CHESS = ['tahta', ...PIECE_LESSONS, 'dizilis', 'sahcek', 'mat'];
const simitDone = (c: BadgeCtx) => c.extra.simit.filter((v) => v > 0).length;
const simitPerfect = (c: BadgeCtx) => c.extra.simit.filter((v) => v >= 3).length;
const kilimDone = (c: BadgeCtx) => c.extra.kilim.filter((v) => v > 0).length;
const ciniDone = (c: BadgeCtx) => c.extra.cini.filter((v) => v > 0).length;
const ciniClean = (c: BadgeCtx) => c.extra.cini.filter((v) => v >= 2).length;
const sudokuDone = (c: BadgeCtx) => c.extra.sudoku.filter((v) => v > 0).length;
const sudokuClean = (c: BadgeCtx) => c.extra.sudoku.filter((v) => v >= 2).length;
const nehirDone = (c: BadgeCtx) => c.extra.nehir.filter((v) => v > 0).length;
const hanoiDone = (c: BadgeCtx) => c.extra.hanoi.filter((v) => v > 0).length;
const hanoiPerfect = (c: BadgeCtx) => c.extra.hanoi.filter((v) => v >= 2).length;
const word = (c: BadgeCtx, i: number) => c.extra.wordGames[i] ?? 0;
const chessWins = (c: BadgeCtx) => c.extra.chessPlay.wins.reduce((a, b) => a + b, 0);
const chessGames = (c: BadgeCtx) => chessWins(c) + c.extra.chessPlay.draws + c.extra.chessPlay.losses;

/** Türk Devletleri rozetleri: her biri bir devletten kısa bir bilgi ve uygulamadaki bir hedef */
const TARIH: BadgeDef[] = [
  { id: 'tarih-hun', category: 'tarih', emoji: '🐎', title: 'Mete Han’ın Onlu Düzeni', description: 'Asya Hun Devleti’nde Mete Han ordusunu onlu sisteme göre düzenledi: 10, 100, 1000. Sen de 100 oyun turu tamamladın!', earned: (c) => c.counters.games >= 100 },
  { id: 'tarih-gokturk', category: 'tarih', emoji: '🪨', title: 'Orhun Yazıtları', description: 'Göktürklerin taşlara kazıdığı Orhun Yazıtları, Türkçenin bilinen en eski yazılı metinlerindendir. Sen de 300 harf yazdın!', earned: (c) => c.counters.tracing >= 300 },
  { id: 'tarih-uygur', category: 'tarih', emoji: '🪵', title: 'Uygur Tahta Baskısı', description: 'Uygurlar yerleşik hayata geçti; kâğıt kullandı, tahta kalıplarla baskı yaparak kitap çoğalttı. Sen de 30 dikte yazdın!', earned: (c) => c.counters.dictation >= 30 },
  { id: 'tarih-kutadgu', category: 'tarih', emoji: '📘', title: 'Kutadgu Bilig', description: 'Karahanlılar döneminde Yusuf Has Hacib, “mutluluk veren bilgi” anlamına gelen Kutadgu Bilig’i yazdı. Sen de 30 hikâye okudun!', earned: (c) => c.extra.storiesDone >= 30 },
  { id: 'tarih-divan', category: 'tarih', emoji: '📗', title: 'Divanü Lügati’t-Türk', description: 'Kaşgarlı Mahmud, Türkçenin bilinen ilk sözlüklerinden Divanü Lügati’t-Türk’ü yazdı. Sen de 250 kez doğru okudun!', earned: (c) => c.counters.reading >= 250 },
  { id: 'tarih-gazneli', category: 'tarih', emoji: '💠', title: 'İlk Sultan', description: 'Gazneli Mahmud, “sultan” unvanını kullanan ilk Türk hükümdarıdır. Sen de 2000 yıldız toplayıp yıldızların sultanı oldun!', earned: (c) => c.stars >= 2000 },
  { id: 'tarih-nizamiye', category: 'tarih', emoji: '🏫', title: 'Nizamiye Medresesi', description: 'Büyük Selçuklular, zamanının en ünlü okulları olan Nizamiye Medreselerini kurdu. Sen de BİLSEM’de 300 doğru cevap verdin!', earned: (c) => c.extra.bilsem.correct >= 300 },
  { id: 'tarih-kervansaray', category: 'tarih', emoji: '🐫', title: 'Kervansaray', description: 'Anadolu Selçukluları ticaret yollarına kervansaraylar yaptırdı. Sen de Simit Arabası’nda 20 sokak, Çeşme Yolu’nda 20 bahçe açtın!', earned: (c) => simitDone(c) >= 20 && c.extra.cesmeLevel >= 20 },
  { id: 'tarih-rasathane', category: 'tarih', emoji: '🔭', title: 'Uluğ Bey Rasathanesi', description: 'Timurlu hükümdarı Uluğ Bey hem matematikçi hem gökbilimciydi; Semerkant’ta bir rasathane kurdu. Sen de 20 Lale Sudoku çözdün!', earned: (c) => sudokuDone(c) >= 20 },
  { id: 'tarih-tacmahal', category: 'tarih', emoji: '🕌', title: 'Tac Mahal', description: 'Dünyanın en güzel yapılarından Tac Mahal, Babürlüler döneminde yapıldı. Sen de Kilim Atölyesi’nde 40 kilim dokudun!', earned: (c) => kilimDone(c) >= 40 },
  { id: 'tarih-iznik', category: 'tarih', emoji: '🎨', title: 'İznik Çinisi', description: 'Osmanlı döneminde İznik çinileri dünyaca ünlendi. Sen de Gizli Çini’nin bütün resimlerini buldun!', earned: (c) => ciniDone(c) >= CINI_COUNT },
  { id: 'tarih-piri', category: 'tarih', emoji: '⛵', title: 'Piri Reis Haritası', description: 'Osmanlı denizcisi Piri Reis, 1513’te ünlü dünya haritasını çizdi. Sen de 8 macera haritasının hepsinde 10. bölüme ulaştın!', earned: (c) => stage10Count(c) >= 8 },
  { id: 'tarih-lokum', category: 'tarih', emoji: '🍡', title: 'Osmanlı Lokumu', description: 'Lokum, Osmanlı mutfağından bütün dünyaya yayılan bir tatlıdır. Sen de Lokumcu Dükkânı’nda 40 seviye bitirdin!', earned: (c) => lokumDone(c) >= 40 },
];

/** Satranç maçı rozetleri */
const CHESS_PLAY_BADGES: BadgeDef[] = [
  { id: 'satranc-ilk-mac', category: 'satranc', emoji: '🕹️', title: 'İlk Maç', description: 'Bilgisayarla ilk satranç maçını bitirdin.', earned: (c) => chessGames(c) >= 1 },
  { id: 'satranc-cirak', category: 'satranc', emoji: '🥉', title: 'Çırağı Yendim', description: 'Çırak seviyesindeki bilgisayarı mat ettin.', earned: (c) => (c.extra.chessPlay.wins[0] ?? 0) >= 1 },
  { id: 'satranc-kalfa', category: 'satranc', emoji: '🥈', title: 'Kalfayı Yendim', description: 'Kalfa seviyesindeki bilgisayarı mat ettin.', earned: (c) => (c.extra.chessPlay.wins[1] ?? 0) >= 1 },
  { id: 'satranc-usta-yendi', category: 'satranc', emoji: '🏵️', title: 'Ustayı Yendim', description: 'Usta seviyesindeki bilgisayarı mat ettin. Harika bir oyuncusun!', earned: (c) => (c.extra.chessPlay.wins[2] ?? 0) >= 1 },
  { id: 'satranc-10', category: 'satranc', emoji: '🛡️', title: 'On Galibiyet', description: 'Bilgisayarla oynadığın maçlarda 10 galibiyete ulaştın.', earned: (c) => chessWins(c) >= 10 },
  { id: 'satranc-beraber', category: 'satranc', emoji: '⚖️', title: 'Dostça Beraberlik', description: 'Bir satranç maçını berabere bitirdin.', earned: (c) => c.extra.chessPlay.draws >= 1 },
];
const saklambacPerfect = (c: BadgeCtx) => c.extra.saklambac.filter((v) => v >= 3).length;
const maxStage = (c: BadgeCtx) =>
  Math.max(0, ...Object.values(c.stages).map((a) => (a ? a.reduce((m, v, i) => (v > 0 ? i + 1 : m), 0) : 0)));
const stage10Count = (c: BadgeCtx) => ALL_STAGE_GAMES.filter((g) => stageDone(c, g, 10)).length;

/** 8 oyun: macera haritalı oyunların kimlikleri (rozet koşulları için) */
export const ALL_STAGE_GAMES = ['araba', 'balon', 'roket', 'drone', 'tren', 'sifre', 'av', 'ikiz'];

export const BADGES: BadgeDef[] = [
  // ---- Mevcut 17 rozet (kimlikleri değişmedi: kazanılmış rozetler korunur)
  { id: 'ilk-yildiz', category: 'genel', emoji: '⭐', title: 'İlk Yıldız', description: 'İlk yıldızını kazandın!', earned: (c) => c.stars >= 1 },
  { id: 'yildiz-25', category: 'genel', emoji: '🌟', title: 'Yıldız Avcısı', description: '25 yıldız topladın.', earned: (c) => c.stars >= 25 },
  { id: 'yildiz-100', category: 'genel', emoji: '💫', title: 'Gökyüzü', description: '100 yıldız topladın.', earned: (c) => c.stars >= 100 },
  { id: 'seri-3', category: 'kahraman', emoji: '🔥', title: '3 Gün Seri', description: '3 gün üst üste çalıştın.', earned: (c) => c.streak >= 3 },
  { id: 'seri-7', category: 'kahraman', emoji: '🏅', title: 'Haftanın Yıldızı', description: '7 gün üst üste çalıştın.', earned: (c) => c.streak >= 7 },
  { id: 'hece-10', category: 'okuma', emoji: '🔤', title: 'Hece Kaşifi', description: '10 hece dinledin.', earned: (c) => c.counters.syllables >= 10 },
  { id: 'kalem-1', category: 'genel', emoji: '✏️', title: 'Minik Kalem', description: 'İlk harfini yazdın.', earned: (c) => c.counters.tracing >= 1 },
  { id: 'kalem-20', category: 'genel', emoji: '🖍️', title: 'Usta Kalem', description: '20 harf yazdın.', earned: (c) => c.counters.tracing >= 20 },
  { id: 'okur-5', category: 'okuma', emoji: '📖', title: 'Okuyucu', description: '5 kez doğru okudun.', earned: (c) => c.counters.reading >= 5 },
  { id: 'okur-25', category: 'okuma', emoji: '📚', title: 'Kitap Kurdu', description: '25 kez doğru okudun.', earned: (c) => c.counters.reading >= 25 },
  { id: 'oyun-10', category: 'oyun', emoji: '🎮', title: 'Oyun Ustası', description: '10 oyun turu tamamladın.', earned: (c) => c.counters.games >= 10 },
  { id: 'dikte-3', category: 'okuma', emoji: '📝', title: 'Dikte Kahramanı', description: '3 dikte çalışması yaptın.', earned: (c) => c.counters.dictation >= 3 },
  ...LETTER_GROUPS.map<BadgeDef>((g) => ({
    id: `grup-${g.id}`,
    category: 'genel',
    emoji: ['🍎', '🍊', '🍀', '💎', '👑'][g.id - 1],
    title: `${g.title} Tamam`,
    description: `${g.letters.join(', ')} harflerini öğrendin.`,
    earned: (c) => letterIndex(c) >= LETTER_ORDER.indexOf(g.letters[g.letters.length - 1]),
  })),

  // ---- Yeni 15 rozet
  { id: 'hikaye-5', category: 'okuma', emoji: '🧭', title: 'Hikâye Kaşifi', description: '5 kısa hikâyeyi ve okuduğunu anlama sorularını tamamladın.', earned: (c) => c.extra.storiesDone >= 5 },
  { id: 'hikaye-15', category: 'okuma', emoji: '🐛', title: 'Kitap Kurtçuğu', description: 'Toplam 15 hikâye bitirdin.', earned: (c) => c.extra.storiesDone >= 15 },
  { id: 'dikkatli-kulak', category: 'okuma', emoji: '👂', title: 'Dikkatli Kulak', description: '5 dinlediğini anlama etkinliğini hatasız tamamladın.', earned: (c) => c.extra.listeningPerfect >= 5 },
  { id: 'akici-okur', category: 'okuma', emoji: '🐆', title: 'Akıcı Okur', description: 'Akıcı Okuma ve Kelime Merdiveni’nde 10 çalışma tamamladın.', earned: (c) => c.extra.fluencyDone >= 10 },
  { id: 'tren-makinisti', category: 'oyun', emoji: '🚂', title: 'Tren Makinisti', description: 'Hece Treni’nde 5. bölümü tamamladın.', earned: (c) => stageDone(c, 'tren', 5) },
  { id: 'sifre-kirici', category: 'oyun', emoji: '🔐', title: 'Şifre Kırıcı', description: 'Gizli Sandık Şifresi’nde 5. bölümü tamamladın.', earned: (c) => stageDone(c, 'sifre', 5) },
  { id: 'hizli-goz', category: 'oyun', emoji: '👁️', title: 'Hızlı Göz', description: 'Kelime Avı’nda 5. bölümü tamamladın.', earned: (c) => stageDone(c, 'av', 5) },
  { id: 'eslestirme-ustasi', category: 'oyun', emoji: '🔗', title: 'Eşleştirme Ustası', description: 'İkiz Kelime oyununda 5. bölümü tamamladın.', earned: (c) => stageDone(c, 'ikiz', 5) },
  { id: 'oyun-koleksiyoneri', category: 'oyun', emoji: '🎲', title: 'Oyun Koleksiyoneri', description: '8 oyunun tamamını en az 1 kez oynadın.', earned: (c) => ALL_STAGE_GAMES.every((g) => c.extra.gamesPlayed.includes(g)) },
  { id: 'tam-yildiz', category: 'oyun', emoji: '🏆', title: 'Tam Yıldız Şampiyonu', description: 'Bir oyunda 10 bölümün tamamını 3 yıldızla bitirdin.', earned: (c) => Object.values(c.stages).some((a) => !!a && a.length >= 10 && a.slice(0, 10).every((v) => v >= 3)) },
  { id: 'super-combo', category: 'oyun', emoji: '⚡', title: 'Süper Combo', description: 'Oyunlarda üst üste 10 doğru cevap serisi yaptın.', earned: (c) => c.extra.bestStreak >= 10 },
  { id: 'zaman-okcusu', category: 'kahraman', emoji: '🏹', title: 'Zaman Okçusu İskender', description: 'İskender’in özel gücünü 10 kez kullandın.', earned: (c) => (c.extra.powerUses.iskender ?? 0) >= 10 },
  { id: 'kirlangic-uzman', category: 'kahraman', emoji: '🛸', title: 'Kırlangıç Teknoloji Uzmanı', description: 'Yiğit’in drone taramasını 10 kez kullandın.', earned: (c) => (c.extra.powerUses.yigit ?? 0) >= 10 },
  { id: 'hata-avcisi', category: 'kahraman', emoji: '🏺', title: 'Hata Avcısı', description: 'Hata Kumbarası’ndaki 10 zor kelimeyi öğrenerek temizledin.', earned: (c) => c.extra.weakCleared >= 10 },
  { id: 'efsane-okur', category: 'genel', emoji: '👑', title: 'Efsane Okur', description: 'Toplam 1000 yıldıza ulaştın.', earned: (c) => c.stars >= 1000 },

  // ---- Yeni 20 rozet (Çınar Sokağı Tayfası, Çeşme Yolu ve uzun soluklu hedefler)
  { id: 'yildiz-250', category: 'genel', emoji: '🌠', title: 'Kayan Yıldız', description: '250 yıldız topladın.', earned: (c) => c.stars >= 250 },
  { id: 'yildiz-500', category: 'genel', emoji: '🌌', title: 'Samanyolu', description: '500 yıldız topladın.', earned: (c) => c.stars >= 500 },
  { id: 'seri-14', category: 'kahraman', emoji: '🗓️', title: 'İki Haftalık Azim', description: '14 gün üst üste çalıştın.', earned: (c) => c.streak >= 14 },
  { id: 'seri-30', category: 'kahraman', emoji: '🌙', title: 'Ayın Kahramanı', description: '30 gün üst üste çalıştın.', earned: (c) => c.streak >= 30 },
  { id: 'kalem-100', category: 'genel', emoji: '🪶', title: 'Hattat Çırağı', description: '100 harf yazdın.', earned: (c) => c.counters.tracing >= 100 },
  { id: 'okur-100', category: 'okuma', emoji: '📜', title: 'Yüz Kere Maşallah', description: '100 kez doğru okudun.', earned: (c) => c.counters.reading >= 100 },
  { id: 'dikte-15', category: 'okuma', emoji: '🖋️', title: 'Dikte Ustası', description: '15 dikte çalışması yaptın.', earned: (c) => c.counters.dictation >= 15 },
  { id: 'hikaye-tumu', category: 'okuma', emoji: '🏛️', title: 'Kütüphane Kâşifi', description: 'Bütün hikâyeleri en az bir kez okudun.', earned: (c) => STORIES.every((st) => c.extra.storyIds.includes(st.id)) },
  { id: 'dinleme-10', category: 'okuma', emoji: '🎧', title: 'Kulak Kesildim', description: '10 dinleme etkinliği tamamladın.', earned: (c) => c.extra.listeningDone >= 10 },
  { id: 'hazine-avcisi', category: 'oyun', emoji: '💰', title: 'Hazine Avcısı', description: 'Bir oyunda 10. bölümdeki büyük hazineyi açtın.', earned: (c) => stage10Count(c) >= 1 },
  { id: 'harita-fatihi', category: 'oyun', emoji: '🗺️', title: 'Harita Fatihi', description: '4 farklı oyunda 10. bölümü bitirdin.', earned: (c) => stage10Count(c) >= 4 },
  { id: 'cesme-10', category: 'oyun', emoji: '⛲', title: 'Su Yolcusu', description: 'Çeşme Yolu’nda 10 bahçeyi suladın.', earned: (c) => c.extra.cesmeLevel >= 10 },
  { id: 'cesme-30', category: 'oyun', emoji: '🌷', title: 'Bahçıvan Ustası', description: 'Çeşme Yolu’nun 30 bahçesinin hepsini suladın.', earned: (c) => c.extra.cesmeLevel >= 30 },
  { id: 'tikir-dostu', category: 'kahraman', emoji: '🤖', title: 'Tıkır’ın Dostu', description: 'Tıkır’ın Tamir Modu’nu 10 kez kullandın.', earned: (c) => powers(c, 'tikir') >= 10 },
  { id: 'pamuk-patisi', category: 'kahraman', emoji: '🐾', title: 'Pamuk’un Patisi', description: 'Defne ile Pamuk’un gücünü 10 kez kullandın.', earned: (c) => powers(c, 'defne') >= 10 },
  { id: 'vapur-kaptani', category: 'kahraman', emoji: '⛴️', title: 'Vapur Kaptanı', description: 'Kaptan Deniz’in Rüzgârlı Yelken’ini 10 kez kullandın.', earned: (c) => powers(c, 'deniz') >= 10 },
  { id: 'baykus-ogrencisi', category: 'kahraman', emoji: '🦉', title: 'Baykuşun Öğrencisi', description: 'Bilge Baykuş’un fısıltısını 10 kez dinledin.', earned: (c) => powers(c, 'bilge') >= 10 },
  { id: 'mavi-ay-bekcisi', category: 'kahraman', emoji: '🌕', title: 'Mavi Ay Bekçisi', description: 'Mavi Ay Ekibi’nin Zaman Bükümü’nü 10 kez kullandın.', earned: (c) => powers(c, 'mavi-ay') >= 10 },
  { id: 'mucit-cirak', category: 'kahraman', emoji: '🛠️', title: 'Mucit Çırağı', description: 'İcat Ekibi’nin kalkanını 10 kez açtın.', earned: (c) => powers(c, 'icat') >= 10 },
  // ---- Çınar Sokağı Tayfası rozetleri (16)
  { id: 'saklambac-1', category: 'oyun', emoji: '🙈', title: 'İlk Ebe', description: 'Çınar Sokağı Saklambaç’ın ilk bölümünü bitirdin.', earned: (c) => saklambacDone(c) >= 1 },
  { id: 'saklambac-10', category: 'oyun', emoji: '🏘️', title: 'Saklambaç Ustası', description: 'Saklambaç’ta 10 bölüm bitirdin.', earned: (c) => saklambacDone(c) >= 10 },
  { id: 'saklambac-20', category: 'oyun', emoji: '🗝️', title: 'Mahallenin Hafızası', description: 'Saklambaç’ın 20 bölümünün hepsini bitirdin.', earned: (c) => saklambacDone(c) >= 20 },
  { id: 'fil-hafizasi', category: 'oyun', emoji: '🐘', title: 'Fil Hafızası', description: 'Saklambaç’ta 5 bölümü 3 yıldızla bitirdin.', earned: (c) => saklambacPerfect(c) >= 5 },
  { id: 'tayfa-bulundu', category: 'oyun', emoji: '🔎', title: 'Bütün Tayfayı Buldum', description: 'Saklambaç’ta bütün kahramanları buldun.', earned: (c) => ALL_HERO_IDS.every((h) => c.extra.friendsFound.includes(h)) },
  { id: 'cesme-20', category: 'oyun', emoji: '💧', title: 'Su Mühendisi', description: 'Çeşme Yolu’nda 20 bahçeyi suladın.', earned: (c) => c.extra.cesmeLevel >= 20 },
  { id: 'oyun-50', category: 'oyun', emoji: '🥇', title: 'Oyun Şampiyonu', description: '50 oyun turu tamamladın.', earned: (c) => c.counters.games >= 50 },
  { id: 'combo-20', category: 'oyun', emoji: '☄️', title: 'Ateş Topu', description: 'Oyunlarda üst üste 20 doğru cevap verdin.', earned: (c) => c.extra.bestStreak >= 20 },
  { id: 'guc-50', category: 'kahraman', emoji: '💪', title: 'Süper Güç Ustası', description: 'Kahraman güçlerini toplam 50 kez kullandın.', earned: (c) => totalPowers(c) >= 50 },
  { id: 'altin-ok', category: 'kahraman', emoji: '🎯', title: 'Altın Ok', description: 'İskender’in okunu 30 kez attın.', earned: (c) => powers(c, 'iskender') >= 30 },
  { id: 'drone-pilotu', category: 'kahraman', emoji: '🛰️', title: 'Drone Pilotu', description: 'Yiğit’in dronunu 30 kez uçurdun.', earned: (c) => powers(c, 'yigit') >= 30 },
  { id: 'tikir-muhendisi', category: 'kahraman', emoji: '🔧', title: 'Tıkır’ın Mühendisi', description: 'Tıkır’ın Tamir Modu’nu 30 kez kullandın.', earned: (c) => powers(c, 'tikir') >= 30 },
  { id: 'pamuk-dostu', category: 'kahraman', emoji: '🐈', title: 'Pamuk’un En İyi Dostu', description: 'Pamuk’un patisini 30 kez kullandın.', earned: (c) => powers(c, 'defne') >= 30 },
  { id: 'bogaz-kaptani', category: 'kahraman', emoji: '⚓', title: 'Boğaz Kaptanı', description: 'Kaptan Deniz ile 30 kez yelken açtın.', earned: (c) => powers(c, 'deniz') >= 30 },
  { id: 'baykus-bilgesi', category: 'kahraman', emoji: '📚', title: 'Baykuş Bilgesi', description: 'Bilge Baykuş’un fısıltısını 30 kez dinledin.', earned: (c) => powers(c, 'bilge') >= 30 },
  { id: 'tayfa-toplandi', category: 'kahraman', emoji: '🎉', title: 'Tayfa Toplandı', description: 'Bütün kahramanların kilidini açtın.', earned: (c) => HEROES.every((h) => isHeroUnlocked(h, c.stars, maxStage(c))) },
  // — Şimşek Takımı (özgün karakterler: Efe ve Ada) —
  { id: 'simsek-cagri', category: 'kahraman', emoji: '⚡', title: 'Şimşek Çağrısı', description: 'Şimşek Takımı’ndan Efe’nin kilidini açtın.', earned: (c) => isHeroUnlocked(HEROES.find((h) => h.id === 'efe')!, c.stars, maxStage(c)) },
  { id: 'miknatis-ustasi', category: 'kahraman', emoji: '🧲', title: 'Mıknatıs Ustası', description: 'Efe’nin Süper Mıknatıs’ını 10 kez kullandın.', earned: (c) => powers(c, 'efe') >= 10 },
  { id: 'buz-ustasi', category: 'kahraman', emoji: '🧊', title: 'Buz Ustası', description: 'Ada’nın Buz Işını ile zamanı 10 kez dondurdun.', earned: (c) => powers(c, 'ada') >= 10 },
  { id: 'simsek-takimi', category: 'kahraman', emoji: '🌩️', title: 'Şimşek Takımı', description: 'Efe ve Ada’nın güçlerini en az 5’er kez kullandın.', earned: (c) => powers(c, 'efe') >= 5 && powers(c, 'ada') >= 5 },
  { id: 'yildirim-kaptan', category: 'kahraman', emoji: '🦸', title: 'Yıldırım Kaptan', description: 'Efe’nin mıknatısını 30 kez kullandın.', earned: (c) => powers(c, 'efe') >= 30 },
  { id: 'kutup-mucidi', category: 'kahraman', emoji: '❄️', title: 'Kutup Mucidi', description: 'Ada’nın Buz Işını’nı 30 kez kullandın.', earned: (c) => powers(c, 'ada') >= 30 },
  // — Lokumcu Dükkânı —
  { id: 'lokum-1', category: 'oyun', emoji: '🍬', title: 'Çırak Lokumcu', description: 'Lokumcu Dükkânı’nın ilk kavanozlarını dizdin.', earned: (c) => lokumDone(c) >= 1 },
  { id: 'lokum-10', category: 'oyun', emoji: '🫙', title: 'Kalfa Lokumcu', description: 'Lokumcu Dükkânı’nda 10 seviye bitirdin.', earned: (c) => lokumDone(c) >= 10 },
  { id: 'lokum-20', category: 'oyun', emoji: '❓', title: 'Gizem Çözücü', description: 'Lokumcu Dükkânı’nda 20 seviye bitirdin; sırada gizemli kutular var!', earned: (c) => lokumDone(c) >= 20 },
  { id: 'lokum-30', category: 'oyun', emoji: '🏪', title: 'Usta Lokumcu', description: 'Lokumcu Dükkânı’nda 30 seviye bitirdin.', earned: (c) => lokumDone(c) >= 30 },
  { id: 'lokum-ipucusuz', category: 'oyun', emoji: '🧠', title: 'Kendi Başıma', description: 'Lokumcu Dükkânı’nda 10 seviyeyi hiç ipucu almadan bitirdin.', earned: (c) => lokumClean(c) >= 10 },
  // — BİLSEM Yolu —
  { id: 'bilsem-ilk', category: 'bilsem', emoji: '💡', title: 'Meraklı Zihin', description: 'BİLSEM Hazırlık’ta ilk çalışma setini başarıyla bitirdin.', earned: (c) => Object.values(c.extra.bilsem.levels).some((a) => a.some((v) => v > 0)) },
  { id: 'bilsem-50', category: 'bilsem', emoji: '🤔', title: 'Düşünen Kafa', description: 'BİLSEM sorularında 50 doğru cevap verdin.', earned: (c) => c.extra.bilsem.correct >= 50 },
  { id: 'bilsem-200', category: 'bilsem', emoji: '✨', title: 'Parlak Fikir', description: 'BİLSEM sorularında 200 doğru cevap verdin.', earned: (c) => c.extra.bilsem.correct >= 200 },
  { id: 'bilsem-500', category: 'bilsem', emoji: '🧠', title: 'Zekâ Küpü', description: 'BİLSEM sorularında 500 doğru cevap verdin.', earned: (c) => c.extra.bilsem.correct >= 500 },
  { id: 'bilsem-cok-yonlu', category: 'bilsem', emoji: '🌈', title: 'Çok Yönlü', description: 'Bütün soru türlerinde Kolay seviyeyi geçtin.', earned: (c) => bAll(c, 1) },
  { id: 'bilsem-yari-yol', category: 'bilsem', emoji: '🧗', title: 'Zirveye Yarı Yol', description: 'Bütün soru türlerinde Zor seviyeyi geçtin.', earned: (c) => bAll(c, 3) },
  { id: 'bilsem-yildizi', category: 'bilsem', emoji: '🌟', title: 'BİLSEM Yıldızı', description: 'Bütün soru türlerinde Uzman seviyeyi geçtin!', earned: (c) => bAll(c, 5) },
  { id: 'bilsem-kusursuz', category: 'bilsem', emoji: '💎', title: 'Kusursuz Set', description: '10 çalışma setini hiç yanlış yapmadan (3 yıldızla) bitirdin.', earned: (c) => bPerfectSets(c) >= 10 },
  ...(Object.keys(BILSEM_MASTER) as BilsemCat[]).map((k): BadgeDef => ({
    id: `bilsem-${k}`,
    category: 'bilsem',
    emoji: BILSEM_MASTER[k][0],
    title: BILSEM_MASTER[k][1],
    description: `${BILSEM_MASTER[k][2]} sorularında Uzman seviyeyi geçtin.`,
    earned: (c) => bLevel(c, k, 5),
  })),
  { id: 'deneme-1', category: 'bilsem', emoji: '📝', title: 'İlk Deneme', description: 'İlk BİLSEM deneme sınavını tamamladın.', earned: (c) => c.extra.bilsem.exams >= 1 },
  { id: 'deneme-5', category: 'bilsem', emoji: '🏃', title: 'Deneme Maratonu', description: '5 BİLSEM deneme sınavı tamamladın.', earned: (c) => c.extra.bilsem.exams >= 5 },
  { id: 'deneme-mini-80', category: 'bilsem', emoji: '🎖️', title: 'Sınav Kahramanı', description: 'Mini Deneme’de %80 ve üzeri başarı gösterdin.', earned: (c) => c.extra.bilsem.bestMini >= 80 },
  { id: 'deneme-buyuk-90', category: 'bilsem', emoji: '🥇', title: 'Altın Beyin', description: 'Büyük Deneme’de %90 ve üzeri başarı gösterdin.', earned: (c) => c.extra.bilsem.bestBuyuk >= 90 },
  { id: 'deneme-tam', category: 'bilsem', emoji: '💯', title: 'Tam Puan', description: 'Bir BİLSEM denemesindeki bütün soruları doğru cevapladın!', earned: (c) => c.extra.bilsem.bestMini >= 100 || c.extra.bilsem.bestBuyuk >= 100 },
  { id: 's12-ilk', category: 'bilsem', emoji: '🐣', title: 'Meraklı Civciv', description: 'Bir 1. ve 2. sınıf denemesinde soruların en az yarısını doğru yaptın.', earned: (c) => sinifBest(c, S12_IDS).some((v) => v >= 50) },
  { id: 's12-hepsi', category: 'bilsem', emoji: '🌻', title: 'Beş Yapraklı Çiçek', description: '1. ve 2. sınıf denemelerinin hepsinde soruların en az yarısını doğru yaptın.', earned: (c) => sinifBest(c, S12_IDS).every((v) => v >= 50) },
  { id: 's12-80', category: 'bilsem', emoji: '🐝', title: 'Çalışkan Arı', description: 'Bir 1. ve 2. sınıf denemesinde %80 ve üzeri başarı gösterdin.', earned: (c) => sinifBest(c, S12_IDS).some((v) => v >= 80) },
  { id: 's12-hepsi-80', category: 'bilsem', emoji: '🔮', title: 'Kristal Zihin', description: '1. ve 2. sınıf denemelerinin hepsinde %80 ve üzeri başarı gösterdin!', earned: (c) => sinifBest(c, S12_IDS).every((v) => v >= 80) },
  { id: 's12-tam', category: 'bilsem', emoji: '🦋', title: 'Hatasız Deneme', description: 'Bir 1. ve 2. sınıf denemesinde bütün soruları doğru cevapladın!', earned: (c) => sinifBest(c, S12_IDS).some((v) => v >= 100) },
  { id: 's3-ilk', category: 'bilsem', emoji: '🎒', title: 'Üçüncü Sınıf Yolcusu', description: 'Bir 3. sınıf BİLSEM denemesini en az 20 doğruyla bitirdin.', earned: (c) => sinifBest(c, S3_IDS).some((v) => v >= 40) },
  { id: 's3-hepsi', category: 'bilsem', emoji: '🗺️', title: 'Beşte Beş', description: '5 adet 3. sınıf denemesinin hepsinde soruların en az yarısını doğru yaptın.', earned: (c) => sinifBest(c, S3_IDS).every((v) => v >= 50) },
  { id: 's3-80', category: 'bilsem', emoji: '🦉', title: 'Bilge Baykuş', description: 'Bir 3. sınıf denemesinde %80 ve üzeri başarı gösterdin.', earned: (c) => sinifBest(c, S3_IDS).some((v) => v >= 80) },
  { id: 's3-hepsi-80', category: 'bilsem', emoji: '🏛️', title: 'Büyük Usta', description: '3. sınıf denemelerinin hepsinde %80 ve üzeri başarı gösterdin!', earned: (c) => sinifBest(c, S3_IDS).every((v) => v >= 80) },
  { id: 's3-tam', category: 'bilsem', emoji: '👑', title: '50’de 50', description: 'Bir 3. sınıf denemesinde 50 sorunun hepsini doğru cevapladın!', earned: (c) => sinifBest(c, S3_IDS).some((v) => v >= 100) },
  // — Satranç Okulu —
  { id: 'satranc-tahta', category: 'satranc', emoji: '🏁', title: 'Tahta Kâşifi', description: 'Satranç tahtasını tanıdın: 64 kare, sağ el beyaz!', earned: (c) => chessDone(c, 'tahta') },
  { id: 'satranc-kale', category: 'satranc', emoji: '🏰', title: 'Kale Ustası', description: 'Kalenin dümdüz gittiğini öğrendin.', earned: (c) => chessDone(c, 'kale') },
  { id: 'satranc-fil', category: 'satranc', emoji: '🐘', title: 'Fil Ustası', description: 'Filin çapraz gittiğini öğrendin.', earned: (c) => chessDone(c, 'fil') },
  { id: 'satranc-vezir', category: 'satranc', emoji: '👑', title: 'Vezir Ustası', description: 'En güçlü taş vezirin hamlelerini öğrendin.', earned: (c) => chessDone(c, 'vezir') },
  { id: 'satranc-sah', category: 'satranc', emoji: '🤴', title: 'Şahın Muhafızı', description: 'Şahın birer kare gittiğini ve kendini tehlikeye atamadığını öğrendin.', earned: (c) => chessDone(c, 'sah') },
  { id: 'satranc-at', category: 'satranc', emoji: '🐴', title: 'At Terbiyecisi', description: 'Atın L çizerek zıpladığını öğrendin.', earned: (c) => chessDone(c, 'at') },
  { id: 'satranc-piyon', category: 'satranc', emoji: '♟️', title: 'Cesur Piyon', description: 'Piyonun düz gidip çapraz aldığını öğrendin.', earned: (c) => chessDone(c, 'piyon') },
  { id: 'satranc-taslar', category: 'satranc', emoji: '🎒', title: 'Bütün Taşları Tanıyorum', description: 'Altı taşın hamlelerinin hepsini öğrendin.', earned: (c) => PIECE_LESSONS.every((id) => chessDone(c, id)) },
  { id: 'satranc-dizilis', category: 'satranc', emoji: '🧩', title: 'Tahtayı Kuran', description: 'Taşları başlangıç yerlerine dizmeyi öğrendin.', earned: (c) => chessDone(c, 'dizilis') },
  { id: 'satranc-sahcek', category: 'satranc', emoji: '⚠️', title: 'Şah!', description: 'Şah çekmeyi ve şahını kurtarmayı öğrendin.', earned: (c) => chessDone(c, 'sahcek') },
  { id: 'satranc-mat', category: 'satranc', emoji: '🏆', title: 'İlk Matım', description: 'Tek hamlede mat etmeyi başardın!', earned: (c) => chessDone(c, 'mat') },
  { id: 'satranc-mezun', category: 'satranc', emoji: '🎓', title: 'Satranç Okulu Mezunu', description: 'Satranç Okulu’nun bütün derslerini bitirdin.', earned: (c) => ALL_CHESS.every((id) => chessDone(c, id)) },
  { id: 'satranc-usta', category: 'satranc', emoji: '🌟', title: 'Küçük Büyükusta', description: 'Bütün satranç derslerini 3 yıldızla bitirdin.', earned: (c) => ALL_CHESS.every((id) => (c.extra.chess[id] ?? 0) >= 3) },
  // — Simit Arabası & Kilim Atölyesi —
  { id: 'simit-1', category: 'oyun', emoji: '🥯', title: 'Simitçi Çırağı', description: 'Simit Arabası’nın ilk sokağından çıktın.', earned: (c) => simitDone(c) >= 1 },
  { id: 'simit-15', category: 'oyun', emoji: '🚦', title: 'Trafik Ustası', description: 'Simit Arabası’nda 15 sokaktan çıktın.', earned: (c) => simitDone(c) >= 15 },
  { id: 'simit-30', category: 'oyun', emoji: '🏙️', title: 'İstanbul Simitçisi', description: 'Simit Arabası’nın 30 sokağının hepsinden çıktın.', earned: (c) => simitDone(c) >= 30 },
  { id: 'simit-en-kisa', category: 'oyun', emoji: '📐', title: 'En Kısa Yol', description: 'Simit Arabası’nda 10 sokağı en az hamleyle (3 yıldız) bitirdin.', earned: (c) => simitPerfect(c) >= 10 },
  { id: 'kilim-1', category: 'oyun', emoji: '🧶', title: 'İplik Çırağı', description: 'Kilim Atölyesi’nde ilk kilimini dokudun.', earned: (c) => kilimDone(c) >= 1 },
  { id: 'kilim-15', category: 'oyun', emoji: '🪡', title: 'Dokuma Kalfası', description: 'Kilim Atölyesi’nde 15 kilim dokudun.', earned: (c) => kilimDone(c) >= 15 },
  { id: 'kilim-30', category: 'oyun', emoji: '🟥', title: 'Usta Kilimci', description: 'Kilim Atölyesi’nde 30 kilim dokudun.', earned: (c) => kilimDone(c) >= 30 },
  { id: 'kilim-usta', category: 'oyun', emoji: '🧵', title: 'Usta Tezgâhı', description: 'Kilim Atölyesi’nin ilk Usta Kilimi’ni (31. kilim) dokudun.', earned: (c) => (c.extra.kilim[30] ?? 0) > 0 },
  { id: 'kilim-45', category: 'oyun', emoji: '🎀', title: 'Kilim Ustası', description: 'Kilim Atölyesi’nin 45 kiliminin hepsini dokudun.', earned: (c) => kilimDone(c) >= 45 },
  { id: 'lokum-usta', category: 'oyun', emoji: '🧁', title: 'Usta Dükkânın Kapısı', description: 'Lokumcu Dükkânı’nın ilk Usta Dükkân seviyesini (31. seviye) bitirdin.', earned: (c) => (c.extra.lokum[30] ?? 0) > 0 },
  { id: 'lokum-45', category: 'oyun', emoji: '🍭', title: 'Lokum Sarayı', description: 'Lokumcu Dükkânı’nın 45 seviyesinin hepsini bitirdin.', earned: (c) => lokumDone(c) >= 45 },
  // — Gizli Çini & Lale Sudoku —
  { id: 'cini-1', category: 'oyun', emoji: '🖼️', title: 'Çini Çırağı', description: 'Gizli Çini’de ilk gizli resmi buldun.', earned: (c) => ciniDone(c) >= 1 },
  { id: 'cini-12', category: 'oyun', emoji: '🔲', title: 'Desen Avcısı', description: 'Gizli Çini’de 12 resim buldun.', earned: (c) => ciniDone(c) >= 12 },
  { id: 'cini-temiz', category: 'oyun', emoji: '🖌️', title: 'Ustalıklı Fırça', description: 'Gizli Çini’de 10 resmi hiç ipucu almadan buldun.', earned: (c) => ciniClean(c) >= 10 },
  { id: 'sudoku-1', category: 'oyun', emoji: '🌱', title: 'Bahçıvan Çırağı', description: 'Lale Sudoku’da ilk bahçeni tamamladın.', earned: (c) => sudokuDone(c) >= 1 },
  { id: 'sudoku-10', category: 'oyun', emoji: '🌼', title: 'Çiçek Bahçesi', description: 'Lale Sudoku’da 10 bahçe tamamladın.', earned: (c) => sudokuDone(c) >= 10 },
  { id: 'sudoku-30', category: 'oyun', emoji: '🌺', title: 'Sudoku Bahçıvanı', description: 'Lale Sudoku’nun 30 bahçesinin hepsini tamamladın.', earned: (c) => sudokuDone(c) >= 30 },
  { id: 'sudoku-temiz', category: 'oyun', emoji: '🌸', title: 'Kendi Bahçem', description: 'Lale Sudoku’da 10 bahçeyi hiç ipucu almadan tamamladın.', earned: (c) => sudokuClean(c) >= 10 },
  { id: 'nehir-1', category: 'oyun', emoji: '🛶', title: 'Salcı Çırak', description: 'Karşıya Geçirme’de ilk bulmacayı çözdün.', earned: (c) => nehirDone(c) >= 1 },
  { id: 'nehir-japon', category: 'oyun', emoji: '🗾', title: 'Japon Bilmecesi', description: 'Ünlü Japon zekâ bilmecesini çözüp bütün aileyi karşıya geçirdin.', earned: (c) => (c.extra.nehir[NEHIR_COUNT - 1] ?? 0) > 0 },
  { id: 'nehir-hepsi', category: 'oyun', emoji: '🏞️', title: 'Nehir Kaptanı', description: 'Karşıya Geçirme’nin bütün bulmacalarını çözdün.', earned: (c) => nehirDone(c) >= NEHIR_COUNT },
  { id: 'hanoi-1', category: 'oyun', emoji: '🗼', title: 'Kule Çırağı', description: 'Halka Kulesi’nde ilk kuleyi taşıdın.', earned: (c) => hanoiDone(c) >= 1 },
  { id: 'hanoi-kusursuz', category: 'oyun', emoji: '💍', title: 'Kusursuz Hamle', description: 'Halka Kulesi’nde 5 bölümü en az hamleyle bitirdin.', earned: (c) => hanoiPerfect(c) >= 5 },
  { id: 'hanoi-hepsi', category: 'oyun', emoji: '🏯', title: 'Kule Mimarı', description: 'Halka Kulesi’nin bütün bölümlerini bitirdin.', earned: (c) => hanoiDone(c) >= HANOI_COUNT },
  { id: 'isik-5', category: 'oyun', emoji: '🔆', title: 'Işık Takipçisi', description: 'Işık Hafızası’nda 5 ışıklık diziyi doğru tekrarladın.', earned: (c) => (c.extra.isik[0] ?? 0) >= 5 },
  { id: 'isik-7', category: 'oyun', emoji: '🔦', title: 'Fener Hafızası', description: 'Işık Hafızası’nda 7 ışıklık diziyi doğru tekrarladın.', earned: (c) => (c.extra.isik[0] ?? 0) >= 7 },
  { id: 'isik-ters', category: 'oyun', emoji: '🔁', title: 'Tersine Dahi', description: 'Işık Hafızası’nda 5 ışıklık diziyi tersten tekrarladın.', earned: (c) => (c.extra.isik[1] ?? 0) >= 5 },
  { id: 'kelime-bulmaca', category: 'okuma', emoji: '🔠', title: 'Bulmaca Kurdu', description: 'Kelime Bulmacası’nda 10 bulmacanın bütün kelimelerini buldun.', earned: (c) => word(c, 0) >= 10 },
  { id: 'oku-bul', category: 'okuma', emoji: '👀', title: 'Okuyan Göz', description: 'Oku ve Bul’da 25 kelimeyi okuyup resmini buldun.', earned: (c) => word(c, 1) >= 25 },
  { id: 'kelime-hafiza', category: 'okuma', emoji: '🃏', title: 'Kelime Hafızası', description: 'Kelime Hafızası’nda 10 oyunu bitirdin.', earned: (c) => word(c, 2) >= 10 },
  ...CHESS_PLAY_BADGES,
  ...TARIH,
  { id: 'kahraman-takimi', category: 'kahraman', emoji: '🤝', title: 'Kahraman Takımı', description: 'Bütün kahramanların gücünü en az bir kez kullandın.', earned: (c) => ALL_HERO_IDS.every((h) => powers(c, h) >= 1) },
];
