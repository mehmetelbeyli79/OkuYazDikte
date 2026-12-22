/**
 * KAHRAMAN YOLCULUĞU — RÜTBE YAPILANDIRMASI
 *
 * Rütbeler toplam yıldız sayısından HESAPLANIR; ayrıca kaydedilmez. Bu yüzden:
 *  - Mevcut ilerleme verisi (yıldız, seri, sayaçlar, rozetler) hiç değişmez.
 *  - Bu dosyadaki eşikleri değiştirmek, kayıtlı tüm çocuklara anında uygulanır.
 *
 * Düzenleme kuralları (npm run validate ile kontrol edilir):
 *  - Liste minStars'a göre KÜÇÜKTEN BÜYÜĞE sıralı olmalı, ilk rütbe 0'dan başlamalı.
 *  - Her rütbenin bitişi, bir sonrakinin minStars değerinin bir eksiğidir (ör. 0–49, 50–149 …).
 *  - emblem: amblem çiziminin adı (src/components/HeroEmblem.tsx). Yeni rütbe eklerken var olan
 *    bir amblemi seçebilirsiniz.
 */

export type EmblemKind =
  | 'pusula'
  | 'iz'
  | 'kirlangic'
  | 'okcu'
  | 'mavi-ay'
  | 'drone'
  | 'zaman'
  | 'kalem'
  | 'lale'
  | 'yildiz'
  | 'kervansaray'
  | 'usturlap'
  | 'kubbe'
  | 'harita'
  | 'cinar';

export interface HeroRank {
  /** Kalıcı kimlik (değiştirmeyin; kutlama takibi için kullanılır) */
  id: string;
  /** Bu rütbeye ulaşmak için gereken toplam yıldız */
  minStars: number;
  title: string;
  description: string;
  emblem: EmblemKind;
  /** Amblem ve kart renkleri: [ana, ikincil] */
  colors: [string, string];
}

export const HERO_RANKS: HeroRank[] = [
  {
    id: 'minik-kasif',
    minStars: 0,
    title: 'Minik Kaşif',
    description: 'Harflerin gizemli dünyasına ilk adımını attın!',
    emblem: 'pusula',
    colors: ['#f59e0b', '#fde68a'],
  },
  {
    id: 'hece-izci',
    minStars: 50,
    title: 'Hece İzci',
    description: 'Seslerin ve hecelerin izini süren dikkatli bir çırağa dönüştün.',
    emblem: 'iz',
    colors: ['#16a34a', '#bbf7d0'],
  },
  {
    id: 'kod-adi-kirlangic',
    minStars: 150,
    title: 'Kod Adı: Kırlangıç',
    description: 'Teknoloji ve hız seninle! Kelimeleri akıllı bir kaşif gibi çözüyorsun.',
    emblem: 'kirlangic',
    colors: ['#0284c7', '#bae6fd'],
  },
  {
    id: 'tozkoparan-okcusu',
    minStars: 300,
    title: 'Tozkoparan Okçusu',
    description: 'Hedefi tam on ikiden vuran usta bir okuma kahramanısın!',
    emblem: 'okcu',
    colors: ['#dc2626', '#fecaca'],
  },
  {
    id: 'mavi-ay-muhafizi',
    minStars: 500,
    title: 'Mavi Ay Muhafızı',
    description: 'Bilgi ve cesaretle tüm zorlu kelimelerin üstesinden geliyorsun.',
    emblem: 'mavi-ay',
    colors: ['#4f46e5', '#c7d2fe'],
  },
  {
    id: 'kirlangic-basmuhendisi',
    minStars: 800,
    title: 'Kırlangıç Başmühendisi',
    description: 'En uzun cümleleri bile ustalıkla kuran bir dahi oldun!',
    emblem: 'drone',
    colors: ['#0d9488', '#99f6e4'],
  },
  {
    id: 'efsane-zaman-kahramani',
    minStars: 1200,
    title: 'Efsane Zaman Kahramanı',
    description: 'Okuma ve yazma dünyasının yenilmez şampiyonusun!',
    emblem: 'zaman',
    colors: ['#c026d3', '#fbcfe8'],
  },
  {
    id: 'altin-kalem',
    minStars: 1700,
    title: 'Altın Kalem Ustası',
    description: 'Kalemin altın gibi! Harflerin, kelimelerin ve cümlelerin pırıl pırıl.',
    emblem: 'kalem',
    colors: ['#ca8a04', '#fef08a'],
  },
  {
    id: 'lale-bilgesi',
    minStars: 2300,
    title: 'Lale Bahçesi Bilgesi',
    description: 'Okuduğun her kitap bahçende bir lale açtırdı. Artık bir bilgesin!',
    emblem: 'lale',
    colors: ['#e11d48', '#fecdd3'],
  },
  {
    id: 'selcuklu-yildizi',
    minStars: 3000,
    title: 'Selçuklu Yıldızı',
    description: 'Sekiz köşeli yıldız gibi her yönde parlıyorsun. Büyük Selçukluların yıldızı artık sende!',
    emblem: 'yildiz',
    colors: ['#0e7490', '#a5f3fc'],
  },
  // — Türk devletleri yolculuğu: 3000 yıldızdan sonra yolculuk sürüyor —
  {
    id: 'kervansaray-muhafizi',
    minStars: 3800,
    title: 'Kervansaray Muhafızı',
    description: 'Anadolu Selçukluları yolların üstüne kervansaraylar yaptırdı. Sen de yolcuları koruyan bilge bir muhafızsın!',
    emblem: 'kervansaray',
    colors: ['#b45309', '#fed7aa'],
  },
  {
    id: 'semerkant-gokbilimcisi',
    minStars: 4700,
    title: 'Semerkant Gökbilimcisi',
    description: 'Timurlu hükümdarı Uluğ Bey, Semerkant’ta gökyüzünü inceleyen bir rasathane kurdu. Artık gözün yıldızlarda!',
    emblem: 'usturlap',
    colors: ['#1d4ed8', '#bfdbfe'],
  },
  {
    id: 'babur-mimari',
    minStars: 5700,
    title: 'Babür Bahçe Mimarı',
    description: 'Dünyanın en güzel yapılarından Tac Mahal, Babürlüler döneminde yapıldı. Kelimeleri bir sanat eseri gibi işliyorsun!',
    emblem: 'kubbe',
    colors: ['#7c3aed', '#ddd6fe'],
  },
  {
    id: 'deniz-haritacisi',
    minStars: 6800,
    title: 'Piri Reis’in Haritacısı',
    description: 'Osmanlı denizcisi Piri Reis, 1513’te ünlü dünya haritasını çizdi. Sen de bilginin haritasını çiziyorsun!',
    emblem: 'harita',
    colors: ['#0f766e', '#ccfbf1'],
  },
  {
    id: 'osmanli-cinari',
    minStars: 8000,
    title: 'Osmanlı Çınarı',
    description: 'Kökleri derinde, dalları gökyüzüne uzanan koca bir çınar gibisin. Kahraman Yolculuğu’nun zirvesine ulaştın!',
    emblem: 'cinar',
    colors: ['#15803d', '#bbf7d0'],
  },
];

/** Yıldız sayısına göre rütbenin sırası (0 tabanlı) */
export function rankIndexFor(stars: number): number {
  let idx = 0;
  HERO_RANKS.forEach((r, i) => {
    if (stars >= r.minStars) idx = i;
  });
  return idx;
}

export const rankFor = (stars: number): HeroRank => HERO_RANKS[rankIndexFor(stars)];

export interface RankProgress {
  current: HeroRank;
  index: number;
  next: HeroRank | null;
  /** Sonraki rütbeye kalan yıldız (son rütbede 0) */
  remaining: number;
  /** Bu rütbe aralığındaki ilerleme 0–1 (son rütbede 1) */
  ratio: number;
}

export function rankProgress(stars: number): RankProgress {
  const index = rankIndexFor(stars);
  const current = HERO_RANKS[index];
  const next = HERO_RANKS[index + 1] ?? null;
  if (!next) return { current, index, next, remaining: 0, ratio: 1 };
  const span = next.minStars - current.minStars;
  return { current, index, next, remaining: next.minStars - stars, ratio: Math.min(1, Math.max(0, (stars - current.minStars) / span)) };
}

/** "0 – 49" / "1200+" biçiminde yıldız aralığı */
export function rankRange(i: number): string {
  const r = HERO_RANKS[i];
  const next = HERO_RANKS[i + 1];
  return next ? `${r.minStars} – ${next.minStars - 1}` : `${r.minStars}+`;
}
