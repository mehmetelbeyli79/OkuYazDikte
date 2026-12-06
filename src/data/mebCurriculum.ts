/**
 * MEB Türkiye Yüzyılı Maarif Modeli — 1. Sınıf İlk Okuma Yazma harf sırası ve veri seti.
 *
 * KURAL: Her grubun kelime ve cümleleri YALNIZCA o gruba kadar (o grup dahil) öğretilmiş
 * harflerden oluşur ve en az bir tane o grubun yeni harfini içerir.
 * Bu kural `npm run validate` (scripts/validate-curriculum.ts) ile otomatik doğrulanır;
 * doğrulama `npm run build` öncesinde de çalışır.
 *
 * Bu dosya bilinçli olarak bağımlılıksızdır (Node'un TypeScript desteğiyle doğrudan çalışabilir).
 */

export const TURKISH_ALPHABET = [
  'a', 'b', 'c', 'ç', 'd', 'e', 'f', 'g', 'ğ', 'h', 'ı', 'i', 'j', 'k', 'l',
  'm', 'n', 'o', 'ö', 'p', 'r', 's', 'ş', 't', 'u', 'ü', 'v', 'y', 'z',
] as const;

export const VOWELS = ['a', 'e', 'ı', 'i', 'o', 'ö', 'u', 'ü'] as const;

export interface WordItem {
  /** Kelimenin yazılışı (özel isimler büyük harfle başlar) */
  text: string;
  /** Okuma bilmeyen çocuk için görsel ipucu */
  emoji?: string;
  /** Özel isim mi? */
  name?: boolean;
  /** "al / tut / iste / getir / ver" kalıplarında nesne olarak kullanılabilir mi? */
  portable?: boolean;
}

export interface LetterGroup {
  id: number;
  title: string;
  /** Tailwind uyumlu ana renk (hex) */
  color: string;
  letters: string[];
  words: WordItem[];
  sentences: string[];
}

/** Şablon cümle üretiminde kullanılan emir kipindeki fiiller */
export const TEMPLATE_VERBS: string[] = ['al', 'tut', 'iste', 'getir', 'ver'];

export const LETTER_GROUPS: LetterGroup[] = [
  {
    id: 1,
    title: '1. Grup',
    color: '#ef4444',
    letters: ['a', 'n', 'e', 't', 'i', 'l'],
    words: [
      { text: 'an' }, { text: 'en' }, { text: 'el', emoji: '✋' }, { text: 'al' },
      { text: 'at', emoji: '🐴' }, { text: 'et', emoji: '🥩' }, { text: 'ne' }, { text: 'il' },
      { text: 'ana' }, { text: 'ata', emoji: '🧓' }, { text: 'ile' }, { text: 'ten' },
      { text: 'tel', portable: true }, { text: 'net' }, { text: 'anne', emoji: '👩' },
      { text: 'anneanne', emoji: '👵' }, { text: 'nine', emoji: '👵' }, { text: 'nane', emoji: '🌿', portable: true },
      { text: 'lale', emoji: '🌷', portable: true }, { text: 'tane' }, { text: 'ilan', emoji: '📋' },
      { text: 'alet', emoji: '🔧', portable: true }, { text: 'inat' }, { text: 'etli' },
      { text: 'elli' }, { text: 'telli' }, { text: 'ninni', emoji: '🎶' }, { text: 'tente', emoji: '⛱️' },
      { text: 'tatil', emoji: '🏖️' }, { text: 'atlet', emoji: '🎽', portable: true }, { text: 'aile', emoji: '👨‍👩‍👧' },
      { text: 'anla' }, { text: 'atla' }, { text: 'anlat' }, { text: 'ilet' },
      { text: 'Ali', emoji: '👦', name: true }, { text: 'Ela', emoji: '👧', name: true },
      { text: 'Nil', emoji: '👧', name: true }, { text: 'Talat', emoji: '👨', name: true },
      { text: 'Nalan', emoji: '👩', name: true }, { text: 'Lale', emoji: '👧', name: true },
    ],
    sentences: [
      'Ali at al.',
      'Ela el ele.',
      'Anne, nane al.',
      'Nine, lale al.',
      'Ali ile Ela.',
      'Ela, alet al.',
      'Ali, atla!',
      'Nil, tel al.',
      'Ali, elli tane lale al.',
      'Nalan, ninni anlat.',
      'Talat, tente al.',
      'Anneanne, Ela ile Ali.',
    ],
  },
  {
    id: 2,
    title: '2. Grup',
    color: '#f59e0b',
    letters: ['o', 'k', 'u', 'r', 'ı', 'm'],
    words: [
      { text: 'ok', emoji: '🏹' }, { text: 'on' }, { text: 'kol', emoji: '💪' }, { text: 'kar', emoji: '❄️' },
      { text: 'kum', emoji: '🏝️' }, { text: 'mum', emoji: '🕯️', portable: true }, { text: 'kim' },
      { text: 'iki' }, { text: 'arı', emoji: '🐝' }, { text: 'oku', emoji: '📖' }, { text: 'tut' },
      { text: 'mama' }, { text: 'kara' }, { text: 'okul', emoji: '🏫' }, { text: 'kurt', emoji: '🐺' },
      { text: 'kutu', emoji: '📦', portable: true }, { text: 'tren', emoji: '🚆' }, { text: 'erik', portable: true },
      { text: 'inek', emoji: '🐄' }, { text: 'kek', emoji: '🍰', portable: true }, { text: 'elma', emoji: '🍎', portable: true },
      { text: 'kalem', emoji: '✏️', portable: true }, { text: 'armut', emoji: '🍐', portable: true },
      { text: 'limon', emoji: '🍋', portable: true }, { text: 'ekmek', emoji: '🍞', portable: true },
      { text: 'kulak', emoji: '👂' }, { text: 'kartal', emoji: '🦅' }, { text: 'tırtıl', emoji: '🐛' },
      { text: 'tarak', portable: true }, { text: 'tarla', emoji: '🌾' }, { text: 'kilim' },
      { text: 'mantar', emoji: '🍄', portable: true }, { text: 'karton', portable: true },
      { text: 'makarna', emoji: '🍝', portable: true }, { text: 'marul', emoji: '🥬', portable: true },
      { text: 'lokum', emoji: '🍬', portable: true }, { text: 'limonata', emoji: '🍋', portable: true },
      { text: 'ırmak', emoji: '🏞️' }, { text: 'ılık' }, { text: 'mutlu', emoji: '😊' }, { text: 'umut' },
      { text: 'roket', emoji: '🚀' }, { text: 'motor', emoji: '🏍️' }, { text: 'tekerlek', emoji: '🛞' },
      { text: 'kirli' }, { text: 'minik' }, { text: 'annem', emoji: '👩' }, { text: 'ninem', emoji: '👵' },
      { text: 'Murat', emoji: '👦', name: true }, { text: 'Kemal', emoji: '👦', name: true },
      { text: 'Mert', emoji: '👦', name: true }, { text: 'Kerem', emoji: '👦', name: true },
      { text: 'Melek', emoji: '👧', name: true }, { text: 'Okan', emoji: '👦', name: true },
      { text: 'Nur', emoji: '👧', name: true }, { text: 'Emre', emoji: '👦', name: true },
      { text: 'Irmak', emoji: '👧', name: true }, { text: 'Umut', emoji: '👦', name: true },
    ],
    sentences: [
      'Oku, Okan, oku.',
      'Annem, ekmek al.',
      'Murat, kalem al.',
      'Melek mutlu.',
      'Kar mı, kum mu?',
      'Annem kek alır.',
      'Kemal, elma ile armut al.',
      'Nur, kilim kirli mi?',
      'Annem marul ile limon alır.',
      'Emre mutlu mu?',
      'Okul tatil mi?',
      'Melek, minik kek al.',
      'Kartal ulu, tırtıl minik.',
      'Kerem okulu tanır.',
    ],
  },
  {
    id: 3,
    title: '3. Grup',
    color: '#10b981',
    letters: ['ü', 's', 'ö', 'y', 'd', 'z'],
    words: [
      { text: 'su', emoji: '💧', portable: true }, { text: 'süt', emoji: '🥛', portable: true }, { text: 'ses', emoji: '🔊' },
      { text: 'söz' }, { text: 'yüz' }, { text: 'yol', emoji: '🛣️' }, { text: 'yaz', emoji: '☀️' },
      { text: 'kaz', emoji: '🪿' }, { text: 'tuz', emoji: '🧂', portable: true }, { text: 'muz', emoji: '🍌', portable: true },
      { text: 'dut', portable: true }, { text: 'zil', emoji: '🔔' }, { text: 'sis', emoji: '🌫️' },
      { text: 'ayı', emoji: '🐻' }, { text: 'saat', emoji: '⏰', portable: true }, { text: 'sarı', emoji: '🟡' },
      { text: 'sıra' }, { text: 'kuzu', emoji: '🐑' }, { text: 'deniz', emoji: '🌊' }, { text: 'dede', emoji: '👴' },
      { text: 'kedi', emoji: '🐱' }, { text: 'köy', emoji: '🏡' }, { text: 'masa' }, { text: 'kaya', emoji: '🪨' },
      { text: 'ayna', emoji: '🪞', portable: true }, { text: 'oyun', emoji: '🎲' }, { text: 'odun', emoji: '🪵', portable: true },
      { text: 'ütü', portable: true }, { text: 'üzüm', emoji: '🍇', portable: true }, { text: 'ödül', emoji: '🏆' },
      { text: 'yedi' }, { text: 'dört' }, { text: 'sekiz' }, { text: 'dokuz' },
      { text: 'doktor', emoji: '🧑‍⚕️' }, { text: 'düdük', portable: true }, { text: 'yıldız', emoji: '⭐' },
      { text: 'yemek', emoji: '🍽️' }, { text: 'yumurta', emoji: '🥚', portable: true }, { text: 'ördek', emoji: '🦆' },
      { text: 'öykü', emoji: '📖' }, { text: 'sandal', emoji: '⛵' }, { text: 'sandalye', emoji: '🪑' },
      { text: 'dondurma', emoji: '🍦', portable: true }, { text: 'domates', emoji: '🍅', portable: true },
      { text: 'kiraz', emoji: '🍒', portable: true }, { text: 'mısır', emoji: '🌽', portable: true },
      { text: 'kazak', emoji: '🧥' }, { text: 'yastık', portable: true }, { text: 'elmas', emoji: '💎' },
      { text: 'durak', emoji: '🚏' }, { text: 'sözlük', portable: true }, { text: 'temiz' },
      { text: 'Deniz', emoji: '👦', name: true }, { text: 'Selin', emoji: '👧', name: true },
      { text: 'Sude', emoji: '👧', name: true }, { text: 'Oya', emoji: '👧', name: true },
      { text: 'Yaren', emoji: '👧', name: true }, { text: 'Selim', emoji: '👦', name: true },
      { text: 'Esra', emoji: '👧', name: true }, { text: 'Sena', emoji: '👧', name: true },
      { text: 'Duru', emoji: '👧', name: true }, { text: 'Arda', emoji: '👦', name: true },
      { text: 'Ada', emoji: '👧', name: true }, { text: 'Ayla', emoji: '👧', name: true },
    ],
    sentences: [
      'Deniz, süt al.',
      'Dede, kuzu nerede?',
      'Sude yemek yedi.',
      'Selin sarı düdük aldı.',
      'Yaren kedi ile oyun oynar.',
      'Annem dondurma aldı.',
      'Oya üzüm yedi.',
      'Sena masaya kalem koydu.',
      'Saat sekiz oldu.',
      'Dedem ile yürüdük.',
      'Kedi süt istedi.',
      'Domates kırmızı mı?',
      'Deniz okulda oyun oynadı.',
      'Ada yıldız saydı.',
    ],
  },
  {
    id: 4,
    title: '4. Grup',
    color: '#3b82f6',
    letters: ['ç', 'b', 'g', 'c', 'ş'],
    words: [
      { text: 'bal', emoji: '🍯', portable: true }, { text: 'buz', emoji: '🧊' }, { text: 'gül', emoji: '🌹', portable: true },
      { text: 'göz', emoji: '👁️' }, { text: 'kuş', emoji: '🐦' }, { text: 'çay', emoji: '☕', portable: true },
      { text: 'cam' }, { text: 'saç' }, { text: 'beş' }, { text: 'üç' }, { text: 'baba', emoji: '👨' },
      { text: 'gemi', emoji: '🚢' }, { text: 'gece', emoji: '🌙' }, { text: 'bebek', emoji: '👶' },
      { text: 'balık', emoji: '🐟', portable: true }, { text: 'çiçek', emoji: '🌸', portable: true },
      { text: 'güneş', emoji: '☀️' }, { text: 'ceket', emoji: '🧥', portable: true }, { text: 'çanta', emoji: '🎒', portable: true },
      { text: 'şeker', emoji: '🍬', portable: true }, { text: 'şemsiye', emoji: '☂️', portable: true },
      { text: 'kaşık', emoji: '🥄', portable: true }, { text: 'çatal', emoji: '🍴', portable: true },
      { text: 'tabak', emoji: '🍽️', portable: true }, { text: 'bardak', emoji: '🥛', portable: true },
      { text: 'çocuk', emoji: '🧒' }, { text: 'bulut', emoji: '☁️' }, { text: 'böcek', emoji: '🐞' },
      { text: 'kelebek', emoji: '🦋' }, { text: 'çorba', emoji: '🍲' }, { text: 'güzel' },
      { text: 'çilek', emoji: '🍓', portable: true }, { text: 'şişe', emoji: '🍾', portable: true },
      { text: 'şarkı', emoji: '🎵' }, { text: 'kabak', emoji: '🎃', portable: true },
      { text: 'uçak', emoji: '✈️' }, { text: 'otobüs', emoji: '🚌' }, { text: 'bisiklet', emoji: '🚲' },
      { text: 'gözlük', emoji: '👓', portable: true }, { text: 'çekiç', emoji: '🔨', portable: true },
      { text: 'salıncak' }, { text: 'elbise', emoji: '👗', portable: true }, { text: 'bilgisayar', emoji: '💻' },
      { text: 'Cem', emoji: '👦', name: true }, { text: 'Can', emoji: '👦', name: true },
      { text: 'Banu', emoji: '👧', name: true }, { text: 'Gül', emoji: '👧', name: true },
      { text: 'Barış', emoji: '👦', name: true }, { text: 'Berk', emoji: '👦', name: true },
      { text: 'Burak', emoji: '👦', name: true }, { text: 'Ceren', emoji: '👧', name: true },
      { text: 'Şule', emoji: '👧', name: true }, { text: 'Ece', emoji: '👧', name: true },
      { text: 'Gizem', emoji: '👧', name: true }, { text: 'Buse', emoji: '👧', name: true },
      { text: 'Çınar', emoji: '👦', name: true }, { text: 'Ayşe', emoji: '👧', name: true },
    ],
    sentences: [
      'Baba çiçek getirdi.',
      'Güneş bulut arkasında.',
      'Can çorba içti.',
      'Bebek beşikte uyudu.',
      'Cem balık tuttu.',
      'Ece güzel bir şarkı söyledi.',
      'Şule kuşlara ekmek attı.',
      'Barış kırmızı bir çilek yedi.',
      'Gizem çantasını unuttu.',
      'Çocuklar okulda oyun oynadı.',
      'Gece gökte çok yıldız gördük.',
      'Buse bisiklet sürdü.',
      'Ayşe, şemsiye al.',
    ],
  },
  {
    id: 5,
    title: '5. Grup',
    color: '#8b5cf6',
    letters: ['p', 'h', 'v', 'ğ', 'f', 'j'],
    words: [
      { text: 'ev', emoji: '🏠' }, { text: 'top', emoji: '⚽', portable: true }, { text: 'dağ', emoji: '⛰️' },
      { text: 'fil', emoji: '🐘' }, { text: 'kalp', emoji: '❤️' }, { text: 'plaj', emoji: '🏖️' },
      { text: 'hava' }, { text: 'fare', emoji: '🐭' }, { text: 'jöle', emoji: '🍮', portable: true },
      { text: 'ağaç', emoji: '🌳' }, { text: 'kitap', emoji: '📚', portable: true }, { text: 'pasta', emoji: '🎂', portable: true },
      { text: 'horoz', emoji: '🐓' }, { text: 'havuç', emoji: '🥕', portable: true }, { text: 'vapur', emoji: '⛴️' },
      { text: 'davul', emoji: '🥁' }, { text: 'havlu', portable: true }, { text: 'şapka', emoji: '👒', portable: true },
      { text: 'köpek', emoji: '🐶' }, { text: 'kaplan', emoji: '🐯' }, { text: 'fındık', emoji: '🌰', portable: true },
      { text: 'defter', emoji: '📓', portable: true }, { text: 'parmak', emoji: '☝️' }, { text: 'kağıt', emoji: '📄', portable: true },
      { text: 'yağmur', emoji: '🌧️' }, { text: 'hediye', emoji: '🎁', portable: true }, { text: 'harita', emoji: '🗺️', portable: true },
      { text: 'pijama', portable: true }, { text: 'papatya', emoji: '🌼', portable: true }, { text: 'portakal', emoji: '🍊', portable: true },
      { text: 'civciv', emoji: '🐥' }, { text: 'ceviz', emoji: '🌰', portable: true }, { text: 'kurbağa', emoji: '🐸' }, { text: 'telefon', emoji: '📱' },
      { text: 'jeton', emoji: '🪙', portable: true }, { text: 'bahçe', emoji: '🌻' }, { text: 'öğretmen', emoji: '🧑‍🏫' },
      { text: 'öğrenci', emoji: '🧑‍🎓' }, { text: 'kaplumbağa', emoji: '🐢' }, { text: 'televizyon', emoji: '📺' },
      { text: 'Elif', emoji: '👧', name: true }, { text: 'Fatma', emoji: '👩', name: true },
      { text: 'Hakan', emoji: '👦', name: true }, { text: 'Pelin', emoji: '👧', name: true },
      { text: 'Volkan', emoji: '👦', name: true }, { text: 'Jale', emoji: '👧', name: true },
      { text: 'Ahmet', emoji: '👦', name: true }, { text: 'Fatih', emoji: '👦', name: true },
      { text: 'Pınar', emoji: '👧', name: true }, { text: 'Defne', emoji: '👧', name: true },
    ],
    sentences: [
      'Elif ağaç altında kitap okudu.',
      'Hakan vapura bindi.',
      'Pelin pijama giydi.',
      'Fil ile fare arkadaş oldu.',
      'Yağmur yağınca hava serinledi.',
      'Jale plaja gitti.',
      'Babam bana hediye aldı.',
      'Ahmet havuç yedi.',
      'Öğretmenim bize masal okudu.',
      'Defne defterine harf yazdı.',
      'Volkan top oynadı.',
      'Horoz sabah öttü.',
      'Fatih, kitap ver.',
    ],
  },
];

/** MEB sırasına göre tüm harfler (a, n, e, t, i, l, o, k, ...) */
export const LETTER_ORDER: string[] = LETTER_GROUPS.flatMap((g) => g.letters);

/** Harfin hangi grupta olduğunu döndürür */
export function groupOfLetter(letter: string): LetterGroup | undefined {
  return LETTER_GROUPS.find((g) => g.letters.includes(letter));
}

/** MEB sırasıyla verilen harfe kadar (dahil) öğrenilmiş harfler */
export function lettersUpTo(letter: string): string[] {
  const idx = LETTER_ORDER.indexOf(letter);
  return idx < 0 ? [] : LETTER_ORDER.slice(0, idx + 1);
}

/** Bir grup ve öncesindeki tüm grupların harfleri */
export function cumulativeLetters(groupId: number): string[] {
  return LETTER_GROUPS.filter((g) => g.id <= groupId).flatMap((g) => g.letters);
}

/** Metindeki harfleri (Türkçe küçük harfe çevrilmiş, noktalama hariç) döndürür */
export function lettersOf(text: string): string[] {
  return Array.from(text.toLocaleLowerCase('tr-TR')).filter((ch) => /\p{L}/u.test(ch));
}

/** Metin yalnızca izin verilen harflerden mi oluşuyor? */
export function usesOnly(text: string, allowed: Iterable<string>): boolean {
  const set = new Set(allowed);
  return lettersOf(text).every((ch) => set.has(ch));
}

export function isVowel(ch: string): boolean {
  return (VOWELS as readonly string[]).includes(ch);
}
