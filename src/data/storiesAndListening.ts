/**
 * OKUMA, DİNLEME VE ANLAMA ATÖLYESİ — içerik veri seti.
 *
 * MEB TEGM 1. sınıf okuma kitaplarının yaklaşımı örnek alınmıştır: günlük yaşam, okul, aile, doğa,
 * hayvan sevgisi ve yardımlaşma temaları; ilk gruplarda emir/ad cümleleri, ilerleyen gruplarda olay örgüsü.
 *
 * HARF KİLİDİ (`npm run validate` denetler):
 *  - Hikâyelerin başlığı, cümleleri, doğru/yanlış ifadeleri ve şıkları YALNIZCA `group` numarasına
 *    kadar (dahil) öğretilen harflerle yazılır.
 *  - Kelime merdiveni basamakları da aynı kurala uyar.
 *  - Soru kökleri (`ask`) her zaman sesli okunur ve yanında 🔊 düğmesi vardır; bu yüzden serbesttir.
 *  - Dinleme metinleri gizli okunur ve şıkları resimlidir; harf kilidi yoktur, `level` sıralama içindir.
 *  - Cümle sayısı: 1. grup 2–3, 2–3. grup 4–5, 4–5. grup 6–8.
 *
 * YENİ METİN EKLEMEK: ilgili diziye aynı biçimde bir nesne ekleyin ve `npm run validate` çalıştırın.
 * Bu dosya bilinçli olarak bağımlılıksızdır (doğrulayıcı Node ile doğrudan çalıştırır).
 */

export type Place = 'bahce' | 'ciftlik' | 'okul' | 'ev' | 'deniz' | 'kis' | 'park' | 'gece' | 'market' | 'orman';

/** Metne özel illüstrasyon: mekân + sahnede canlanan figürler (emoji) */
export interface SceneSpec {
  place: Place;
  props: string[];
}

export interface Choice {
  /** Ekranda yazan şık (hikâyelerde harf kilitli) */
  text: string;
  emoji?: string;
}

export type StoryQuestion =
  /** 1. Kim / Ne / Nerede? — metinden doğrudan bilgi */
  | { kind: 'bilgi'; ask: string; options: Choice[]; answer: number }
  /** 2. Doğru mu / Yanlış mı? — metni kavrama */
  | { kind: 'dy'; ask: string; statement: string; answer: boolean }
  /** 3. Neden / Ne oldu? — sebep-sonuç, ana fikir */
  | { kind: 'neden'; ask: string; options: Choice[]; answer: number };

export interface Story {
  id: string;
  /** MEB harf grubu (1–5): metin bu gruba kadarki harflerle yazılır */
  group: number;
  title: string;
  theme: 'aile' | 'okul' | 'doga' | 'hayvan' | 'yardim';
  scene: SceneSpec;
  sentences: string[];
  questions: [StoryQuestion, StoryQuestion, StoryQuestion];
}

export interface ListeningQuestion {
  ask: string;
  /** Resimli şıklar: emoji + sesli etiket */
  options: Required<Choice>[];
  answer: number;
}

export interface ListeningText {
  id: string;
  /** Zorluk sırası (1 kolay) */
  level: number;
  title: string;
  scene: SceneSpec;
  sentences: string[];
  questions: [ListeningQuestion, ListeningQuestion, ListeningQuestion];
}

export interface WordPyramid {
  id: string;
  group: number;
  /** Kelime kelime uzayan basamaklar */
  steps: string[];
}

// ------------------------------------------------------------------ A. Aşamalı kısa hikâyeler

export const STORIES: Story[] = [
  // ---------------- 1. grup: a n e t i l (2–3 kısa cümle)
  {
    id: 'g1-lale-nane',
    group: 1,
    title: 'Lale ile Nane',
    theme: 'aile',
    scene: { place: 'bahce', props: ['👵', '👧', '🌷', '🌿'] },
    sentences: ['Nine, lale al.', 'Ela, nane al.', 'Nine ile Ela, el ele.'],
    questions: [
      { kind: 'bilgi', ask: 'Ela ne alacak?', options: [{ text: 'nane', emoji: '🌿' }, { text: 'lale', emoji: '🌷' }, { text: 'alet', emoji: '🔧' }], answer: 0 },
      { kind: 'dy', ask: 'Bu cümle hikâyeye uygun mu? Doğru mu, yanlış mı?', statement: 'Ela, lale al.', answer: false },
      { kind: 'neden', ask: 'Hikâyenin sonunda ne oldu?', options: [{ text: 'Nine ile Ela, el ele.' }, { text: 'Ela, ata atla.' }, { text: 'Nine, tel al.' }], answer: 0 },
    ],
  },
  {
    id: 'g1-ali-at',
    group: 1,
    title: 'Ali ile At',
    theme: 'hayvan',
    scene: { place: 'ciftlik', props: ['👦', '🐴', '🌿'] },
    sentences: ['Ali, at!', 'Ali, ata nane al.', 'Ali, ata atla.'],
    questions: [
      { kind: 'bilgi', ask: 'Ali ata ne alacak?', options: [{ text: 'nane', emoji: '🌿' }, { text: 'et', emoji: '🥩' }, { text: 'lale', emoji: '🌷' }], answer: 0 },
      { kind: 'dy', ask: 'Bu cümle hikâyeye uygun mu? Doğru mu, yanlış mı?', statement: 'Ali, ata et al.', answer: false },
      { kind: 'neden', ask: 'Ali en son ne yapacak?', options: [{ text: 'ata atla', emoji: '🐴' }, { text: 'tente al', emoji: '⛱️' }, { text: 'ninni anlat', emoji: '🎶' }], answer: 0 },
    ],
  },
  {
    id: 'g1-ninni',
    group: 1,
    title: 'Ninni',
    theme: 'aile',
    scene: { place: 'gece', props: ['👵', '👧', '🎶', '🌙'] },
    sentences: ["Nine, Nil'e ninni anlat.", 'Nil, nine ile el ele.'],
    questions: [
      { kind: 'bilgi', ask: "Nine Nil'e ne anlatacak?", options: [{ text: 'ninni', emoji: '🎶' }, { text: 'ilan', emoji: '📋' }, { text: 'alet', emoji: '🔧' }], answer: 0 },
      { kind: 'dy', ask: 'Bu cümle hikâyeye uygun mu? Doğru mu, yanlış mı?', statement: 'Nil, nine ile el ele.', answer: true },
      { kind: 'neden', ask: 'Hikâyede kimler var?', options: [{ text: 'Nine ile Nil', emoji: '👵' }, { text: 'Ali ile at', emoji: '🐴' }, { text: 'Talat ile Ela', emoji: '👨' }], answer: 0 },
    ],
  },

  // ---------------- 2. grup: + o k u r ı m (4–5 cümle)
  {
    id: 'g2-kalem',
    group: 2,
    title: 'Kalem',
    theme: 'okul',
    scene: { place: 'okul', props: ['👧', '👦', '✏️', '📒'] },
    sentences: ['Nur, kalemini al.', 'Mert, kalemini tut.', 'Nur ile Mert okur.', 'Nur kalemini unutur.', 'Mert: Nur, al kalemimi!'],
    questions: [
      { kind: 'bilgi', ask: 'Nur neyini unutur?', options: [{ text: 'kalem', emoji: '✏️' }, { text: 'elma', emoji: '🍎' }, { text: 'tren', emoji: '🚂' }], answer: 0 },
      { kind: 'dy', ask: 'Bu cümle hikâyeye uygun mu? Doğru mu, yanlış mı?', statement: 'Mert kalemini unutur.', answer: false },
      { kind: 'neden', ask: "Mert neden kalemini Nur'a verir?", options: [{ text: 'Nur kalemini unutur.' }, { text: 'Mert kalemini unutur.' }, { text: 'Ali ata atlar.' }], answer: 0 },
    ],
  },
  {
    id: 'g2-nine-kemal',
    group: 2,
    title: 'Nine ile Kemal',
    theme: 'yardim',
    scene: { place: 'market', props: ['👵', '👦', '🍎', '🥧'] },
    sentences: ['Nine, marketten elma alır.', 'Kemal, elmaları tutar.', 'Nine mutlu olur.', 'Kemal ile nine oturur.', 'Elmalı turta tamam!'],
    questions: [
      { kind: 'bilgi', ask: 'Nine marketten ne alır?', options: [{ text: 'elma', emoji: '🍎' }, { text: 'ekmek', emoji: '🍞' }, { text: 'limon', emoji: '🍋' }], answer: 0 },
      { kind: 'dy', ask: 'Bu cümle hikâyeye uygun mu? Doğru mu, yanlış mı?', statement: 'Kemal, elmaları tutar.', answer: true },
      { kind: 'neden', ask: 'Nine neden mutlu olur?', options: [{ text: 'Kemal, elmaları tutar.' }, { text: 'Kemal marketten kalem alır.' }, { text: 'Ali ata atlar.' }], answer: 0 },
    ],
  },
  {
    id: 'g2-tirtil',
    group: 2,
    title: 'Minik Tırtıl',
    theme: 'hayvan',
    scene: { place: 'bahce', props: ['👧', '🐛', '🌿', '🌷'] },
    sentences: ['Mine, minik tırtılı tutar.', 'Tırtıl korkar.', 'Mine: Korkma minik tırtıl!', 'Mine tırtılı korur.', 'Tırtıl mutlu olur.'],
    questions: [
      { kind: 'bilgi', ask: 'Mine neyi tutar?', options: [{ text: 'tırtıl', emoji: '🐛' }, { text: 'elma', emoji: '🍎' }, { text: 'kalem', emoji: '✏️' }], answer: 0 },
      { kind: 'dy', ask: 'Bu cümle hikâyeye uygun mu? Doğru mu, yanlış mı?', statement: 'Tırtıl korkar.', answer: true },
      { kind: 'neden', ask: 'Tırtıl neden mutlu olur?', options: [{ text: 'Mine tırtılı korur.' }, { text: 'Tırtıl elma alır.' }, { text: 'Mine tırtılı unutur.' }], answer: 0 },
    ],
  },

  // ---------------- 3. grup: + ü s ö y d z (4–5 cümle)
  {
    id: 'g3-kuzu',
    group: 3,
    title: 'Kuzu',
    theme: 'hayvan',
    scene: { place: 'ciftlik', props: ['👦', '👴', '🐑', '🐏'] },
    sentences: [
      'Selim dedesinin köyünde.',
      'Köyde minik kuzu annesini arar.',
      'Selim kuzuyu dikkatle tutar.',
      'Selim, kuzuyu annesinin yanına koyar.',
      "Dede, Selim'e sarılır.",
    ],
    questions: [
      { kind: 'bilgi', ask: 'Selim nerede?', options: [{ text: 'köyde', emoji: '🏡' }, { text: 'okulda', emoji: '🏫' }, { text: 'denizde', emoji: '🌊' }], answer: 0 },
      { kind: 'dy', ask: 'Bu cümle hikâyeye uygun mu? Doğru mu, yanlış mı?', statement: 'Kuzu annesini arar.', answer: true },
      { kind: 'neden', ask: "Dede neden Selim'e sarılır?", options: [{ text: 'Selim kuzuya yardım eder.' }, { text: 'Selim süt ister.' }, { text: 'Kuzu uyur.' }], answer: 0 },
    ],
  },
  {
    id: 'g3-kumdan-kale',
    group: 3,
    title: 'Kumdan Kale',
    theme: 'doga',
    scene: { place: 'deniz', props: ['👦', '👧', '🏰', '🌊'] },
    sentences: [
      'Yaz tatilinde Deniz ile Esra deniz kıyısında.',
      'İkisi kumdan kale kurar.',
      'Su kaleyi yıkar.',
      'Esra üzülür.',
      "Deniz: Üzülme, yeni kale kuralım!",
    ],
    questions: [
      { kind: 'bilgi', ask: 'Deniz ile Esra nerede?', options: [{ text: 'deniz kıyısında', emoji: '🏖️' }, { text: 'okulda', emoji: '🏫' }, { text: 'ormanda', emoji: '🌲' }], answer: 0 },
      { kind: 'dy', ask: 'Bu cümle hikâyeye uygun mu? Doğru mu, yanlış mı?', statement: 'Esra üzülmez.', answer: false },
      { kind: 'neden', ask: 'Esra neden üzülür?', options: [{ text: 'Su kaleyi yıkar.' }, { text: 'Deniz kalesini alır.' }, { text: 'Esra yorulur.' }], answer: 0 },
    ],
  },
  {
    id: 'g3-yaramaz-kedi',
    group: 3,
    title: 'Yaramaz Kedi',
    theme: 'hayvan',
    scene: { place: 'ev', props: ['👦', '🐱', '🧶'] },
    sentences: [
      "Duman, Mert'in yaramaz kedisi.",
      'Duman, yün ile oynar.',
      'Yün, minderin altına kayar.',
      'Mert, Duman ile yünü arar.',
      'Sonra ikisi de minderde uyur.',
    ],
    questions: [
      { kind: 'bilgi', ask: 'Duman ne ile oynar?', options: [{ text: 'yün', emoji: '🧶' }, { text: 'kalem', emoji: '✏️' }, { text: 'kutu', emoji: '📦' }], answer: 0 },
      { kind: 'dy', ask: 'Bu cümle hikâyeye uygun mu? Doğru mu, yanlış mı?', statement: "Duman, Mert'in kedisi.", answer: true },
      { kind: 'neden', ask: 'Mert ile Duman en sonunda ne yapar?', options: [{ text: 'Minderde uyurlar.', emoji: '😴' }, { text: 'Denizde yüzerler.', emoji: '🌊' }, { text: 'Kale kurarlar.', emoji: '🏰' }], answer: 0 },
    ],
  },

  // ---------------- 4. grup: + ç b g c ş (6–8 cümle)
  {
    id: 'g4-ilk-gun',
    group: 4,
    title: 'Okulun İlk Günü',
    theme: 'okul',
    scene: { place: 'okul', props: ['👦', '👧', '🎒', '✏️'] },
    sentences: [
      'Bugün okulun ilk günü.',
      'Can, sırt çantasını alır.',
      'Çantaya kalem ile silgi koyar.',
      "Annesi Can'ı okula götürür.",
      'Can biraz çekingen.',
      'Okulda Ece ile tanışır.',
      "Ece, Can'a gülümser.",
      'Artık ikisi iyi birer arkadaş.',
    ],
    questions: [
      { kind: 'bilgi', ask: 'Can okulda kiminle tanışır?', options: [{ text: 'Ece', emoji: '👧' }, { text: 'Ali', emoji: '👦' }, { text: 'Selim', emoji: '🧒' }], answer: 0 },
      { kind: 'dy', ask: 'Bu cümle hikâyeye uygun mu? Doğru mu, yanlış mı?', statement: "Annesi Can'ı okula götürür.", answer: true },
      { kind: 'neden', ask: 'Can neden artık mutlu?', options: [{ text: 'Okulda yeni arkadaş bulur.' }, { text: 'Çantasını unutur.' }, { text: 'Okul tatil olur.' }], answer: 0 },
    ],
  },
  {
    id: 'g4-usuyen-kus',
    group: 4,
    title: 'Üşüyen Kuş',
    theme: 'doga',
    scene: { place: 'kis', props: ['👧', '🐦', '🌾'] },
    sentences: [
      'Kış geldi.',
      'Bütün sokaklar bembeyaz.',
      'Ece, camdan dışarı bakar.',
      'Bir kuş, dalda titrer.',
      'Ece, kuş için biraz yem alır.',
      'Yemi balkona koyar.',
      'Kuş gelir, yemi yer.',
      'Ece, kuşu izlerken çok mutlu olur.',
    ],
    questions: [
      { kind: 'bilgi', ask: 'Ece camdan ne görür?', options: [{ text: 'bir kuş', emoji: '🐦' }, { text: 'bir kedi', emoji: '🐱' }, { text: 'bir at', emoji: '🐴' }], answer: 0 },
      { kind: 'dy', ask: 'Bu cümle hikâyeye uygun mu? Doğru mu, yanlış mı?', statement: 'Kuş, yemi yemez.', answer: false },
      { kind: 'neden', ask: 'Ece neden balkona yem koyar?', options: [{ text: 'Kuş aç, üşür.' }, { text: 'Ece oyun oynar.' }, { text: 'Kedi yemi ister.' }], answer: 0 },
    ],
  },
  {
    id: 'g4-bisiklet',
    group: 4,
    title: 'Bisiklet',
    theme: 'aile',
    scene: { place: 'park', props: ['👦', '👨', '🚲', '🌳'] },
    sentences: [
      "Burak'a yeni bir bisiklet alındı.",
      'Burak, bisikletine binmek ister.',
      'Ama biraz korkar.',
      'Babası arkasından tutar.',
      'Burak, sakin sakin ilerler.',
      'Bir an düşecek gibi olur.',
      'Ama yılmaz, tekrar dener.',
      'Sonunda tek başına bisiklet sürer.',
    ],
    questions: [
      { kind: 'bilgi', ask: "Burak'ı kim tutar?", options: [{ text: 'babası', emoji: '👨' }, { text: 'annesi', emoji: '👩' }, { text: 'dedesi', emoji: '👴' }], answer: 0 },
      { kind: 'dy', ask: 'Bu cümle hikâyeye uygun mu? Doğru mu, yanlış mı?', statement: 'Burak bisikletten korkmaz.', answer: false },
      { kind: 'neden', ask: 'Burak bisiklet sürmeyi nasıl öğrendi?', options: [{ text: 'Yılmadı, tekrar denedi.' }, { text: 'Bisikleti sattı.' }, { text: 'Uyudu.' }], answer: 0 },
    ],
  },

  // ---------------- 5. grup: + p h v ğ f j (6–8 cümle, tam hikâye)
  {
    id: 'g5-paylasmak',
    group: 5,
    title: 'Paylaşınca Güzel',
    theme: 'yardim',
    scene: { place: 'okul', props: ['👧', '👦', '🍎', '🥪'] },
    sentences: [
      'Teneffüs zili çaldı.',
      'Pelin, beslenme çantasını açtı.',
      'İçinde iki elma ve bir peynirli sandviç vardı.',
      'Yanındaki Hakan çok üzgündü.',
      'Hakan beslenmesini evde unutmuştu.',
      "Pelin, elmasından birini Hakan'a verdi.",
      'Sonra sandviçini ikiye böldü.',
      'Paylaşınca iki arkadaş da mutlu oldu.',
    ],
    questions: [
      { kind: 'bilgi', ask: 'Hakan neyini evde unutmuştu?', options: [{ text: 'beslenmesini', emoji: '🍱' }, { text: 'kalemini', emoji: '✏️' }, { text: 'şapkasını', emoji: '🧢' }], answer: 0 },
      { kind: 'dy', ask: 'Bu cümle hikâyeye uygun mu? Doğru mu, yanlış mı?', statement: 'Pelin, elmasını kimseye vermedi.', answer: false },
      { kind: 'neden', ask: 'Hakan neden üzgündü?', options: [{ text: 'Beslenmesini evde unutmuştu.' }, { text: 'Zil hiç çalmadı.' }, { text: 'Elmayı sevmiyordu.' }], answer: 0 },
    ],
  },
  {
    id: 'g5-fidan',
    group: 5,
    title: 'Küçük Fidan',
    theme: 'doga',
    scene: { place: 'bahce', props: ['👧', '👨', '🌱', '🍎'] },
    sentences: [
      'Bahar gelince Elif ile babası bahçeye çıktı.',
      'Yanlarında küçük bir elma fidanı vardı.',
      'Babası toprağı kazdı.',
      'Elif, fidanı dikkatle çukura yerleştirdi.',
      'Sonra fidanı bol bol suladı.',
      'Her gün fidanına su verdi.',
      'Yıllar sonra fidan koca bir ağaç oldu.',
      "Ağaç, Elif'e kıpkırmızı elmalar verdi.",
    ],
    questions: [
      { kind: 'bilgi', ask: 'Elif ile babası bahçeye ne dikti?', options: [{ text: 'elma fidanı', emoji: '🌱' }, { text: 'lale', emoji: '🌷' }, { text: 'domates', emoji: '🍅' }], answer: 0 },
      { kind: 'dy', ask: 'Bu cümle hikâyeye uygun mu? Doğru mu, yanlış mı?', statement: 'Elif, fidanı hiç sulamadı.', answer: false },
      { kind: 'neden', ask: 'Fidan neden büyüdü?', options: [{ text: 'Elif onu her gün suladı.' }, { text: 'Kış hiç bitmedi.' }, { text: 'Babası onu kesti.' }], answer: 0 },
    ],
  },
  {
    id: 'g5-pamuk',
    group: 5,
    title: 'Pamuk Nerede?',
    theme: 'hayvan',
    scene: { place: 'park', props: ['👦', '👧', '🐶', '🐱'] },
    sentences: [
      "Harun'un beyaz köpeği Pamuk bir sabah kayboldu.",
      'Harun çok endişelendi.',
      'Ablası Fatma ile mahalleyi dolaştılar.',
      "Fırıncı Hüseyin Amca: Parka doğru koştu, dedi.",
      'Hemen parka koştular.',
      'Pamuk, bir ağacın altında yavru kedilerle oynuyordu.',
      "Harun, Pamuk'a sarıldı.",
      'Sonra kedilere de süt götürdüler.',
    ],
    questions: [
      { kind: 'bilgi', ask: 'Pamuk nerede bulundu?', options: [{ text: 'parkta', emoji: '🌳' }, { text: 'okulda', emoji: '🏫' }, { text: 'fırında', emoji: '🥖' }], answer: 0 },
      { kind: 'dy', ask: 'Bu cümle hikâyeye uygun mu? Doğru mu, yanlış mı?', statement: 'Pamuk yavru kedilerle oynuyordu.', answer: true },
      { kind: 'neden', ask: 'Harun neden endişelendi?', options: [{ text: 'Köpeği Pamuk kaybolmuştu.' }, { text: 'Okula geç kalmıştı.' }, { text: 'Kedi onu korkutmuştu.' }], answer: 0 },
    ],
  },
];

// ------------------------------------------------------------------ B. Dinlediğini anlama

export const LISTENING: ListeningText[] = [
  {
    id: 'd-ali-canta',
    level: 1,
    title: 'Ali’nin Çantası',
    scene: { place: 'okul', props: ['👦', '🎒', '🍎', '🐶'] },
    sentences: [
      'Sabah oldu.',
      'Ali okula gitmek için hazırlandı.',
      'Çantasına iki kalem, bir silgi ve kırmızı bir defter koydu.',
      'Annesi de çantasına bir elma koydu.',
      'Ali kapıdan çıkarken köpeği Karabaş havladı.',
      "Ali, Karabaş'a el salladı ve neşeyle okula koştu.",
    ],
    questions: [
      { ask: 'Ali çantasına ne renk bir defter koydu?', options: [{ text: 'kırmızı', emoji: '🟥' }, { text: 'mavi', emoji: '🟦' }, { text: 'yeşil', emoji: '🟩' }], answer: 0 },
      { ask: 'Annesi çantaya ne koydu?', options: [{ text: 'elma', emoji: '🍎' }, { text: 'muz', emoji: '🍌' }, { text: 'ekmek', emoji: '🍞' }], answer: 0 },
      { ask: 'Ali kapıdan çıkarken hangi hayvan havladı?', options: [{ text: 'köpek', emoji: '🐶' }, { text: 'kedi', emoji: '🐱' }, { text: 'kuş', emoji: '🐦' }], answer: 0 },
    ],
  },
  {
    id: 'd-ciftlik',
    level: 2,
    title: 'Çiftlikte Bir Gün',
    scene: { place: 'ciftlik', props: ['👧', '🐓', '🐄', '🐑'] },
    sentences: [
      'Elif, tatilde dedesinin çiftliğine gitti.',
      'Sabah erkenden horozun sesiyle uyandı.',
      'Dedesiyle birlikte ineklere ot verdi.',
      'Tavuklardan sıcacık yumurtalar topladı.',
      'Öğleden sonra küçük bir kuzuyu biberonla besledi.',
      'Akşam olunca yorgun ama çok mutluydu.',
    ],
    questions: [
      { ask: 'Elif sabah hangi hayvanın sesiyle uyandı?', options: [{ text: 'horoz', emoji: '🐓' }, { text: 'kedi', emoji: '🐱' }, { text: 'köpek', emoji: '🐶' }], answer: 0 },
      { ask: 'Elif tavuklardan ne topladı?', options: [{ text: 'yumurta', emoji: '🥚' }, { text: 'elma', emoji: '🍎' }, { text: 'çiçek', emoji: '🌼' }], answer: 0 },
      { ask: 'Elif kuzuyu neyle besledi?', options: [{ text: 'biberon', emoji: '🍼' }, { text: 'kaşık', emoji: '🥄' }, { text: 'tabak', emoji: '🍽️' }], answer: 0 },
    ],
  },
  {
    id: 'd-yagmur',
    level: 3,
    title: 'Yağmurlu Gün',
    scene: { place: 'park', props: ['👦', '👧', '☔', '🐸'] },
    sentences: [
      'Bugün hava çok bulutluydu.',
      'Birden yağmur başladı.',
      'Can ile Zeynep şemsiyelerini açtılar.',
      "Zeynep'in şemsiyesi sarıydı, Can'ınki ise maviydi.",
      'Yolda küçük bir kurbağa gördüler.',
      'Kurbağa su birikintisinde zıplıyordu.',
      'Yağmur dinince gökyüzünde kocaman bir gökkuşağı çıktı.',
    ],
    questions: [
      { ask: "Zeynep'in şemsiyesi ne renkti?", options: [{ text: 'sarı', emoji: '🟨' }, { text: 'mavi', emoji: '🟦' }, { text: 'kırmızı', emoji: '🟥' }], answer: 0 },
      { ask: 'Yolda hangi hayvanı gördüler?', options: [{ text: 'kurbağa', emoji: '🐸' }, { text: 'salyangoz', emoji: '🐌' }, { text: 'kuş', emoji: '🐦' }], answer: 0 },
      { ask: 'Yağmur dinince gökyüzünde ne çıktı?', options: [{ text: 'gökkuşağı', emoji: '🌈' }, { text: 'yıldız', emoji: '⭐' }, { text: 'ay', emoji: '🌙' }], answer: 0 },
    ],
  },
  {
    id: 'd-komsu',
    level: 3,
    title: 'Yardımsever Komşu',
    scene: { place: 'ev', props: ['👵', '👦', '🛍️', '🍪'] },
    sentences: [
      'Ayşe Teyze’nin market poşetleri çok ağırdı.',
      'Merdivenleri çıkarken zorlanıyordu.',
      'Bunu gören Emre hemen koştu.',
      'Teyzeciğim, size yardım edeyim, dedi.',
      'Poşetleri birlikte taşıdılar.',
      "Ayşe Teyze, Emre'ye teşekkür etti ve ona ev yapımı kurabiye verdi.",
    ],
    questions: [
      { ask: 'Ayşe Teyze neyi taşımakta zorlanıyordu?', options: [{ text: 'poşetler', emoji: '🛍️' }, { text: 'sandalye', emoji: '🪑' }, { text: 'kutu', emoji: '📦' }], answer: 0 },
      { ask: 'Ayşe Teyze’ye kim yardım etti?', options: [{ text: 'Emre', emoji: '👦' }, { text: 'Zeynep', emoji: '👧' }, { text: 'dede', emoji: '👴' }], answer: 0 },
      { ask: 'Ayşe Teyze Emre’ye ne verdi?', options: [{ text: 'kurabiye', emoji: '🍪' }, { text: 'çikolata', emoji: '🍫' }, { text: 'balon', emoji: '🎈' }], answer: 0 },
    ],
  },
  {
    id: 'd-gece',
    level: 4,
    title: 'Kayan Yıldız',
    scene: { place: 'gece', props: ['👦', '👩', '🌕', '🌠'] },
    sentences: [
      'Akşam yemeğinden sonra Mert ile annesi balkona çıktılar.',
      'Gökyüzünde yuvarlak, parlak bir ay vardı.',
      'Mert yıldızları saymaya başladı.',
      'Bir, iki, üç…',
      'Birden bir yıldız kaydı!',
      'Annesi, hadi bir dilek tut, dedi.',
      'Mert gözlerini kapattı ve dilek tuttu.',
    ],
    questions: [
      { ask: 'Mert ile annesi nereye çıktılar?', options: [{ text: 'balkona', emoji: '🏠' }, { text: 'parka', emoji: '🌳' }, { text: 'okula', emoji: '🏫' }], answer: 0 },
      { ask: 'Gökyüzünde nasıl bir ay vardı?', options: [{ text: 'yuvarlak', emoji: '🌕' }, { text: 'hilal', emoji: '🌙' }, { text: 'bulut', emoji: '☁️' }], answer: 0 },
      { ask: 'Yıldız kayınca Mert ne yaptı?', options: [{ text: 'dilek tuttu', emoji: '🙏' }, { text: 'koştu', emoji: '🏃' }, { text: 'şarkı söyledi', emoji: '🎵' }], answer: 0 },
    ],
  },
  {
    id: 'd-eldiven',
    level: 5,
    title: 'Kayıp Eldiven',
    scene: { place: 'kis', props: ['👧', '☃️', '🧤', '🥕'] },
    sentences: [
      'Kış günü Selin kar topu oynamak için dışarı çıktı.',
      'Kırmızı eldivenlerini ve yeşil atkısını taktı.',
      'Arkadaşlarıyla kocaman bir kardan adam yaptılar.',
      'Kardan adama havuçtan bir burun taktılar.',
      'Eve dönünce Selin bir eldiveninin kaybolduğunu fark etti.',
      'Pencereden kardan adama baktı.',
      'Eldiven, kardan adamın elindeydi!',
    ],
    questions: [
      { ask: "Selin'in eldivenleri ne renkti?", options: [{ text: 'kırmızı', emoji: '🟥' }, { text: 'yeşil', emoji: '🟩' }, { text: 'mavi', emoji: '🟦' }], answer: 0 },
      { ask: 'Kardan adamın burnu neden yapıldı?', options: [{ text: 'havuç', emoji: '🥕' }, { text: 'elma', emoji: '🍎' }, { text: 'muz', emoji: '🍌' }], answer: 0 },
      { ask: 'Kayıp eldiven neredeydi?', options: [{ text: 'kardan adamın elinde', emoji: '☃️' }, { text: 'çantada', emoji: '🎒' }, { text: 'yatağın altında', emoji: '🛏️' }], answer: 0 },
    ],
  },
];

// ------------------------------------------------------------------ C. Kelime merdiveni (piramit okuma)

export const PYRAMIDS: WordPyramid[] = [
  { id: 'p1-lale', group: 1, steps: ['Al.', 'Lale al.', 'Ela, lale al.', 'Ela, elli lale al.'] },
  { id: 'p1-ninni', group: 1, steps: ['Anlat.', 'Ninni anlat.', 'Nine, ninni anlat.', "Nine, Nil'e ninni anlat."] },
  { id: 'p2-kalem', group: 2, steps: ['Tutar.', 'Kalem tutar.', 'Mert kalem tutar.', 'Mert, mor kalem tutar.'] },
  { id: 'p2-ilan', group: 2, steps: ['Okur.', 'Nur okur.', 'Nur ilan okur.', 'Nur, minik ilanı okur.'] },
  { id: 'p3-kedi', group: 3, steps: ['Uyur.', 'Kedi uyur.', 'Yaramaz kedi uyur.', 'Yaramaz kedi minderde uyur.'] },
  { id: 'p3-kale', group: 3, steps: ['Kurar.', 'Kale kurar.', 'Deniz kale kurar.', 'Deniz, kumdan kale kurar.'] },
  { id: 'p4-at', group: 4, steps: ['At.', 'Bak, at.', 'Ali, ata bak.', 'Ali, o beyaz ata bak.'] },
  { id: 'p4-okul', group: 4, steps: ['Gel.', 'Okula gel.', 'Can, okula gel.', 'Can, bugün okula gel.'] },
  { id: 'p5-kus', group: 5, steps: ['Uçar.', 'Kuş uçar.', 'Küçük kuş uçar.', 'Küçük kuş, ağaca doğru uçar.'] },
  { id: 'p5-fidan', group: 5, steps: ['Sever.', 'Fidanı sever.', 'Elif fidanı sever.', 'Elif, küçük fidanı çok sever.'] },
];

/** Hikâye metni tek parça (karaoke ve sesli okuma için) */
export const storyText = (s: Story) => s.sentences.join(' ');

/** Cümle sayısı kuralı (doğrulayıcı kullanır) */
export function sentenceRange(group: number): [number, number] {
  return group <= 1 ? [2, 3] : group <= 3 ? [4, 5] : [6, 8];
}
