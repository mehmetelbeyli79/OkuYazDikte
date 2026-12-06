import { LETTER_GROUPS, LETTER_ORDER } from './mebCurriculum';

export interface ProgressCounters {
  tracing: number;
  reading: number;
  dictation: number;
  syllables: number;
  games: number;
}

export interface BadgeCtx {
  stars: number;
  streak: number;
  counters: ProgressCounters;
  currentLetter: string;
}

export interface BadgeDef {
  id: string;
  emoji: string;
  title: string;
  description: string;
  earned: (c: BadgeCtx) => boolean;
}

const letterIndex = (c: BadgeCtx) => LETTER_ORDER.indexOf(c.currentLetter);

export const BADGES: BadgeDef[] = [
  { id: 'ilk-yildiz', emoji: '⭐', title: 'İlk Yıldız', description: 'İlk yıldızını kazandın!', earned: (c) => c.stars >= 1 },
  { id: 'yildiz-25', emoji: '🌟', title: 'Yıldız Avcısı', description: '25 yıldız topladın.', earned: (c) => c.stars >= 25 },
  { id: 'yildiz-100', emoji: '💫', title: 'Gökyüzü', description: '100 yıldız topladın.', earned: (c) => c.stars >= 100 },
  { id: 'seri-3', emoji: '🔥', title: '3 Gün Seri', description: '3 gün üst üste çalıştın.', earned: (c) => c.streak >= 3 },
  { id: 'seri-7', emoji: '🏅', title: 'Haftanın Yıldızı', description: '7 gün üst üste çalıştın.', earned: (c) => c.streak >= 7 },
  { id: 'hece-10', emoji: '🔤', title: 'Hece Kaşifi', description: '10 hece dinledin.', earned: (c) => c.counters.syllables >= 10 },
  { id: 'kalem-1', emoji: '✏️', title: 'Minik Kalem', description: 'İlk harfini yazdın.', earned: (c) => c.counters.tracing >= 1 },
  { id: 'kalem-20', emoji: '🖍️', title: 'Usta Kalem', description: '20 harf yazdın.', earned: (c) => c.counters.tracing >= 20 },
  { id: 'okur-5', emoji: '📖', title: 'Okuyucu', description: '5 kez doğru okudun.', earned: (c) => c.counters.reading >= 5 },
  { id: 'okur-25', emoji: '📚', title: 'Kitap Kurdu', description: '25 kez doğru okudun.', earned: (c) => c.counters.reading >= 25 },
  { id: 'oyun-10', emoji: '🎮', title: 'Oyun Ustası', description: '10 oyun turu tamamladın.', earned: (c) => c.counters.games >= 10 },
  { id: 'dikte-3', emoji: '📝', title: 'Dikte Kahramanı', description: '3 dikte çalışması yaptın.', earned: (c) => c.counters.dictation >= 3 },
  ...LETTER_GROUPS.map<BadgeDef>((g) => ({
    id: `grup-${g.id}`,
    emoji: ['🍎', '🍊', '🍀', '💎', '👑'][g.id - 1],
    title: `${g.title} Tamam`,
    description: `${g.letters.join(', ')} harflerini öğrendin.`,
    earned: (c) => letterIndex(c) >= LETTER_ORDER.indexOf(g.letters[g.letters.length - 1]),
  })),
];
