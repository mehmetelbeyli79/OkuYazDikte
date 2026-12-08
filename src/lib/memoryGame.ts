/**
 * ÇINAR SOKAĞI SAKLAMBAÇ — hafıza (eşleştirme) oyunu motoru. Kelimeden bağımsızdır.
 * Mahalledeki evlerin kapıları kartlardır; her kapının ardında bir tayfa üyesi ya da
 * mahalle oyuncağı saklanır. Aynı iki şeyi bulan eşi açık kalır.
 */
import type { AvatarKind } from '../data/heroes';

export const SAKLAMBAC_LEVELS = 20;

export type Face = { id: string; name: string } & ({ kind: 'hero'; avatar: AvatarKind } | { kind: 'item'; emoji: string; color: string });

/** Tayfa: kahraman avatarları (hepsi özgün karakterler) */
export const FRIENDS: Face[] = [
  { id: 'iskender', name: 'İskender', kind: 'hero', avatar: 'iskender' },
  { id: 'yigit', name: 'Yiğit', kind: 'hero', avatar: 'yigit' },
  { id: 'mavi-ay', name: 'Sinan ile Elif', kind: 'hero', avatar: 'mavi-ay' },
  { id: 'icat', name: 'Aslan ile Selim', kind: 'hero', avatar: 'icat' },
  { id: 'tikir', name: 'Tıkır', kind: 'hero', avatar: 'tikir' },
  { id: 'defne', name: 'Defne ile Pamuk', kind: 'hero', avatar: 'defne' },
  { id: 'deniz', name: 'Kaptan Deniz', kind: 'hero', avatar: 'deniz' },
  { id: 'bilge', name: 'Bilge Baykuş', kind: 'hero', avatar: 'bilge' },
  { id: 'efe', name: 'Efe', kind: 'hero', avatar: 'efe' },
  { id: 'ada', name: 'Ada', kind: 'hero', avatar: 'ada' },
];

/** Mahalle oyuncakları ve sokak hayatı */
export const ITEMS: Face[] = [
  { id: 'ucurtma', name: 'uçurtma', kind: 'item', emoji: '🪁', color: '#fde68a' },
  { id: 'top', name: 'top', kind: 'item', emoji: '⚽', color: '#bbf7d0' },
  { id: 'simit', name: 'simit', kind: 'item', emoji: '🥯', color: '#fed7aa' },
  { id: 'bisiklet', name: 'bisiklet', kind: 'item', emoji: '🚲', color: '#bae6fd' },
  { id: 'kedi', name: 'sokak kedisi', kind: 'item', emoji: '🐈', color: '#e9d5ff' },
  { id: 'karpuz', name: 'karpuz', kind: 'item', emoji: '🍉', color: '#fecdd3' },
  { id: 'yoyo', name: 'yoyo', kind: 'item', emoji: '🪀', color: '#c7d2fe' },
  { id: 'balon', name: 'balon', kind: 'item', emoji: '🎈', color: '#a5f3fc' },
];

export interface LevelConfig {
  level: number;
  pairs: number;
  cols: number;
  /** Başta bütün kapılar kaç ms açık kalır (ebe sayarken saklananları görme) */
  peekMs: number;
}

/** 3 çiftten 12 çifte: kısa, rahat başlayıp yavaşça zorlaşır */
const PAIRS = [3, 4, 4, 5, 6, 6, 6, 7, 8, 8, 8, 9, 10, 10, 10, 11, 12, 12, 12, 12];

export function levelConfig(level: number): LevelConfig {
  const pairs = PAIRS[Math.min(level, SAKLAMBAC_LEVELS) - 1];
  const cards = pairs * 2;
  // boş yer bırakmayan, ekrana sığan (enine biraz geniş) sütun sayısı (3–6)
  const cols = [3, 4, 5, 6]
    .map((c) => ({ c, empty: (c - (cards % c)) % c, shape: Math.abs(c - Math.ceil(cards / c) * 1.4) }))
    .sort((a, b) => a.empty - b.empty || a.shape - b.shape)[0].c;
  // ilk bölümlerde uzun bakış, sonra kısalır; 16. bölümden sonra bakış yok (gerçek hafıza)
  const peekMs = level <= 5 ? 2500 : level <= 10 ? 1800 : level <= 15 ? 1200 : 0;
  return { level, pairs, cols, peekMs };
}

export interface Card {
  key: number;
  face: Face;
}

/** Desteyi kurar: tayfadan en az yarısı, kalanı mahalle oyuncakları; karıştırılmış çiftler */
export function makeDeck(level: number, rand: () => number = Math.random): Card[] {
  const { pairs } = levelConfig(level);
  const shuffle = <T,>(a: T[]) => {
    const r = [...a];
    for (let i = r.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [r[i], r[j]] = [r[j], r[i]];
    }
    return r;
  };
  const nFriends = Math.min(FRIENDS.length, Math.max(Math.ceil(pairs / 2), pairs - ITEMS.length));
  const faces = [...shuffle(FRIENDS).slice(0, nFriends), ...shuffle(ITEMS).slice(0, pairs - nFriends)];
  return shuffle(faces.flatMap((f) => [f, f])).map((face, key) => ({ key, face }));
}

/** Hamle (iki kapı açma) sayısına göre 1–3 yıldız */
export function starsFor(moves: number, pairs: number): number {
  if (moves <= pairs + 2) return 3;
  if (moves <= Math.ceil(pairs * 1.7) + 2) return 2;
  return 1;
}
