/**
 * OYNANABİLİR KAHRAMANLAR
 * Her kahramanın bir hikâyesi, kilit koşulu ve oyunlarda bölüm başına 2 kez kullanılabilen
 * bir süper gücü vardır. Avatar çizimleri: src/components/HeroAvatar.tsx (avatar alanı).
 *
 * Kilit koşulu: toplam yıldız (rütbe yıldızı) VEYA herhangi bir oyunda ulaşılan bölüm.
 * Değerleri değiştirmek kayıtlı ilerlemeyi bozmaz.
 */

export type HeroPower = 'isabet' | 'tarama' | 'zaman' | 'kalkan' | 'tamir' | 'cifte' | 'yelken' | 'bilgelik' | 'miknatis' | 'buz';
export type AvatarKind = 'iskender' | 'yigit' | 'mavi-ay' | 'icat' | 'tikir' | 'defne' | 'deniz' | 'bilge' | 'efe' | 'ada';

export interface Hero {
  /** Kalıcı kimlik (değiştirmeyin; seçili kahraman bununla saklanır) */
  id: string;
  name: string;
  /** Kısa unvan */
  title: string;
  story: string;
  avatar: AvatarKind;
  color: string;
  power: HeroPower;
  powerName: string;
  powerDesc: string;
  /** Açılması için gereken toplam yıldız (0 = başlangıçta açık) */
  unlockStars: number;
  /** Ya da herhangi bir oyunda bu bölümü tamamlamak (0 = yok) */
  unlockStage: number;
}

/** Bölüm başına güç kullanım hakkı */
export const POWER_USES_PER_STAGE = 2;
/** Zaman Bükümü: süre ve yavaşlatma oranı */
export const TIME_WARP_MS = 10_000;
export const TIME_WARP_SCALE = 0.5;
/** Rüzgârlı Yelken: anında verilen bonus puan */
export const SAIL_BONUS = 5;
/** Buz Işını: hareketli oyunlarda zamanın tamamen durduğu süre */
export const FREEZE_MS = 6_000;

export const HEROES: Hero[] = [
  {
    id: 'iskender',
    name: 'İskender',
    title: 'Zaman Okçusu',
    story: 'Zamanın içinde yolculuk eden cesur okçu. Oku hiç şaşmaz; yanlış harfleri tek atışta yolundan çeker.',
    avatar: 'iskender',
    color: '#dc2626',
    power: 'isabet',
    powerName: 'Tam İsabet Oku',
    powerDesc: 'Yanlış seçeneklerden birini ok ile vurup oyundan çıkarır.',
    unlockStars: 0,
    unlockStage: 0,
  },
  {
    id: 'yigit',
    name: 'Yiğit',
    title: 'Kod Adı: Kırlangıç',
    story: 'Kendi yaptığı akıllı dronuyla her yeri tarayan genç mucit. Kelimelerin içindeki heceleri bir bakışta görür.',
    avatar: 'yigit',
    color: '#0284c7',
    power: 'tarama',
    powerName: 'Akıllı Drone Taraması',
    powerDesc: 'Kelimeyi renkli hecelerine ayırır, aranan heceyi parlatıp yavaşça okur.',
    unlockStars: 0,
    unlockStage: 0,
  },
  {
    id: 'mavi-ay',
    name: 'Sinan & Elif',
    title: 'Mavi Ay Ekibi',
    story: 'Mavi Ay’ın ışığıyla zamanı yavaşlatabilen iki kardeş. Acele etmeden, dikkatle okumayı severler.',
    avatar: 'mavi-ay',
    color: '#4f46e5',
    power: 'zaman',
    powerName: 'Zaman Bükümü',
    powerDesc: 'Hareketli oyunlarda her şeyi 10 saniye %50 yavaşlatır. Hareketsiz oyunlarda kaybedilen bir kalbi geri getirir.',
    unlockStars: 150,
    unlockStage: 5,
  },
  {
    id: 'icat',
    name: 'Aslan & Selim',
    title: 'Kırlangıç İcat Ekibi',
    story: 'Atölyelerinde kalkanlar ve turbo motorlar icat eden iki usta. Bir hata onları asla durduramaz.',
    avatar: 'icat',
    color: '#0d9488',
    power: 'kalkan',
    powerName: 'İcat Kalkanı & Turbo',
    powerDesc: 'İlk hatada kalbini korur ve bu bölümde 3 seri doğruda yıldızları ×2 yapar.',
    unlockStars: 300,
    unlockStage: 10,
  },
  // ---- Çınar Sokağı Tayfası (özgün karakterler)
  {
    id: 'tikir',
    name: 'Tıkır',
    title: 'Çınar Sokağı’nın Robotu',
    story: 'Eski bir radyonun parçalarından yapılmış, kalbi kocaman tenekeden robot. Bozulan her şeyi tamir eder, en çok da arkadaşlarının moralini!',
    avatar: 'tikir',
    color: '#64748b',
    power: 'tamir',
    powerName: 'Tamir Modu',
    powerDesc: 'Kaybedilen bir kalbi tamir eder. Kalplerin doluysa seni bir kez koruyan kalkan takar.',
    unlockStars: 80,
    unlockStage: 3,
  },
  {
    id: 'defne',
    name: 'Defne & Pamuk',
    title: 'Büyüteçli Kaşifler',
    story: 'Defne elinde büyüteciyle her ipucunu bulur; beyaz kedisi Pamuk da yanlış yolları koklayıp hemen anlar.',
    avatar: 'defne',
    color: '#db2777',
    power: 'cifte',
    powerName: 'Pamuk’un Patisi',
    powerDesc: 'Pamuk iki yanlış seçeneği birden patisiyle oyundan çıkarır.',
    unlockStars: 220,
    unlockStage: 6,
  },
  {
    id: 'deniz',
    name: 'Kaptan Deniz',
    title: 'Boğaz’ın Minik Kaptanı',
    story: 'Küçük vapuruyla iki kıta arasında yolcu taşıyan neşeli kaptan. Rüzgârı arkasına alınca kimse ona yetişemez.',
    avatar: 'deniz',
    color: '#0369a1',
    power: 'yelken',
    powerName: 'Rüzgârlı Yelken',
    powerDesc: 'Hemen 5 bonus yıldız kazandırır ve bu bölümde serilerde yıldızları ×4 yapar.',
    unlockStars: 420,
    unlockStage: 8,
  },
  {
    id: 'bilge',
    name: 'Bilge Baykuş',
    title: 'Gece Kütüphanecisi',
    story: 'Mahalle kütüphanesinin gece bekçisi, bin kitap okumuş bilge baykuş. Bir kelimeye bakınca sırrını hemen fısıldar.',
    avatar: 'bilge',
    color: '#7c3aed',
    power: 'bilgelik',
    powerName: 'Baykuş Fısıltısı',
    powerDesc: 'Bir yanlış seçeneği siler ve aranan kelimeyi hece hece yavaşça fısıldar.',
    unlockStars: 650,
    unlockStage: 10,
  },
  // ---- Şimşek Takımı (özgün süper kahramanlar)
  {
    id: 'efe',
    name: 'Efe',
    title: 'Şimşek Takımı Kaptanı',
    story: 'Şimşek desenli atkısıyla mahallenin en hızlı koşucusu. Süper mıknatıs eldiveni yanlış olan her şeyi kendine çeker.',
    avatar: 'efe',
    color: '#ca8a04',
    power: 'miknatis',
    powerName: 'Süper Mıknatıs',
    powerDesc: 'Yanlış seçeneklerin hepsini (en çok üç tane) mıknatısıyla çekip oyundan çıkarır.',
    unlockStars: 120,
    unlockStage: 4,
  },
  {
    id: 'ada',
    name: 'Ada',
    title: 'Şimşek Takımı Mucidi',
    story: 'Kendi yaptığı buz ışını tabancasıyla zamanı bile dondurabilen dâhi mucit. Takımın planlarını hep o hazırlar.',
    avatar: 'ada',
    color: '#0891b2',
    power: 'buz',
    powerName: 'Buz Işını',
    powerDesc: 'Hareketli oyunlarda zamanı 6 saniye tamamen dondurur. Hareketsiz oyunlarda seni bir hataya karşı buz kalkanıyla korur.',
    unlockStars: 300,
    unlockStage: 7,
  },
];

export const DEFAULT_HERO_ID = 'iskender';

export const heroById = (id: string): Hero => HEROES.find((h) => h.id === id) ?? HEROES[0];

export function isHeroUnlocked(hero: Hero, stars: number, maxStage: number): boolean {
  if (hero.unlockStars === 0 && hero.unlockStage === 0) return true;
  return stars >= hero.unlockStars || (hero.unlockStage > 0 && maxStage >= hero.unlockStage);
}

/** Kilitli kahraman için çocuğa okunacak/gösterilecek koşul */
export function unlockText(hero: Hero): string {
  return `${hero.unlockStars} yıldız topla ya da bir oyunda ${hero.unlockStage}. bölümü bitir.`;
}
