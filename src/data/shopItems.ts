/**
 * YILDIZ ATÖLYESİ — oyun araçlarının görünümleri.
 * Harcanabilir yıldızlarla (spendableStars) alınır; toplam (rütbe) yıldızı hiç azalmaz.
 * Her yuvanın ilk ürünü ücretsizdir ve baştan sahip olunur.
 */

export type ShopSlot = 'araba' | 'drone' | 'roket';

export interface CarSkin {
  body: string;
  stripe: string;
  trim: string;
  /** Kaputta şimşek / yıldız deseni */
  decal?: 'simsek' | 'yildiz';
}

export interface DroneSkin {
  body: string;
  window: string;
  rotor: string;
  emblem: 'kirlangic' | 'kartal' | 'yildiz';
}

export interface RocketSkin {
  body: string;
  nose: string;
  fin: string;
  suit: string;
  visor: string;
  /** Astronot kask süsü */
  crest?: 'yildiz' | 'anten';
}

interface BaseItem {
  id: string;
  name: string;
  price: number;
  desc: string;
}

export type ShopItem =
  | (BaseItem & { slot: 'araba'; skin: CarSkin })
  | (BaseItem & { slot: 'drone'; skin: DroneSkin })
  | (BaseItem & { slot: 'roket'; skin: RocketSkin });

export const SHOP_ITEMS: ShopItem[] = [
  // Hece Arabası
  { id: 'araba-klasik', slot: 'araba', name: 'Klasik Kırmızı', price: 0, desc: 'Pistlerin efsane kırmızı yarış arabası.', skin: { body: '#e11d48', stripe: '#ffffff', trim: '#9f1239' } },
  { id: 'araba-simsek', slot: 'araba', name: 'Şimşek Mavi', price: 40, desc: 'Şimşek desenli, ışık hızında mavi araba.', skin: { body: '#2563eb', stripe: '#fde047', trim: '#1e3a8a', decal: 'simsek' } },
  { id: 'araba-altin', slot: 'araba', name: 'Altın Turbo', price: 90, desc: 'Şampiyonların parıl parıl altın arabası.', skin: { body: '#f59e0b', stripe: '#fff7ed', trim: '#b45309', decal: 'yildiz' } },
  // Kırlangıç Drone
  { id: 'drone-standart', slot: 'drone', name: 'Kırlangıç Standart', price: 0, desc: 'Kırlangıç ekibinin güvenilir teslimat dronu.', skin: { body: '#0284c7', window: '#bae6fd', rotor: '#94a3b8', emblem: 'kirlangic' } },
  { id: 'drone-gece', slot: 'drone', name: 'Gece Kartalı', price: 40, desc: 'Karanlıkta bile yolunu bulan kartal dronu.', skin: { body: '#1e293b', window: '#a78bfa', rotor: '#64748b', emblem: 'kartal' } },
  { id: 'drone-yildiz', slot: 'drone', name: 'Süper Yıldız Dronu', price: 90, desc: 'Yıldız tozuyla parlayan süper dron.', skin: { body: '#db2777', window: '#fde68a', rotor: '#fbcfe8', emblem: 'yildiz' } },
  // Uzay Roketi
  { id: 'roket-klasik', slot: 'roket', name: 'Kaşif Roketi', price: 0, desc: 'Beyaz-kırmızı roket ve beyaz astronot kıyafeti.', skin: { body: '#f1f5f9', nose: '#dc2626', fin: '#dc2626', suit: '#f8fafc', visor: '#1e3a8a' } },
  { id: 'roket-ay', slot: 'roket', name: 'Mavi Ay Roketi', price: 40, desc: 'Mavi Ay ışığında parlayan roket ve mavi kıyafet.', skin: { body: '#c7d2fe', nose: '#4f46e5', fin: '#312e81', suit: '#93c5fd', visor: '#0f172a', crest: 'anten' } },
  { id: 'roket-gunes', slot: 'roket', name: 'Güneş Kâşifi', price: 90, desc: 'Altın roket ve yıldızlı turuncu kıyafet.', skin: { body: '#fde68a', nose: '#ea580c', fin: '#c2410c', suit: '#fb923c', visor: '#7c2d12', crest: 'yildiz' } },
];

export const FREE_ITEMS = SHOP_ITEMS.filter((i) => i.price === 0).map((i) => i.id);

export const SLOT_TITLES: Record<ShopSlot, string> = {
  araba: '🏎️ Hece Arabası',
  drone: '🛸 Kırlangıç Drone',
  roket: '🚀 Uzay Roketi',
};

export function itemById(id: string | undefined): ShopItem | undefined {
  return SHOP_ITEMS.find((i) => i.id === id);
}

/** Yuvada takılı ürün (yoksa ücretsiz olan) */
export function equippedItem(slot: ShopSlot, equipped: Partial<Record<ShopSlot, string>>): ShopItem {
  const item = itemById(equipped[slot]);
  return item && item.slot === slot ? item : SHOP_ITEMS.find((i) => i.slot === slot && i.price === 0)!;
}

export const carSkin = (eq: Partial<Record<ShopSlot, string>>) => (equippedItem('araba', eq) as Extract<ShopItem, { slot: 'araba' }>).skin;
export const droneSkin = (eq: Partial<Record<ShopSlot, string>>) => (equippedItem('drone', eq) as Extract<ShopItem, { slot: 'drone' }>).skin;
export const rocketSkin = (eq: Partial<Record<ShopSlot, string>>) => (equippedItem('roket', eq) as Extract<ShopItem, { slot: 'roket' }>).skin;
