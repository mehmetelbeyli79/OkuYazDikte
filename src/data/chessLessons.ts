import type { PieceType } from '../lib/chess';

/**
 * SATRANÇ OKULU — 1. sınıf ve ilkokul öğrencileri için sıfırdan satranç.
 * Konum yazımı: "Rw:d4 Pb:d7" (K şah, Q vezir, R kale, B fil, N at, P piyon; w beyaz, b siyah).
 * Çocuk her zaman beyazla oynar.
 */

export type ChessEx =
  /** taşın gidebileceği bütün karelere dokun */
  | { k: 'moves'; prompt: string; pos: string; hero: string }
  /** verilen karelere dokun */
  | { k: 'find'; prompt: string; pos: string; targets: string[] }
  /** tek taşla bütün yıldızları topla */
  | { k: 'stars'; prompt: string; pos: string; hero: string; stars: string[] }
  /** bir siyah taşı al */
  | { k: 'capture'; prompt: string; pos: string }
  /** siyah şaha şah çek */
  | { k: 'check'; prompt: string; pos: string }
  /** şahını kurtar (kurallara uygun herhangi bir hamle) */
  | { k: 'escape'; prompt: string; pos: string }
  /** tek hamlede mat et */
  | { k: 'mate'; prompt: string; pos: string }
  | { k: 'quiz'; prompt: string; options: string[]; answer: number; pos?: string };

export interface ChessLesson {
  id: string;
  title: string;
  /** ders kartındaki taş (yoksa tahta simgesi) */
  piece?: PieceType;
  emoji: string;
  /** dersin başında okunan anlatım */
  intro: string[];
  /** anlatımda gösterilecek taş ve karesi (hamleleri sırayla parlar) */
  demo?: { pos: string; hero: string };
  exercises: ChessEx[];
}

const START = 'Rw:a1 Nw:b1 Bw:c1 Qw:d1 Kw:e1 Bw:f1 Nw:g1 Rw:h1 Pw:a2 Pw:b2 Pw:c2 Pw:d2 Pw:e2 Pw:f2 Pw:g2 Pw:h2 Rb:a8 Nb:b8 Bb:c8 Qb:d8 Kb:e8 Bb:f8 Nb:g8 Rb:h8 Pb:a7 Pb:b7 Pb:c7 Pb:d7 Pb:e7 Pb:f7 Pb:g7 Pb:h7';
/** Başlangıç dizilişinden bazı beyaz taşları çıkar */
const without = (...squares: string[]) =>
  START.split(' ')
    .filter((t) => !squares.includes(t.split(':')[1]))
    .join(' ');

export const CHESS_LESSONS: ChessLesson[] = [
  {
    id: 'tahta',
    title: 'Satranç Tahtası',
    emoji: '🏁',
    intro: [
      'Satranç, iki kişiyle oynanan bir akıl oyunudur. Bir oyuncu beyaz, diğeri siyah taşlarla oynar.',
      'Satranç tahtasında 64 kare vardır. Kareler açık ve koyu renkli, sırayla dizilmiştir.',
      'Tahtayı koyarken sağ alt köşede açık renkli kare olmalı. Kolay hatırla: "Sağ el beyaz!"',
    ],
    exercises: [
      { k: 'quiz', prompt: 'Satranç tahtasında kaç kare var?', options: ['16', '32', '64', '100'], answer: 2, pos: '' },
      { k: 'find', prompt: 'Tahtanın dört köşesindeki karelere dokun.', pos: '', targets: ['a8', 'h8', 'a1', 'h1'] },
      { k: 'quiz', prompt: 'Tahta doğru konunca sağ alt köşedeki kare ne renktir?', options: ['Açık renkli', 'Koyu renkli'], answer: 0, pos: '' },
      { k: 'find', prompt: 'En alttaki sıranın bütün karelerine dokun. Beyaz taşlar bu sıradan başlar.', pos: '', targets: ['a1', 'b1', 'c1', 'd1', 'e1', 'f1', 'g1', 'h1'] },
    ],
  },
  {
    id: 'kale',
    title: 'Kale',
    piece: 'kale',
    emoji: '🏰',
    intro: [
      'Bu taşın adı kale. Kale dümdüz gider: ileri, geri, sağa ve sola.',
      'İstediği kadar kare gidebilir. Ama başka bir taşın üstünden atlayamaz.',
      'Yolunda rakip taş varsa onu alabilir ve onun yerine geçer.',
    ],
    demo: { pos: 'Rw:d4', hero: 'd4' },
    exercises: [
      { k: 'moves', prompt: 'Kale düz gider. Kalenin gidebileceği bütün karelere dokun.', pos: 'Rw:d4', hero: 'd4' },
      { k: 'moves', prompt: 'Kale kendi piyonunun üstünden geçemez ama siyah atı alabilir. Gidebileceği karelere dokun.', pos: 'Rw:c3 Pw:c6 Nb:f3', hero: 'c3' },
      { k: 'stars', prompt: 'Kaleyle iki yıldızı da topla!', pos: 'Rw:a1', hero: 'a1', stars: ['a5', 'e5'] },
      { k: 'stars', prompt: 'Piyonların arasından geçerek yıldızları topla.', pos: 'Rw:a1 Pw:c1 Pw:a4', hero: 'a1', stars: ['h3', 'h8'] },
      { k: 'capture', prompt: 'Kaleyle bir siyah taş alabilirsin. Hangisi? Al onu!', pos: 'Rw:d4 Pb:b6 Nb:g7 Bb:d8' },
    ],
  },
  {
    id: 'fil',
    title: 'Fil',
    piece: 'fil',
    emoji: '🐘',
    intro: [
      'Bu taşın adı fil. Fil çapraz gider, yani köşeden köşeye.',
      'İstediği kadar kare gidebilir ama taşların üstünden atlayamaz.',
      'Açık renkli karede başlayan fil hep açık karelerde, koyu karede başlayan fil hep koyu karelerde kalır.',
    ],
    demo: { pos: 'Bw:d4', hero: 'd4' },
    exercises: [
      { k: 'moves', prompt: 'Fil çapraz gider. Filin gidebileceği bütün karelere dokun.', pos: 'Bw:d4', hero: 'd4' },
      { k: 'quiz', prompt: 'Koyu renkli karede başlayan fil hangi karelere gidebilir?', options: ['Yalnızca koyu renkli karelere', 'Yalnızca açık renkli karelere', 'Her kareye'], answer: 0, pos: 'Bw:c1' },
      { k: 'moves', prompt: 'Kendi piyonu filin yolunu kesiyor. Gidebileceği karelere dokun.', pos: 'Bw:e3 Pw:c5 Nb:g5', hero: 'e3' },
      { k: 'stars', prompt: 'Fille üç yıldızı da topla!', pos: 'Bw:c1', hero: 'c1', stars: ['e3', 'h6', 'b8'] },
      { k: 'capture', prompt: 'Fil hangi siyah taşı alabilir? Al onu!', pos: 'Bw:d3 Pb:d6 Rb:h7 Nb:a5 Qb:f6' },
    ],
  },
  {
    id: 'vezir',
    title: 'Vezir',
    piece: 'vezir',
    emoji: '👑',
    intro: [
      'Bu taş vezir. Satrancın en güçlü taşıdır!',
      'Vezir hem kale gibi düz, hem fil gibi çapraz gider. İstediği kadar kare gidebilir.',
      'Ama o da taşların üstünden atlayamaz.',
    ],
    demo: { pos: 'Qw:d4', hero: 'd4' },
    exercises: [
      { k: 'moves', prompt: 'Vezirin gidebileceği bütün karelere dokun. Çok kare var, sabırla!', pos: 'Qw:d4', hero: 'd4' },
      { k: 'quiz', prompt: 'Vezir hangi iki taşın hareketini birlikte yapar?', options: ['Kale ve fil', 'At ve piyon', 'Şah ve at'], answer: 0, pos: 'Qw:d4' },
      { k: 'stars', prompt: 'Vezirle üç köşedeki yıldızları topla.', pos: 'Qw:a1', hero: 'a1', stars: ['a8', 'h8', 'h1'] },
      { k: 'stars', prompt: 'Piyonlar vezirin yolunu kapatıyor. Yıldızları topla!', pos: 'Qw:d1 Pw:c2 Pw:d2 Pw:e2', hero: 'd1', stars: ['h5', 'a4'] },
      { k: 'capture', prompt: 'Vezir hangi siyah taşı alabilir? Al onu!', pos: 'Qw:e4 Pw:e5 Pb:e6 Rb:b7 Nb:h5 Bb:c3' },
    ],
  },
  {
    id: 'sah',
    title: 'Şah',
    piece: 'sah',
    emoji: '🤴',
    intro: [
      'Bu taş şah. Satrancın en önemli taşıdır. Oyunun amacı rakibin şahını yakalamaktır.',
      'Şah her yöne gidebilir ama yalnızca bir kare.',
      'Şah kendini tehlikeye atamaz: rakip taşın tehdit ettiği kareye gidemez.',
    ],
    demo: { pos: 'Kw:e4', hero: 'e4' },
    exercises: [
      { k: 'moves', prompt: 'Şah her yöne bir kare gider. Gidebileceği karelere dokun.', pos: 'Kw:e4', hero: 'e4' },
      { k: 'quiz', prompt: 'Şah bir hamlede kaç kare gidebilir?', options: ['1 kare', '2 kare', 'İstediği kadar'], answer: 0, pos: 'Kw:e4' },
      { k: 'moves', prompt: 'Siyah kale ikinci sırayı tehdit ediyor. Şah yalnızca güvenli karelere gidebilir. O karelere dokun.', pos: 'Kw:e1 Rb:a2', hero: 'e1' },
      { k: 'stars', prompt: 'Şahı yürüyerek yıldızlara götür.', pos: 'Kw:a1', hero: 'a1', stars: ['c3', 'e2'] },
      { k: 'quiz', prompt: 'Şah, rakibin tehdit ettiği bir kareye gidebilir mi?', options: ['Hayır, gidemez', 'Evet, gidebilir'], answer: 0 },
    ],
  },
  {
    id: 'at',
    title: 'At',
    piece: 'at',
    emoji: '🐴',
    intro: [
      'Bu taş at. At, "L" harfi çizerek gider: iki kare düz, sonra bir kare yana.',
      'At, taşların üstünden atlayabilen tek taştır!',
      'At her hamlede açık kareden koyu kareye, koyu kareden açık kareye zıplar.',
    ],
    demo: { pos: 'Nw:d4', hero: 'd4' },
    exercises: [
      { k: 'moves', prompt: 'At "L" çizer. Atın gidebileceği bütün karelere dokun.', pos: 'Nw:d4', hero: 'd4' },
      { k: 'quiz', prompt: 'At nasıl gider?', options: ['L harfi gibi', 'Dümdüz', 'Çapraz'], answer: 0, pos: 'Nw:d4' },
      { k: 'moves', prompt: 'Köşedeki at piyonların üstünden zıplayabilir. Gidebileceği karelere dokun.', pos: 'Nw:b1 Pw:a2 Pw:b2 Pw:c2', hero: 'b1' },
      { k: 'stars', prompt: 'Atla zıplaya zıplaya yıldızları topla!', pos: 'Nw:b1', hero: 'b1', stars: ['c3', 'e4', 'f6'] },
      { k: 'capture', prompt: 'At atlar! Hangi siyah taşı alabilir? Al onu!', pos: 'Nw:e4 Pb:e5 Pb:e6 Rb:f6 Bb:d5 Qb:c4' },
    ],
  },
  {
    id: 'piyon',
    title: 'Piyon',
    piece: 'piyon',
    emoji: '♟️',
    intro: [
      'Bu küçük asker piyon. Piyon hep ileri gider, asla geri dönmez.',
      'İlk hamlesinde 1 ya da 2 kare, sonra hep 1 kare ilerler.',
      'Piyon düz gider ama çapraz alır! Tahtanın sonuna ulaşırsa vezir, kale, fil ya da at olabilir. Çoğu zaman en güçlü taş olan vezir seçilir.',
    ],
    demo: { pos: 'Pw:e2', hero: 'e2' },
    exercises: [
      { k: 'moves', prompt: 'Piyon ilk hamlesinde 1 ya da 2 kare gidebilir. O karelere dokun.', pos: 'Pw:e2', hero: 'e2' },
      { k: 'moves', prompt: 'Önü kapalı piyon ileri gidemez ama çapraz alabilir. Gidebileceği karelere dokun.', pos: 'Pw:d4 Pb:d5 Nb:e5 Bb:c5', hero: 'd4' },
      { k: 'quiz', prompt: 'Piyon geri gidebilir mi?', options: ['Hayır, hep ileri gider', 'Evet, gidebilir'], answer: 0, pos: 'Pw:d4' },
      { k: 'capture', prompt: 'Piyon çapraz alır. Hangi siyah taşı alabilir? Al onu!', pos: 'Pw:b6 Pw:g5 Rb:a7 Pb:b7 Nb:h4' },
      { k: 'stars', prompt: 'Piyonu son sıraya götür, vezir olsun!', pos: 'Pw:e7', hero: 'e7', stars: ['e8'] },
    ],
  },
  {
    id: 'dizilis',
    title: 'Taşları Diz',
    emoji: '🧩',
    intro: [
      'Oyuna başlarken taşlar hep aynı yere dizilir.',
      'Kaleler köşelere, yanlarına atlar, sonra filler. Vezir kendi rengini sever: beyaz vezir açık kareye konur. Şah da vezirin yanına.',
      'Piyonlar, büyük taşların önünde bir sıra olur.',
    ],
    exercises: [
      { k: 'find', prompt: 'Kaleler köşelere konur. Beyaz kalelerin karelerine dokun.', pos: without('a1', 'h1'), targets: ['a1', 'h1'] },
      { k: 'find', prompt: 'Atlar kalelerin yanına konur. Beyaz atların karelerine dokun.', pos: without('b1', 'g1'), targets: ['b1', 'g1'] },
      { k: 'find', prompt: 'Filler atların yanına konur. Beyaz fillerin karelerine dokun.', pos: without('c1', 'f1'), targets: ['c1', 'f1'] },
      { k: 'find', prompt: 'Vezir kendi rengini sever. Beyaz vezir hangi kareye konur?', pos: without('d1'), targets: ['d1'] },
      { k: 'find', prompt: 'Şah, vezirin yanına konur. Beyaz şahın karesine dokun.', pos: without('e1'), targets: ['e1'] },
      { k: 'find', prompt: 'Piyonlar önde bir sıra olur. Beyaz piyonların karelerine dokun.', pos: without('a2', 'b2', 'c2', 'd2', 'e2', 'f2', 'g2', 'h2'), targets: ['a2', 'b2', 'c2', 'd2', 'e2', 'f2', 'g2', 'h2'] },
    ],
  },
  {
    id: 'sahcek',
    title: 'Şah Çekmek',
    emoji: '⚠️',
    intro: [
      'Bir taş rakibin şahını tehdit ederse buna "şah çekmek" denir. "Şah!" diye söyleriz.',
      'Şahı tehdit edilen oyuncu hemen şahını kurtarmalıdır.',
      'Üç yol var: şahı kaçırmak, araya bir taş koymak ya da tehdit eden taşı almak.',
    ],
    exercises: [
      { k: 'quiz', prompt: 'Şah çekmek ne demek?', options: ['Rakibin şahını tehdit etmek', 'Şahı tahtadan almak', 'Şahla oynamak'], answer: 0 },
      { k: 'check', prompt: 'Kaleyle siyah şaha şah çek!', pos: 'Kw:g1 Rw:a1 Kb:e8' },
      { k: 'check', prompt: 'Atla siyah şaha şah çek!', pos: 'Kw:g1 Nw:e4 Kb:e8' },
      { k: 'escape', prompt: 'Siyah kale şah çekti! Şahını güvenli bir kareye kaçır.', pos: 'Kw:e1 Pw:d2 Pw:f2 Rb:e8 Kb:a8' },
      { k: 'escape', prompt: 'Şahına şah çekildi ve kaçacak yeri yok! Araya bir taş koyarak kurtar.', pos: 'Kw:g1 Pw:f2 Pw:g2 Pw:h2 Rw:c3 Rb:a1 Kb:g8' },
    ],
  },
  {
    id: 'mat',
    title: 'Mat!',
    emoji: '🏆',
    intro: [
      'Şah çekildiğinde şahın kaçacak yeri yoksa, araya taş konamıyorsa ve tehdit eden taş alınamıyorsa buna "mat" denir.',
      'Mat olan oyuncu oyunu kaybeder. Satrancın amacı rakibi mat etmektir!',
      'Hadi, tek hamlede mat etmeyi deneyelim.',
    ],
    exercises: [
      { k: 'quiz', prompt: 'Mat ne demek?', options: ['Şah tehdit altında ve kurtulamıyor: oyun biter', 'Bir taşı almak', 'Berabere kalmak'], answer: 0 },
      { k: 'mate', prompt: 'Siyah şahın önü kendi piyonlarıyla kapalı. Kaleyle tek hamlede mat et!', pos: 'Kw:g1 Rw:a1 Kb:g8 Pb:f7 Pb:g7 Pb:h7' },
      { k: 'mate', prompt: 'İki kale birlikte çalışır. Tek hamlede mat et!', pos: 'Kw:a1 Rw:b7 Rw:h1 Kb:e8' },
      { k: 'mate', prompt: 'Vezir ve şah takım oldu. Tek hamlede mat et!', pos: 'Kw:f6 Qw:a7 Kb:f8' },
      { k: 'mate', prompt: 'Vezir uzaktan gelir! Tek hamlede mat et.', pos: 'Kw:b6 Qw:h2 Kb:a8' },
    ],
  },
];
