# OkuYaz — İlk Okuma, Yazma ve Dikte

1. sınıf (6-7 yaş) için **MEB Türkiye Yüzyılı Maarif Modeli** harf sırasına uyumlu, oyunlaştırılmış ilk okuma-yazma uygulaması.
Web / PWA olarak çalışır, Capacitor ile Android'e paketlenebilir.

## Hızlı başlangıç

```bash
npm install
npm run dev        # http://localhost:5173  (aynı ağdaki tablet için --host açık)
npm run build      # önce veri setini doğrular, sonra tip denetimi + üretim derlemesi
npm run preview
npm run validate   # yalnızca MEB veri seti doğrulaması
```

> Mikrofon ve kamera yalnızca **güvenli bağlamda** (https veya `localhost`) çalışır. Tablette yerel ağ IP'si üzerinden
> (`http://192.168.x.x`) test ederken bu özellikler kapalı olur; uygulama bunu algılayıp yedek ekranları gösterir.

## Klasör yapısı

```
OkuYaz/
├─ index.html
├─ vite.config.ts              # React + Tailwind 4 + PWA (manifest, service worker)
├─ capacitor.config.ts         # Android paketleme (webDir: dist)
├─ public/
│  ├─ favicon.svg
│  └─ icons/                   # PWA ikonları (npm run icons ile yeniden üretilir)
├─ scripts/
│  ├─ validate-curriculum.ts   # Veri seti harf doğrulayıcı (build öncesi çalışır)
│  └─ generate-icons.mjs       # Bağımlılıksız PNG ikon üretici
├─ server/
│  └─ analyze-handwriting.example.mjs   # Önerilen üretim yapısı: API anahtarı sunucuda
└─ src/
   ├─ main.tsx, App.tsx, index.css
   ├─ data/
   │  ├─ mebCurriculum.ts      # 5 MEB grubu, 271 kelime, 66 cümle (doğrulanmış)
   │  ├─ letterStrokes.ts      # 29 dik temel harfin yazılış yönü (vuruş) verisi
   │  ├─ storiesAndListening.ts # Hikâyeler, dinleme metinleri, kelime merdivenleri (harf kilitli)
   │  ├─ dailyTasks.ts         # Günlük 3 görev havuzu ve tarih tohumlu seçim
   │  ├─ heroes.ts             # 8 kahraman ve güçleri
   │  ├─ badges.ts             # 180 rozet, 7 kategori
   │  ├─ chessLessons.ts       # Satranç Okulu: 10 ders, 47 alıştırma
   │  └─ simitLevels.ts        # Simit Arabası'nın 30 sokağı (en az hamle sayısıyla)
   ├─ lib/
   │  ├─ turkish.ts            # Heceleme, normalizasyon, Levenshtein, okuma değerlendirme
   │  ├─ speech.ts             # TTS + konuşma tanıma (Web Speech API / Capacitor yerel eklenti)
   │  ├─ wordEngine.ts         # Akıllı kelime-cümle üretici (yalnızca öğrenilen harfler)
   │  ├─ handwriting.ts        # Kör okuma (transkripsiyon) + cihazda deterministik dikte değerlendirmesi
   │  ├─ traceEval.ts          # Harf yazma değerlendirmesi (karalama, isabet, bütünlük, yön)
   │  ├─ audioStore.ts         # Ses kayıtları (IndexedDB) + paket dışa/içe aktarma
   │  ├─ geminiTts.ts          # İsteğe bağlı: Gemini TTS ile harf sesi üretme (deneysel)
   │  ├─ chess.ts              # Basit satranç kuralları (hamle, şah, mat; rok ve geçerken alma yok)
   │  ├─ simitPuzzle.ts, kilimPuzzle.ts # Simit Arabası çözücüsü, Kilim Atölyesi seviye üretici
   │  ├─ ciniPuzzle.ts, sudokuPuzzle.ts # Gizli Çini resimleri ve çözücüsü, Lale Sudoku seviye üretici
   │  ├─ riverPuzzle.ts, hanoiPuzzle.ts # Karşıya Geçirme kuralları ve BFS çözücü, Halka Kulesi seviyeleri ve çözücü
   │  ├─ chessPlay.ts          # Bilgisayarla Oyna: tam kurallı satranç motoru (rok, geçerken alma, pat, beraberlik)
   │  ├─ celebrate.ts, colors.ts
   ├─ context/AppContext.tsx   # Ayarlar, yıldız, rozet, günlük seri (localStorage)
   ├─ hooks/                   # Hash yönlendirme, PWA yükleme, sesli yönerge
   ├─ components/              # TopBar, SpeakButton, SyllableText, NotebookLines, CameraCapture, ParentGate…
   └─ modules/
      ├─ Home.tsx              # A: Ana menü
      ├─ LetterPicker.tsx      # A: "Öğrendiğim Harfler" (kilitli/açılabilir)
      ├─ Workshop.tsx          # B: Atölye (sekme kabı)
      ├─ SyllableTable.tsx     # B: Sesi hisset + açık/kapalı hece tablosu
      ├─ LetterTracing.tsx     # B: 4 çizgili defterde parmakla harf yazma
      ├─ WordSentence.tsx      # C: Kelime ve cümle
      ├─ ReadAloud.tsx         # D: Sesli okuma + telaffuz geri bildirimi
      ├─ Dictation.tsx         # E: Kamera destekli dikte
      ├─ Games.tsx             # Okuma Yazma Oyunları (#/oyunlar) ve Zeka Oyunları (#/zeka) menüleri
      ├─ StarWorkshop.tsx      # Yıldız Atölyesi (görünüm mağazası)
      ├─ games/                # GameStageWrapper (harita/can/combo/güç), okuma oyunları, bulmacalar, WordGames.tsx (kelime oyunları)
      ├─ ReadingCenter.tsx     # Oku, Dinle, Anla atölyesi (#/hikaye)
      ├─ reading/              # StoryReader, ListeningStation, FluencyLab, QuizPanel
      ├─ WeakWordBank.tsx      # Hata Kumbarası (#/kumbara)
      ├─ PrintWorksheet.tsx    # A4 çalışma kağıdı (#/yazdir)
      ├─ VoiceStudio.tsx       # Ses Stüdyosu: öğretmen/veli harf sesi kaydı
      ├─ ChessSchool.tsx       # Satranç Okulu (#/satranc)
      ├─ ChessPlay.tsx         # Satranç Okulu › Bilgisayarla Oyna
      ├─ Badges.tsx, Settings.tsx
```

## Paketler

| Paket | Amaç |
|---|---|
| react, react-dom | Arayüz |
| lucide-react | İkonlar |
| canvas-confetti | Doğru cevap kutlaması |
| @fontsource/andika | İlk okuma için tasarlanmış yazı tipi (tek katlı a/g; dik temel harfe yakın), çevrimdışı |
| @capacitor/core | Android'de yerel eklenti köprüsü |
| vite, @vitejs/plugin-react, typescript | Derleme |
| tailwindcss, @tailwindcss/vite | Stil |
| vite-plugin-pwa | Manifest + service worker (çevrimdışı çalışma) |
| @capacitor/cli, @capacitor/android | Android paketleme |

## Pedagojik kurallar nasıl uygulanıyor?

- **Harf sırası:** `LETTER_GROUPS` MEB sırasındadır. Çocuk okulda geldiği harfe dokunur; o harf ve öncekiler "öğrenilmiş" sayılır.
  Bir sonraki harf ("Yeni!") serbestçe açılır; daha ileri atlamak için büyük onayı (basit çarpma sorusu) istenir.
- **Harf filtresi:** Her modül içeriği `usesOnly(text, learned)` filtresinden geçirir; şablonla üretilen cümleler de son adımda
  yeniden filtrelenir. Test: 29 harf aşamasının tamamında üretilen 11.588 çıktıda **0 kaçak harf**.
- **Veri seti doğrulaması:** `npm run validate` her kelime/cümlenin yalnızca kendi grubuna kadar olan harfleri kullandığını ve
  grubun en az bir yeni harfini içerdiğini denetler (ör. "ceviz" 4. grupta değil, `v` nedeniyle 5. gruptadır).
- **Harf sesleri (Maarif Modeli):** Harfin adı ("ne", "te") değil sesi verilir. Telefon/bilgisayar TTS motorları ünsüzün
  sesini tek başına üretemez (harf adını okur), bu yüzden:
  1. **Ses Stüdyosu**'nda (Ayarlar › Ses Stüdyosu) öğretmen/veli her harfin sesini sınıfta söylendiği gibi kaydeder
     ("nnn", kısa "t"). Kayıt; harf seçici, hece tablosu ve "Sesi Hisset" dahil her yerde otomatik kullanılır.
     Heceler, kelimeler ve cümleler de kaydedilebilir. Kayıtlar JSON ses paketi olarak dışa aktarılıp tüm sınıfla paylaşılabilir.
  2. Kayıt yoksa ünsüz **asla tek başına TTS'e verilmez**; sesi hecelerle hissettirilir (`an … na`).
  3. İsteğe bağlı: Gemini anahtarı varsa stüdyoda ✨ ile ses modeline "harf adını değil sesini söyle" yönergesiyle
     üretim denenebilir (deneysel; dinleyip beğenilmezse kendi sesinizle kaydedin).
- **Net seslendirme:** En kaliteli Türkçe ses otomatik seçilir (Natural/Google > yerel masaüstü sesleri); Ayarlar'dan değiştirilebilir.
  Heceler yavaş ve iki kez okunur ("na … na"; kapatılabilir).
- **Kılavuz çizgiler:** 4 çizgi / 3 aralık; 2. ve 3. çizgi (orta aralık) kesikli ve hafif renkli.

## Okuma değerlendirmesi (çocuk sesi toleransı)

`evaluateReading()` (`src/lib/turkish.ts`):
1. Tanıyıcının 5 alternatifinin hepsi denenir.
2. Normalizasyon: Türkçe küçük harf, noktalama silme, rakamları yazıya çevirme ("10" → "on").
3. Fonetik katlama: ğ düşer, ı/i, ö/o, ü/u, ş/s, ç/c eşlenir, çift harf teke iner.
4. Levenshtein benzerliği; eşik tek heceli kelimede 0.5, kelimede 0.67, cümlede 0.7.
5. Cümlelerde kelime kelime eşleştirme; okunan kelimeler yeşil, eksikler pembe gösterilir.
Yanlışta kelime hece hece okunur ve tekrar denenir; 3 denemeden sonra "büyüğüm onayladı" seçeneği çıkar.

## Harf yazma değerlendirmesi

`evaluateTrace()` (`src/lib/traceEval.ts`) dört koşulun hepsini arar:
1. **Karalama yok:** çizilen toplam uzunluk ≤ kılavuz uzunluğunun 2,2 katı
2. **İsabet:** çizginin en az %80'i kılavuza yakın
3. **Bütünlük:** her vuruş ayrı ayrı en az %80 kapsanmış (noktalar en yakın vuruşa atanır; "a"nın yuvarlağı çubuğu "kapsamış" sayılmaz)
4. **Yön:** her vuruş kılavuz yönünde (örnek noktaların ilk ziyaret sırası); kapalı şekillerde farklı noktadan başlamak serbest

Ters yön ya da eksik parçada ilgili başlangıç noktası turuncu yanar ve doğru yazılış animasyonu kendiliğinden oynar.

## Dikte / el yazısı analizi

**Tutarlılık ilkesi:** Yapay zekâya hedef metin **verilmez** ("kör okuma"). Hedefi bilen model çocuğun yazısını hedefe doğru
"düzeltir" ve yanlış harfler doğru görünür. Model yalnızca gördüğünü harf harf aktarır (emin olmadığı harfi `[ ]` içinde, ters
harfleri ayrı listede). Karşılaştırma, yıldız ve sesli geri bildirim **cihazda deterministik** hesaplanır (`gradeDictation`):
eksik/fazla/değişen/ters/belirsiz harf, eksik kelime, boşluk, cümle başı büyük harf ve nokta. Ekrandaki hizalı harf tablosu,
yıldızlar ve mesaj bu yüzden hep birbiriyle uyumludur. Büyük, okunan metni "Yanlış mı okundu?" ile düzeltebilir; sonuç anında
yeniden hesaplanır.

Sağlayıcılar (Ayarlar › büyük kapısı):
- **Otomatik** (varsayılan): önce uygulama kendisi okur. Gemini anahtarı veya sunucu adresi girilmişse yapay zekâ ile,
  girilmemişse ya da internet yoksa **cihaz üstü OCR** ile (Tesseract.js + Türkçe LSTM modeli, `src/lib/ocr.ts`).
  - Ön işleme: gölgeye dayanıklı yerel eşikleme, renkli kılavuz çizgilerinin (doygun renk) ve sayfa boyu yatay çizgilerin
    silinmesi, yazı bölgesinin kırpılması.
  - Kör okuma burada da geçerli: hedef verilmez, **sözlük kapalıdır** (yanlış kelime gerçek kelimeye çevrilmez), yalnızca
    öğrenilen harfler beyaz listededir; güveni düşük harfler "belirsiz" işaretlenir.
  - Cihaz OCR'ı hata bulursa ya da güveni %70'in altındaysa çocuğa "yanlış" denmez: okunan metin önceden doldurulmuş olarak
    **büyüğün onayına** sunulur. Büyük düzeltince sonuç ve yıldız farkı anında güncellenir.
  - Motor dosyaları `npm run dev/build` sırasında `public/ocr`'a kopyalanır (`scripts/copy-ocr-assets.mjs`); CDN kullanılmaz,
    PWA'da ilk kullanımda indirilip önbelleğe alınır (~6 MB), Android'de APK içindedir.
  - Sınır: klasik OCR, 6 yaş el yazısında yapay zekâ kadar isabetli değildir. Dik temel harf, koyu kurşun kalem ve iyi ışıkta
    en iyi sonucu verir.
- **Yalnızca büyüğümle kontrol** (API gerekmez): veli/öğretmen defterde yazanı aynen yazar (hedef önceden doldurulmaz), uygulama karşılaştırır.
- **Gemini API (cihazdan):** anahtar yalnızca o cihazın localStorage'ında tutulur. Tek cihaz / ev kullanımı içindir.
- **Kendi sunucum (önerilen):** `server/analyze-handwriting.example.mjs`. Anahtar sunucuda kalır.
- **Simülasyon:** fotoğrafı okumaz, yalnızca arayüz testi içindir (açıkça etiketlenir).

Fotoğraf EXIF yönüne göre düzeltilir, gerekirse "Döndür" ile çevrilir, en fazla 1600 px'e küçültülür.

## Oyunlar ve tekrar sistemi

Oyunlar ana sayfada iki ayrı bölümdedir:
- 🎮 **Okuma Yazma Oyunları** (`#/oyunlar`): harf, hece ve kelime oyunları. Öğrenilen harflerle çalışır, harf seçilmeden açılmaz.
- 🧩 **Zeka Oyunları** (`#/zeka`): kelimesiz bulmacalar, hafıza ve mantık oyunları (Karşıya Geçirme, Halka Kulesi, Işık Hafızası,
  Lokumcu Dükkânı, Simit Arabası, Kilim Atölyesi, Gizli Çini, Lale Sudoku, Çeşme Yolu, Saklambaç). Harf seçimi gerekmez.


Ortak kurallar (`src/modules/games/shared.tsx`):
- **Müfredat kilidi:** oyunlardaki tüm kelime, hece ve çeldiriciler yalnızca seçili harf gruplarından gelir.
  Çeldirici heceler öğrenilen harflerle üretilir ve ayrıca `usesOnly` ile süzülür.
- **Ses:** her soruda hedef kelime cihaz sesiyle okunur ve büyük bir "Tekrar Dinle" düğmesi vardır. Oyun birimi hece
  olduğu için ünsüz tek başına seslendirilmez.
- **Efektler:** doğru, yanlış, patlama, turbo, roket ve iniş sesleri ile fanfar Web Audio API ile sentezlenir
  (`src/lib/sfx.ts`); ses dosyası yoktur. Yanlış cevap sesi bilinçli olarak yumuşaktır.
- **Ödül:** 4 yeni oyunda yıldız bölüm sonunda verilir (aşağıya bakın). Dinle ve Bul ile Heceleri Birleştir soru başına
  ödül verir. Her kelime zorlanılan kelimeler listesine, her hece zayıf heceler listesine işlenir.

| Oyun | Nasıl oynanır |
|---|---|
| 🏎️ **Hece Arabası** | Kelime okunur, eksik heceli hâli gösterilir ("ta _"). 3 şeritte heceler yaklaşır; araba doğru şeride geçirilir (şeride dokun, ←/→ düğmeleri, klavye okları ya da kaydırma). Doğru hece turbo yaptırır; yanlış hecede araba yavaşlar, doğru hece okunur ve sıra yeniden gelir. |
| 🎈 **Uçan Balonlar** | Hece balonları gökyüzüne süzülür; kelimenin heceleri sırayla patlatılır. Sıradaki hece her zaman gökyüzünde bulunur. |
| 🚀 **Uzay Roketi** | Karışık hecelere doğru sırayla dokunulur; meteor taşları dolar, astronot taştan taşa atlar, kelime tamamlanınca roket fırlar. |
| 🛸 **Kırlangıç Drone Teslimatı** | İki kip sırayla gelir: *Oku* kipinde pakette kelime yazar, pistlerde resimler vardır. *Dinle* kipinde paket sesli gelir, pistlerde kelimeler yazar. Yanlış pistte drone geri sıçrar. |
| 🚂 **Hece Treni** | Hece vagonları sırayla lokomotife bağlanır; tamamlanınca düdük çalar ve tren kalkar. 6. bölümden itibaren kelime vagonlarıyla cümle kurulur. |
| 🔐 **Gizli Sandık Şifresi** | Kelime okunur; harf silindirleri yukarı/aşağı çevrilip "Kilidi Aç" ile şifre denenir. Yanlış şifrede kelime hece hece okunur. |
| 🎯 **Kelime Avı** | 6 hedef arasından okunan kelime süre bitmeden vurulur. Süre biterse 1 kalp gider, hedefler karışır. |
| 🔗 **İkiz Kelime** | Soldaki heceli kelime sağdaki bitişik ikizine bağlanır; doğru eşleşme parlayan enerji çizgisiyle birleşir. |
| ⛲ **Çeşme Yolu** (rahatlatıcı) | Kelimesiz, süresiz, cansız bulmaca. Taş kanallar döndürülür; çeşmenin suyu bütün bahçeye ulaşınca laleler açar. 30 bahçe (3×3 → 7×7), bölüm başına 3 ipucu, isteğe bağlı sakin müzik, yeni bahçe başına +2 ⭐. Mantık: `src/lib/pipePuzzle.ts` (tohumlu, her seviye çözülebilir). |
| 🙈 **Çınar Sokağı Saklambaç** (rahatlatıcı) | Kelimesiz hafıza oyunu. Tayfa (8 özgün kahraman) ve mahalle oyuncakları evlerin kapılarının ardına saklanır; iki kapı açılır, aynıları eşleşir. 20 sokak (3 → 12 çift); ilk 15 sokakta "ebe sayarken" kapılar kısa süre açık kalır. Hamle sayısına göre 1–3 yıldız; yeni sokak +2 ⭐, ilk 3 yıldız +1 ⭐. Mantık: `src/lib/memoryGame.ts`. |
| 🍬 **Lokumcu Dükkânı** (bulmaca) | Kelimesiz renk ayırma bulmacası. Karışan lokumlar kavanozlara çeşit çeşit dizilir; lokum yalnızca boş kavanoza ya da aynı çeşidin üstüne gider. 45 seviye. 1–30: 3 → 10 çeşit, her zaman 2 boş kavanoz; 21. seviyeden sonra alttaki lokumlar "?" gizemli kutuda başlar. 31–45 "Usta Dükkân": yalnızca 1 boş kavanoz, 7 → 10 çeşit ve daha çok gizemli kutu. Sınırsız geri alma, seviye başına 3 ipucu (çözücüden gelir). Yeni seviye +2 ⭐, ipucusuz bitirince +1 ⭐. Mantık: `src/lib/lokumPuzzle.ts` (tohumlu, çözücü ile her seviye çözülebilir). |
| 🥯 **Simit Arabası** (bulmaca) | Kelimesiz kayan araç bulmacası. 6×6 sokakta araçlar yalnızca kendi yönlerinde kaydırılır; simit arabası sağdaki çıkıştan çıkarılır. 30 sokak (en az 2 → 21 hamle). Sınırsız geri alma, sokak başına 3 ipucu (çözücüden gelir), en az hamleye göre 1–3 yıldız. Yeni sokak +2 ⭐, ilk 3 yıldız +1 ⭐. Mantık: `src/lib/simitPuzzle.ts` (BFS çözücü, her sokağın en az hamlesi doğrulanmış). |
| 🧶 **Kilim Atölyesi** (bulmaca) | Kelimesiz ip bağlama bulmacası. Aynı renkteki iki yumak parmakla çizilen iple birleştirilir; iplikler kesişmez ve bütün kilim dolmalıdır. 45 kilim. 1–30: 4×4, 3 renk → 8×8, 8 renk. 31–45 "Usta Kilimleri": 8×8 ve 9×9, daha uzun ve kıvrımlı iplikler, kilim başına 2 ipucu. Diğer kilimlerde 3 ipucu; yeni kilim +2 ⭐, ipucusuz bitirince +1 ⭐. Mantık: `src/lib/kilimPuzzle.ts` (tohumlu, her kilimin çözümü vardır). |
| 🖼️ **Gizli Çini** (bulmaca) | Kelimesiz resim bulmacası (nonogram). Satır ve sütunlardaki sayılar kaç karenin yan yana boyanacağını söyler; doğru boyanınca gizli çini resmi çıkar. 24 resim (5×5, 7×7, 8×8). Parmakla sürükleyerek bir satırı boyama, çarpı aracı, tutan sayılar yeşile döner. Resim başına 3 ipucu; yeni resim +2 ⭐, ipucusuz +1 ⭐. Mantık: `src/lib/ciniPuzzle.ts` (her resmin tek çözümü vardır ve yalnızca satır/sütun mantığıyla bulunur). |
| 🌷 **Lale Sudoku** (bulmaca) | Rakamsız, resimli sudoku: her çiçek her satırda, sütunda ve kutuda bir kez. 30 bahçe (1–8: 4×4, 9–30: 6×6), her bahçede daha az ipucu. Çakışan kareler kırmızı görünür. Bahçe başına 3 ipucu; yeni bahçe +2 ⭐, ipucusuz +1 ⭐. Mantık: `src/lib/sudokuPuzzle.ts` (her bahçenin tek çözümü vardır). |
| 🛶 **Karşıya Geçirme** (bulmaca) | Kelimesiz nehir bulmacası. Sal yalnızca belli sayıda yolcu alır ve kürekçi gerekir; kurala aykırı bir grup kıyıda yalnız kalamaz. 8 bulmaca: Kuzu ve Lahana (en az 3 geçiş) → Kurt, Kuzu, Lahana → Ayı Ailesi (ağırlıklı sal) → Tavşanlar ve Tilkiler → 8. Japon Bilmecesi (aile, bekçi ve hırsız, en az 17 geçiş). Kural bozan geçiş engellenir ve sesli anlatılır. Bulmaca başına 3 ipucu, geri alma. Yeni bulmaca +2 ⭐, ipucusuz ve hatasız +1 ⭐. Mantık: `src/lib/riverPuzzle.ts` (BFS çözücü, her bulmacanın en az geçişi doğrulanmış). |
| 🗼 **Halka Kulesi** (bulmaca) | Kelimesiz kule bulmacası. Halkalar üç direk arasında taşınır; büyük halka küçüğün üstüne konamaz. 12 kule (3 → 6 halka, en az 3 → 63 hamle), bazıları karışık başlar. 3 ipucu, geri alma. Yeni kule +2 ⭐, en az hamlede ipucusuz +1 ⭐. Mantık: `src/lib/hanoiPuzzle.ts`. |
| 💡 **Işık Hafızası** (hafıza) | Kareler sırayla yanar; çocuk aynı sırayla (Sırayla) ya da sondan başa (Tersten) dokunur. Dizi 2'den 12'ye kadar uzar, 6'dan sonra tablo 4×4 olur. Aynı uzunlukta iki hata oyunu bitirir. Yeni rekor başına +1 ⭐ (en fazla 5). |

Okuma Yazma Oyunları'nda ayrıca üç sade kelime oyunu vardır (`src/modules/games/WordGames.tsx`), hepsi öğrenilen harflerle:
- 🔠 **Kelime Bulmacası:** 5×5 / 6×6 tabloda yatay ve dikey kelimeler bulunur (ilk ve son harfe dokunarak ya da sürükleyerek). +2 ⭐.
- 👀 **Oku ve Bul:** hecelenmiş kelime okunur, doğru resim seçilir. İlk denemede +2 ⭐, ikincide +1 ⭐.
- 🃏 **Kelime Hafızası:** kelime kartı ile resim kartı eşleştirilir (3, 4 veya 6 çift). +1–2 ⭐.
| 👂 Dinle ve Bul · 🧱 Heceleri Birleştir | Önceki oyunlar, değişmeden duruyor. |

### Macera haritası (`src/modules/games/GameStageWrapper.tsx`)

8 oyunun her birinde 10 bölümlük harita vardır. Oyun bileşenleri yalnızca soruları çizer. Can, combo, puan,
kahraman gücü ve ödülü ortak motor yönetir; oyunlar ona `useStage()` ve `useRegisterPower()` ile bağlanır.

- **Bölümler** (`src/data/stages.ts`): 1. bölüm açıktır; bir bölümü bitirmek sonrakini açar. Bölüm yıldızı kalan
  cana göre 1–3'tür ve haritada görünür. Bölüm ilerledikçe hız, çeldirici sayısı ve uzun kelime oranı artar
  (7. bölümden itibaren 4 şerit veya 4 pist). **5. bölüm Ara Görev** (+10 bonus), **10. bölüm Büyük Hazine Sandığı**
  (+25 bonus) olup daha zordur ve ek konfeti verir.
- **Can:** 3 kalp vardır, her yanlış 1 kalp götürür. Kalpler bitince "Pes Etmek Yok, Tekrar Dene!" ekranı açılır.
- **Combo:** üst üste 3 ilk denemede doğru cevap, puanı ×2 yapar (İcat Turbo'su açıksa ×4).
- **Ödül:** soru puanı + bölüm yıldızı × 2 + bonus. Bu miktar toplam yıldıza (rütbe) ve harcanabilir yıldıza eşit
  olarak eklenir.
- **Akıllı tekrar:** zorlanılan kelimeler ve zayıf heceleri içeren kelimeler %40 daha sık gelir.

### Kahramanlar (`src/data/heroes.ts`)

Kahraman Okuma Yazma Oyunları menüsünden veya harita ekranından seçilir. Gücü her bölümde 2 kez kullanılabilir (alt çubuktaki
"Kahraman Gücünü Kullan").

| Kahraman | Açılma | Güç |
|---|---|---|
| İskender, Zaman Okçusu | Açık | **Tam İsabet Oku:** ok animasyonuyla yanlış bir seçeneği eler. |
| Yiğit, Kod Adı: Kırlangıç | Açık | **Akıllı Drone Taraması:** kelimeyi renkli hecelere ayırır, aranan heceyi parlatıp yavaşça okur. |
| Sinan & Elif, Mavi Ay Ekibi | 150 ⭐ veya 5. bölüm | **Zaman Bükümü:** hareketli oyunlarda (araba, balon) 10 sn %50 yavaşlatır. Sabit oyunlarda (roket, drone) 1 kalp geri getirir. |
| Aslan & Selim, Kırlangıç İcat Ekibi | 300 ⭐ veya 10. bölüm | **İcat Kalkanı & Turbo:** ilk kalp kaybını engeller ve combo çarpanını ×4 yapar. |
| Tıkır, Çınar Sokağı’nın Robotu | 80 ⭐ veya 3. bölüm | **Tamir Modu:** 1 kalp geri getirir; kalpler doluysa bir kez koruyan kalkan takar. |
| Defne & Pamuk, Büyüteçli Kaşifler | 220 ⭐ veya 6. bölüm | **Pamuk’un Patisi:** iki yanlış seçeneği birden eler. |
| Kaptan Deniz, Boğaz’ın Minik Kaptanı | 420 ⭐ veya 8. bölüm | **Rüzgârlı Yelken:** hemen +5 puan verir ve bölüm boyunca combo çarpanını ×4 yapar. |
| Bilge Baykuş, Gece Kütüphanecisi | 650 ⭐ veya 10. bölüm | **Baykuş Fısıltısı:** bir yanlışı eler ve aranan kelimeyi hece hece fısıldar. |
| Efe, Şimşek Takımı Kaptanı | 120 ⭐ veya 4. bölüm | **Süper Mıknatıs:** yanlış seçenekleri art arda üç kez çekip eler. |
| Ada, Şimşek Takımı Mucidi | 300 ⭐ veya 7. bölüm | **Buz Işını:** hareketli oyunlarda zamanı 6 saniye dondurur; diğerlerinde kalkan takar. |

Tıkır, Defne, Deniz ve Bilge "Çınar Sokağı Tayfası"; Efe ile Ada "Şimşek Takımı"dır. Tüm karakterler, adlar ve
çizimler bu uygulamaya özgündür (televizyon karakterleri telif nedeniyle kullanılmaz).
Rozetler sayfasında "Kahramanlarım" vitrini her kahramanın gücünün kaç kez kullanıldığını gösterir.

### Yıldız Atölyesi (`#/garaj`, `src/modules/StarWorkshop.tsx`, `src/data/shopItems.ts`)

Oyunlarda kazanılan harcanabilir yıldızlarla araba, drone ve roket ile astronot görünümleri alınır. Her araç için
3 görünüm vardır: ilki ücretsiz, diğerleri 40 ⭐ ve 90 ⭐. Harcamak toplam yıldızı ve rütbeyi düşürmez. Seçilen görünüm
oyunda kullanılır. Bölüm yıldızları, seçili kahraman, sahip olunan ve takılı görünümler ile zayıf heceler
`localStorage` içinde saklanır (veri sürümü 5; eski kayıtlar otomatik taşınır).

**Zorlandığı kelimeler:** okuma, dikte ve oyunlardaki hatalar kaydedilir. Bu kelimeler %40 olasılıkla daha sık sorulur ve
Ayarlar › Veli / Öğretmen Raporu'nda listelenir; doğru yapıldıkça listeden düşer.

## BİLSEM Hazırlık (`#/bilsem`)
1. sınıf BİLSEM grup tarama uygulamasına (tablet, sesli yönerge, şekilli sorular) benzeyen alıştırma alanı. Sorular özgündür ve
`src/lib/bilsem.ts` içinde tohumlu üretilir: **16 soru türü × 5 seviye** (Kolay → Uzman), her açılışta yeni sorular; her soruda 4 seçenek
ve tam olarak bir doğru cevap vardır (üretici 32.000 soruluk otomatik testle doğrulanır).

| Tür | Ne ölçer? | Kolay → Uzman |
| --- | --- | --- |
| 🔁 Örüntü | sıralı kural | renk tekrarı → şekil+renk farklı periyotlarla |
| 🔳 Matris | satır/sütun kuralı | 2×2 → 3×3 Latin kare, sayı artışı |
| 🔍 Farklı Olan | ayırt etme | renk → boy → ayna görüntüsü → sayı |
| 🔗 Şekil İlişkisi | analoji | renk değişimi → döndürme/sayı → iki değişim birden |
| 🔢 Sayı ve Sayma | dikkat, sayı örüntüsü | tek renkte sayma → benzerler arasında sayma → +1,+2,+3 |
| 🧊 Küp Sayma | uzamsal | tek sıra → 3×3 yapı, görünmeyen destek küpleri |
| 🪞 Ayna ve Simetri | uzamsal | 3×3 → 5×5, yatay ayna |
| 🔄 Döndürme | zihinde döndürme | çeyrek tur → ayna görüntülerinin arasında döndürülmüş şekil |
| 🧩 Eksik Parça | parça-bütün | çizgili → satranç → tekrar eden motif |
| 🧠 Görsel Hafıza | kısa süreli hafıza | 2 resim → "hangisini görmedin?" |
| 📄 Kâğıt Katlama | uzamsal | bir kez katlama, 1 delik → iki kez katlama, 3 delik |
| 🔎 Gizli Şekil | şekil-zemin ayrımı | renkle belirgin parça → döndürülmüş/aynadaki çeldiriciler |
| 🧭 Yol Takibi | dikkat, görsel takip | 3 renkli çizgi → 5 gri, kesişen çizgi |
| 🧮 Terazi | mantık, karşılaştırma | hangisi ağır → iki teraziden en ağır/hafif → "kaç tane eder?" zinciri |
| 🍉 Meyve Hesabı | sayısal akıl yürütme | iki eşitlikten gizli sayı → üç-dört meyveli eşitlik zinciri |
| ⚙️ Şekil Makinesi | kural bulma | tek makine (renk, şekil, sayı, dolgu, döndürme) → art arda iki makine |

- **Çalışma seti:** 8 soru, anında geri bildirim ve açıklama. 5+ doğru seviyeyi geçirir (ilk geçiş +2 ⭐, 8/8 ilk kez +1 ⭐).
- **Deneme sınavı:** Mini (32 soru, 50 sn/soru) ve Büyük (64 soru, 60 sn/soru); gerçek sınav gibi geri bildirim sonda, kolaydan zora,
  türlere göre başarı çubukları, "Yanlışlarımı incele". Her 5 doğru +1 ⭐, ilk kez %80+ olursa +3 ⭐.
- **Rozetlerim:** "BİLSEM Karnem" bölümü ve 39 rozetlik "BİLSEM Yolu" kategorisi.
- "Çıkmış sorular" notu: MEB 1. sınıf grup tarama sorularını yayımlamaz (son yayımlanan 2015 kitapçıkları 2–4. sınıflar içindir).
  Uygulama bu yüzden gerçek soru içermez; veliye MEB'in resmî "Örnek Tablet Soruları (Bilsem Demo)" uygulamasını önerir.
- Bilgilendirme: Bu sorular resmî sınav soruları değildir; soru sayısı, süre ve takvim için MEB'in yıllık *BİLSEM Öğrenci Tanılama ve
  Yerleştirme Kılavuzu* esas alınmalıdır.

### 1. ve 2. Sınıf Denemeleri
Örnek sorulardan uyarlanmış 5 deneme (30 + 20 + 20 + 12 + 12 = 94 soru, 4 seçenek). Kaynaktaki soru ve seçenek sırası korunmuştur; bütün şekiller
uygulama için yeniden çizilmiştir. Kaynakta cevap anahtarı yoktu: cevaplar tek tek çözülmüş, her soruya açıklama yazılmıştır. Resmî ya da çıkmış sınav soruları değildir.

- `src/data/sinif12/k1.ts` … `k5.ts`: sorular ve şekilleri (kaynak hatası düzeltilen sorularda `fix` notu) · `src/lib/ciz.ts`: SVG çizim yardımcıları.
- Ekranlar, yıldızlar ve kayıt 3. sınıf denemeleriyle ortaktır (`src/modules/BilsemSinif3.tsx`).

### 3. Sınıf Denemeleri
Derlenmiş 5 karışık deneme (5 × 50 = 250 soru, 4–6 seçenek), kaynaktaki soru ve seçenek sırası korunarak uyarlanmıştır.
Resmî ya da çıkmış sınav soruları değildir.

- `src/data/sinif3Exams.ts`: sorular (kısa yazımla); kaynakta hatalı olup düzeltilen sorularda `fix` notu vardır.
- `src/lib/sinif3.ts`: yazımı çözer · `src/components/Sinif3Figures.tsx`: çizimler · `src/modules/BilsemSinif3.tsx`: ekranlar.
- **Sınav:** süresiz, sorular arasında gezilebilir, sonuç sonda (konulara göre çubuklar, yanlış inceleme). Her 5 doğru +1 ⭐, ilk %80+ için +5 ⭐;
  tekrarında yalnız rekorun üstü ödüllendirilir. **Öğrenerek çöz:** her sorudan sonra açıklama; ilk tam bitiş +3 ⭐.
- Yarım kalan denemeler kaydedilir; aynı düğme kaldığı sorudan devam ettirir.

## Satranç Okulu (`#/satranc`)
1. sınıf ve ilkokul öğrencilerine satrancı sıfırdan öğreten 10 ders. Her ders sesli anlatım, hamleleri gösteren kısa bir canlandırma
ve 4–6 alıştırmadan oluşur; bir ders bitince sonraki açılır.

| Ders | Öğrettiği |
| --- | --- |
| Satranç Tahtası | 64 kare, açık/koyu kareler, köşeler |
| Kale · Fil · Vezir · Şah · At · Piyon | Taşın nasıl gittiği: gidebileceği kareleri bul, yıldız topla, rakip taşı al |
| Taşları Diz | Başlangıç dizilişi |
| Şah Çekmek | Şah çekme ve şahtan kaçma |
| Mat! | Tek hamlede mat |

- Alıştırma türleri: gidebileceği kareler, kare bulma, yıldız toplama (en az hamle BFS ile hesaplanır), taş alma, şah çekme,
  şahtan kaçma, mat ve soru. Hamle kuralları `src/lib/chess.ts` içindedir; rok ve geçerken alma öğretilmez, piyon son sırada vezir olur.
- 47 alıştırmanın hepsi motorla denetlendi (doğru cevap var ve tek, başlangıçta şah çekilmiş değil vb.).
- İlk bitiriş +3 ⭐, ilk 3 yıldız +2 ⭐. "Satranç Okulu" rozet kategorisinde her taş için bir rozet ve Satranç Mezunu / Satranç Ustası var (13 rozet).
- **Bilgisayarla Oyna:** ders haritasındaki kartla açılır. Çocuk beyazlarla oynar; üç rakip vardır: Çırak (çok kolay), Kalfa ve Usta.
  Tam kurallar uygulanır: rok, geçerken alma, pat ve beraberlikler; piyon son sıraya ulaşınca çocuk vezir, kale, fil ya da at seçer. İpucu, geri al ve pes et düğmeleri vardır.
  Galibiyet +3 / +6 / +10 ⭐ (rakibe göre), beraberlik +1 ⭐. Motor `src/lib/chessPlay.ts` (perft ile doğrulandı); 6 maç rozeti vardır.

## Oku, Dinle, Anla atölyesi (`#/hikaye`)

Bütün içerik `src/data/storiesAndListening.ts` dosyasındadır ve `npm run validate` ile denetlenir: her başlık,
cümle, D/Y ifadesi, seçenek ve merdiven basamağı yalnızca ilgili grubun harflerine kadar olan harfleri kullanmalıdır.

- **Hikâyeler (15, grup başına 3):** cümle sayısı 1. grupta 2–3, 2–3. grupta 4–5, 4–5. grupta 6–8. Henüz açılmamış
  harfleri içeren hikâyeler kilitli görünür. SVG sahne, renkli hece anahtarı, kelimeye dokununca yavaş okuma ve
  3 soru (bilgi, doğru/yanlış, neden) vardır. Her soru ve seçenek sesli dinlenebilir.
- **Dinleme istasyonu (6 metin):** metin gizlidir, sahne ve ses dalgası görünür. "Metni Göster" ve "Tekrar Dinle"
  düğmeleri vardır. Ardından resimli 3 soru gelir; hatasız bitirmek ek yıldız verir.
- **Akıcı okuma:** Kelime Merdiveni (10 piramit), Kaplumbağa / Tavşan / Çita hızlarında karaoke vurgulama ve
  mikrofonla okuma testi (başarılı olunca "Akıcı Okuma Yıldızı").

**Yeni içerik eklemek:** `STORIES`, `LISTENING` veya `PYRAMIDS` dizisine aynı biçimde bir öğe ekleyin; `group`
alanı kilidi belirler. Sonra `npm run validate` çalıştırın; kural dışı bir harf veya eksik soru varsa hata verir.

## Hata Kumbarası, Çalışma Kağıdı, Günlük Görevler

- **Hata Kumbarası (`#/kumbara`):** zorlanılan kelimeler burada birikir. Kelime hece hece dinlenir, sonra sesli
  okunur (mikrofon yoksa büyük için "Doğru okudu / Tekrar" düğmeleri). 3 kez üst üste doğru okunan kelime
  kumbaradan çıkar ve +15 ⭐ verir.
- **Çalışma Kağıdı (`#/yazdir`):** öğrenilen harflerden, kelimelerden, kelime merdiveninden ve zorlanılan
  kelimelerden A4 sayfa üretir. MEB 4 çizgili kılavuz, noktalı üzerinden geçme ve boş dikte satırları vardır.
  "Yazdır / PDF" yalnızca kağıdı basar (`@media print`).
- **Günlük 3 Görev (ana sayfa):** görevler her gün tarihe göre seçilir (`src/data/dailyTasks.ts`). Üçü bitince
  Günlük Sürpriz Sandık açılır (+50 ⭐).
- **Rozetler:** 180 rozet, 7 kategori (Genel, Okuma & Anlama, Oyun Ustası, Kahraman & Azim, BİLSEM Yolu, Satranç Okulu, Türk Devletleri) ve renkli SVG
  madalyalar. Veri sürümü 6'dır; eski kayıtlar otomatik taşınır.
- **Türk Devletleri rozetleri:** 13 rozet; her birinde bir Türk devletinden kısa bir bilgi vardır (Hun, Göktürk, Uygur, Karahanlı,
  Gazneli, Büyük Selçuklu, Anadolu Selçuklu, Timurlu, Babür, Osmanlı). Rozete dokununca bilgi sesli okunur.

## Kahraman Yolculuğu (rütbeler)

- **Yapılandırma:** rütbeler `src/data/heroRanks.ts` dosyasındadır (ad, yıldız eşiği, açıklama, amblem, renk).
  `npm run validate` eşiklerin artan sırada ve ilk rütbenin 0'dan başladığını denetler.
- **Hesaplama:** rütbe toplam yıldızdan hesaplanır, ayrıca kaydedilmez. Kayıtlı veri biçimi değişmedi; eşikleri
  değiştirmek tüm kayıtlara anında uygulanır.
- **Rozetler sayfası:** 5 istatistik kartı aynen durur. Altında rütbe kartı yer alır: SVG amblem ve sonraki rütbeye
  kalan yıldızı gösteren animasyonlu ilerleme çubuğu. Onun altında rütbe vitrini (kazanılanlar altın çerçeveli,
  kilitliler gri silüet ve hedef yıldız sayısıyla) ve 180 rozet bulunur. 15 rütbe vardır. Selçuklu Yıldızı'ndan (3000) sonra Kervansaray Muhafızı (3800),
  Semerkant Gökbilimcisi (4700), Babür Bahçe Mimarı (5700), Piri Reis'in Haritacısı (6800) gelir; en yüksek rütbe Osmanlı Çınarı'dır (8000).
- **Üst çubuk:** yıldız göstergesinin yanında rütbe etiketi görünür.
- **Rütbe atlama:** konfeti, Web Audio fanfarı ve sesli "Tebrikler! Yeni Kahraman Rütbesi Kazandın!" penceresi açılır.
  Rozet bildirimi pencere kapanınca gösterilir. İlk açılış ve ilerlemeyi sıfırlama kutlanmaz.

## Android (Capacitor)

```bash
npx cap add android
npm run cap:sync
npx cap open android
```

1. `android/app/src/main/AndroidManifest.xml` içine izinleri ekleyin:
   ```xml
   <uses-permission android:name="android.permission.RECORD_AUDIO" />
   <uses-permission android:name="android.permission.CAMERA" />
   <uses-permission android:name="android.permission.INTERNET" />
   ```
2. **Android WebView, Web Speech API'yi desteklemez.** Ses için yerel eklentileri kurun; kod bunları ada göre otomatik bulur
   (`registerPlugin`), ek kod değişikliği gerekmez:
   ```bash
   npm i @capacitor-community/text-to-speech @capacitor-community/speech-recognition
   npx cap sync android
   ```
   Eklentiler kurulu değilse uygulama yine açılır: konuşma tanıma yerine "Okudum (büyüğüm dinledi)" yedeği gösterilir.
   Eklenti sürümünü kurulu Capacitor ana sürümüne uygun seçin.
3. Fotoğraf: `<input capture="environment">` Android'de arka kamerayı doğrudan açar.

## Seslendirme

- **Cihaz sesi:** Türkçe sesler kaliteye göre sıralanır; doğal sesler (Edge "Emel/Ahmet Online (Natural)"), Apple
  "Premium/Enhanced" sesleri ve Google Türkçe önce gelir. Ayarlar › Ses bölümünde her ses dinlenip seçilebilir.
  Doğal seslerde perde değiştirilmez; uzun metinler cümle cümle okunur (Chrome'un uzun metni kesmesine karşı).
- **Bulut sesi (isteğe bağlı):** Ayarlar'da açılır ve Gemini API anahtarı gerektirir. Metinler Gemini TTS ile sıcak
  bir öğretmen sesiyle üretilir (Sulafat, Achernar, Leda, Aoede, Kore, Vindemiatrix, Achird, Puck) ve cihazda
  IndexedDB'de saklanır. Aynı metin sonra internetsiz çalar. İnternet yoksa, anahtar hatalıysa ya da yanıt 7 sn'yi
  geçerse cihaz sesine düşülür (`src/lib/cloudVoice.ts`). Okunan metinler Google'a gönderilir; veli bunu bilerek açmalıdır.
- **Ses tipi (Erkek / Kadın / Fark etmez):** varsayılan erkek. Sesin cinsiyeti adından anlaşılır (Tolga, Ahmet → erkek;
  Emel, Yelda, Google Türkçe → kadın). Android Chrome tek bir "Türkçe" ses verir; onun tipi telefonun Metin okuma
  çıkışı ayarından seçilir. iPhone/iPad'de çoğu zaman yalnızca kadın sesi (Yelda) vardır; erkek ses için bulut sesi
  (Achird/Puck) ya da Ses Stüdyosu kullanılır. Ayarlar bu adımları cihaza göre gösterir.
- **Şu an konuşan ses ve ses kalınlığı:** Ayarlar, gerçekte hangi sesin konuştuğunu gösterir ve erkek seçildiği hâlde
  cihazda yalnızca kadın sesi varsa uyarır. "Sesi kalınlaştır" düğmesi ve ses kalınlığı kaydırıcısı (0.6–1.3) cihaz
  sesini daha kalın okutur; gerçek erkek ses için cihaz ayarı ya da bulut sesi gerekir.
- **Mikrofon:** Ayarlar › Mikrofon bölümünde izin durumu, "Mikrofon iznini iste" ve "Mikrofonu dene" düğmeleri ile
  iPad/iPhone, Android ve bilgisayar için adım adım izin talimatı vardır.
- Ses Stüdyosu kayıtları her zaman önceliklidir.

## Tarayıcı uyumluluğu ve yedek ekranlar

| Durum | Davranış |
|---|---|
| Firefox (konuşma tanıma yok) | Bilgilendirme + "Okudum! (Büyüğüm dinledi)" düğmesi |
| Mikrofon izni reddedildi | İzni nasıl açacağını anlatan mesaj + yedek düğme |
| Kamerasız masaüstü / izin yok | Hata nedenine göre mesaj + "Dosyadan yükle" |
| http (güvenli olmayan) bağlam | Kamera/mikrofon devre dışı uyarısı |
| Türkçe TTS sesi yok | Ayarlar ekranında Windows/Android için kurulum ipucu |

## Bilinen sınırlar / sonraki adımlar

- Harf yazma alanında şimdilik yalnızca **küçük harfler** var; büyük harf vuruş verisi `letterStrokes.ts` biçimiyle eklenebilir.
- Hazır harf sesi yalnızca uzatılabilen sesler ve ünlüler için var (aşağıya bakın). t, k, p, b, d, g, c, ç, r, y, v, ğ ve
  heceler için açık lisanslı Türkçe kayıt bulunamadı. Bunlar cihaz sesiyle hecelerle verilir; en doğrusu Ses Stüdyosu'nda
  öğretmen sesiyle bir kez kaydetmektir.
- Veri seti kelimeleri anlamca öğretmen gözüyle bir kez daha gözden geçirilmelidir (harf kuralı otomatik doğrulanır, anlam değil).

## Hazır harf sesleri ve kaynaklar

`public/audio/harf/` altında n, m, l, s, ş, z, j, f, h ve 8 ünlü için **gerçek insan sesi** vardır. Kaynak, Wikimedia Commons
IPA kayıtlarıdır: ünsüzler Peter Isotalo'nun `[Ca aCa]` kayıtlarından, ünlüler Denelson83'ün kayıtlarından. Ünsüz bölümü
kesildi, uzatıldı ve seviyesi eşitlendi. Lisans CC BY-SA 3.0'dır; dosya dosya kaynaklar `public/audio/harf/KAYNAKLAR.md`
dosyasında ve uygulamada Ayarlar › Kaynaklar ve Lisanslar bölümündedir.

Çalma önceliği (`speakLetterSound`):
1. Ses Stüdyosu kaydı
2. Hazır ses
3. Ünlüyse cihaz sesi
4. Ünsüzse hecelerle ("at … ta")

Araştırılan ama kullanılmayan kaynaklar:
- Piper Türkçe sesleri: `fettah` ve `fahrettin` sahiplerinin isteğiyle kaldırıldı; `dfki` yalnızca ticari olmayan kullanım içindir.
- Hazır Türkçe hece ses seti: açık lisanslı bulunamadı.

Diğer bileşenler:
- Tesseract.js ve `tessdata_best` Türkçe modeli: Apache-2.0
- Andika yazı tipi: OFL 1.1
- Lucide simgeleri: ISC
