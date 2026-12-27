import { ArrowLeft, ArrowRight, Volume2 } from 'lucide-react';
import { HeroChip, HeroPicker } from '../components/HeroPicker';
import { GameStageWrapper, useGameMapSummary } from './games/GameStageWrapper';
import { STAGE_COUNT, type GameId } from '../data/stages';
import { navigate } from '../hooks/useHashRoute';
import { useCallback, useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { TopBar } from '../components/TopBar';
import { EmptyLetters } from '../components/EmptyLetters';
import { useSpeakOnMount } from '../hooks/useSpeakOnMount';
import { celebrate } from '../lib/celebrate';
import { syllableColor } from '../lib/colors';
import { speak, speakSyllable, stopSpeaking } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { HeceArabasi } from './games/HeceArabasi';
import { UcanBalonlar } from './games/UcanBalonlar';
import { UzayRoketi } from './games/UzayRoketi';
import { DroneTeslimat } from './games/DroneTeslimat';
import { HeceTreni } from './games/HeceTreni';
import { SifreSandik } from './games/SifreSandik';
import { KelimeAvi } from './games/KelimeAvi';
import { IkizKelime } from './games/IkizKelime';
import { CesmeYolu } from './games/CesmeYolu';
import { LokumcuDukkani } from './games/LokumcuDukkani';
import { SimitArabasi } from './games/SimitArabasi';
import { KilimAtolyesi } from './games/KilimAtolyesi';
import { GizliCini } from './games/GizliCini';
import { LaleSudoku } from './games/LaleSudoku';
import { Saklambac } from './games/Saklambac';
import { KarsiyaGecirme } from './games/KarsiyaGecirme';
import { HalkaKulesi } from './games/HalkaKulesi';
import { IsikHafizasi } from './games/IsikHafizasi';
import { KelimeBulmacasi, KelimeHafizasi, OkuVeBul } from './games/WordGames';
import { LEVEL_COUNT as NEHIR_COUNT } from '../lib/riverPuzzle';
import { LEVEL_COUNT as HANOI_COUNT } from '../lib/hanoiPuzzle';
import { SIMIT_LEVELS } from '../data/simitLevels';
import { LEVEL_COUNT as KILIM_COUNT } from '../lib/kilimPuzzle';
import { LEVEL_COUNT as LOKUM_COUNT } from '../lib/lokumPuzzle';
import { LEVEL_COUNT as CINI_COUNT } from '../lib/ciniPuzzle';
import { LEVEL_COUNT as SUDOKU_COUNT } from '../lib/sudokuPuzzle';
import { pick, shuffle, syllabify, trLower } from '../lib/turkish';
import { availableWords } from '../lib/wordEngine';
import type { WordItem } from '../data/mebCurriculum';

type Game = GameId | 'bul' | 'hece' | 'bulmaca' | 'okubul' | 'kelhafiza' | 'cesme' | 'saklambac' | 'lokum' | 'simit' | 'kilim' | 'cini' | 'sudoku' | 'nehir' | 'hanoi' | 'isik';
export type GamesKind = 'okuma' | 'zeka';
const INSTRUCTION: Record<GamesKind, string> = {
  okuma: 'Okuma yazma oyunlarına hoş geldin! Kahramanını seç, sonra bir oyun seç. Oyunlarda yalnızca öğrendiğin harfler var. Bölümleri geçtikçe yıldız kazanırsın.',
  zeka: 'Zeka oyunlarına hoş geldin! Bulmacalar, hafıza ve mantık oyunlarıyla zihnini çalıştır. Kelime yok, acele yok. Her bölüm yıldız kazandırır.',
};
/** Kelimesiz zeka oyunları; geri kalanlar okuma yazma oyunlarıdır */
const ZEKA: Game[] = ['nehir', 'hanoi', 'isik', 'lokum', 'simit', 'kilim', 'cini', 'sudoku', 'cesme', 'saklambac'];
/** Haritasız, tur tur oynanan okuma oyunları */
const SIMPLE_WORD: Game[] = ['bul', 'hece', 'bulmaca', 'okubul', 'kelhafiza'];

interface GameCard {
  id: Game;
  title: string;
  emoji: string;
  desc: string;
  /** Kart arka planı */
  bg: string;
  /** En az kaç heceli kelime gerekir */
  minSyl: number;
  speech: string;
  /** Macera haritasının arka planı */
  mapBg?: string;
  color?: string;
  Comp?: () => React.JSX.Element;
}

const GAMES: GameCard[] = [
  { id: 'araba', mapBg: 'from-lime-200 via-emerald-200 to-emerald-400', color: '#e11d48', Comp: HeceArabasi,  title: 'Hece Arabası', emoji: '🏎️', desc: 'Doğru hecenin şeridine geç, turbo yap!', bg: 'from-rose-400 to-orange-400', minSyl: 2, speech: 'Hece Arabası. Kelimeyi dinle. Eksik heceyi bul ve arabayı o hecenin şeridine sür.' },
  { id: 'balon', mapBg: 'from-sky-200 via-pink-100 to-fuchsia-200', color: '#db2777', Comp: UcanBalonlar,  title: 'Uçan Balonlar', emoji: '🎈', desc: 'Hece balonlarını sırayla patlat!', bg: 'from-pink-400 to-fuchsia-500', minSyl: 2, speech: 'Uçan Balonlar. Kelimeyi dinle. Kelimenin hecelerini sırayla patlat.' },
  { id: 'roket', mapBg: 'from-indigo-900 via-violet-700 to-indigo-400', color: '#4f46e5', Comp: UzayRoketi,  title: 'Uzay Roketi', emoji: '🚀', desc: 'Hece köprüsünü kur, roketi fırlat!', bg: 'from-indigo-500 to-violet-600', minSyl: 2, speech: 'Uzay Roketi. Heceleri doğru sırayla seç, astronot taşlardan atlayıp rokete binsin.' },
  { id: 'drone', mapBg: 'from-sky-300 via-cyan-100 to-lime-200', color: '#0284c7', Comp: DroneTeslimat,  title: 'Drone Teslimatı', emoji: '🛸', desc: 'Kelime paketini doğru piste indir!', bg: 'from-sky-400 to-cyan-500', minSyl: 1, speech: 'Kırlangıç Drone Teslimatı. Paketteki kelimeyi oku ya da dinle, dronu doğru piste indir.' },
  { id: 'tren', mapBg: 'from-sky-200 via-lime-100 to-amber-200', color: '#b45309', Comp: HeceTreni, title: 'Hece Treni', emoji: '🚂', desc: 'Vagonları sırayla bağla, treni yola çıkar!', bg: 'from-amber-500 to-red-500', minSyl: 2, speech: 'Hece Treni. Dinle. Vagonları doğru sırayla lokomotife bağla. İleri bölümlerde cümle kuracaksın.' },
  { id: 'sifre', mapBg: 'from-slate-800 via-teal-800 to-amber-700', color: '#0f766e', Comp: SifreSandik, title: 'Gizli Sandık Şifresi', emoji: '🔐', desc: 'Harf silindirlerini çevir, kilidi aç!', bg: 'from-slate-700 to-teal-600', minSyl: 1, speech: 'Gizli Sandık Şifresi. Kelimeyi dinle. Harf silindirlerini çevirip doğru harfleri bul ve kilidi aç.' },
  { id: 'av', mapBg: 'from-lime-200 via-emerald-100 to-teal-300', color: '#c2410c', Comp: KelimeAvi, title: 'Kelime Avı', emoji: '🎯', desc: 'Hedef kelimeyi süre dolmadan bul!', bg: 'from-orange-400 to-rose-500', minSyl: 1, speech: 'Kelime Avı. Üstteki hedef kelimeyi dinle ve oku. Süre dolmadan aynı kelimeye dokun.' },
  { id: 'ikiz', mapBg: 'from-violet-300 via-indigo-200 to-fuchsia-200', color: '#7c3aed', Comp: IkizKelime, title: 'İkiz Kelime', emoji: '🔗', desc: 'Heceli kelimeyi ikiziyle eşleştir!', bg: 'from-violet-500 to-indigo-600', minSyl: 2, speech: 'İkiz Kelime. Soldaki heceli kelimeye dokun, sonra sağdaki bitişik ikizine dokun. Enerji bağıyla birleştir.' },
  { id: 'nehir', title: 'Karşıya Geçirme', emoji: '🛶', desc: 'Kurallara uy, herkesi karşıya geçir!', bg: 'from-sky-500 to-blue-700', minSyl: 0, speech: 'Karşıya Geçirme. Salı kullanarak herkesi nehrin karşı kıyısına geçir, kuralları bozma.' },
  { id: 'hanoi', title: 'Halka Kulesi', emoji: '🗼', desc: 'Halkaları bayraklı direğe taşı!', bg: 'from-violet-500 to-fuchsia-600', minSyl: 0, speech: 'Halka Kulesi. Halkaları bayraklı direğe taşı. Büyük halka küçüğün üstüne konamaz.' },
  { id: 'isik', title: 'Işık Hafızası', emoji: '💡', desc: 'Yanan kareleri sırayla hatırla!', bg: 'from-indigo-600 to-slate-800', minSyl: 0, speech: 'Işık Hafızası. Yanan kareleri aklında tut, aynı sırayla dokun.' },
  { id: 'cesme', title: 'Çeşme Yolu', emoji: '⛲', desc: 'Rahatla! Kanalları çevir, bahçeyi sula.', bg: 'from-emerald-400 to-sky-500', minSyl: 0, speech: 'Çeşme Yolu. Kelime yok, süre yok. Taş kanalları döndür, çeşmenin suyunu bahçeye ulaştır.' },
  { id: 'saklambac', title: 'Çınar Sokağı Saklambaç', emoji: '🙈', desc: 'Kapıların ardındaki tayfayı bul!', bg: 'from-orange-400 to-amber-500', minSyl: 0, speech: 'Çınar Sokağı Saklambaç. Tayfa kapıların arkasına saklandı. İki kapı aç, aynı arkadaşları bul.' },
  { id: 'lokum', title: 'Lokumcu Dükkânı', emoji: '🍬', desc: 'Lokumları çeşit çeşit kavanozlara diz!', bg: 'from-pink-400 to-rose-500', minSyl: 0, speech: 'Lokumcu Dükkânı. Karışan lokumları kavanozlara diz. Her kavanozda tek çeşit lokum olsun.' },
  { id: 'simit', title: 'Simit Arabası', emoji: '🥯', desc: 'Araçları kaydır, simit arabasına yol aç!', bg: 'from-red-500 to-orange-500', minSyl: 0, speech: 'Simit Arabası. Araçları kaydırarak kırmızı simit arabasını sokaktan çıkar.' },
  { id: 'kilim', title: 'Kilim Atölyesi', emoji: '🧶', desc: 'Yumakları iple birleştir, kilimi doku!', bg: 'from-rose-600 to-amber-600', minSyl: 0, speech: 'Kilim Atölyesi. Aynı renkteki yumakları iple birleştir, kilimde boş yer kalmasın.' },
  { id: 'cini', title: 'Gizli Çini', emoji: '🖼️', desc: 'Sayılara göre boya, gizli resmi bul!', bg: 'from-sky-500 to-blue-700', minSyl: 0, speech: 'Gizli Çini. Sayılara bakarak kareleri boya, gizli resmi ortaya çıkar.' },
  { id: 'sudoku', title: 'Lale Sudoku', emoji: '🌷', desc: 'Her çiçek her sırada bir kez!', bg: 'from-emerald-500 to-lime-600', minSyl: 0, speech: 'Lale Sudoku. Her satırda, sütunda ve bölmede her çiçek bir kez olsun.' },
  { id: 'bul', title: 'Dinle ve Bul', emoji: '👂', desc: 'Duyduğun kelimeye dokun.', bg: 'from-teal-400 to-emerald-500', minSyl: 1, speech: 'Dinle ve Bul. Duyduğun kelimeye dokun.' },
  { id: 'hece', title: 'Heceleri Birleştir', emoji: '🧱', desc: 'Heceleri dizip kelimeyi kur.', bg: 'from-amber-400 to-yellow-500', minSyl: 2, speech: 'Heceleri Birleştir. Heceleri sırayla dizerek kelimeyi kur.' },
  { id: 'bulmaca', title: 'Kelime Bulmacası', emoji: '🔠', desc: 'Harf tablosunda saklı kelimeleri bul!', bg: 'from-lime-500 to-green-600', minSyl: 1, speech: 'Kelime Bulmacası. Harf tablosunda saklanan kelimeleri bul. Kelimenin ilk harfine, sonra son harfine dokun.' },
  { id: 'okubul', title: 'Oku ve Bul', emoji: '👀', desc: 'Kelimeyi oku, resmini seç!', bg: 'from-cyan-500 to-blue-600', minSyl: 1, speech: 'Oku ve Bul. Kelimeyi oku ve onun resmine dokun.' },
  { id: 'kelhafiza', title: 'Kelime Hafızası', emoji: '🃏', desc: 'Kelimeyi resmiyle eşleştir!', bg: 'from-fuchsia-500 to-pink-600', minSyl: 1, speech: 'Kelime Hafızası. Kartları aç, kelimeyi resmiyle eşleştir.' },
];

/** Seviyeli bulmacalar: kartta gösterilen simge ve seviye sayısı */
type PuzzleId = 'simit' | 'kilim' | 'lokum' | 'cini' | 'sudoku' | 'nehir' | 'hanoi';
const PUZZLES: Record<PuzzleId, [string, number]> = {
  nehir: ['🏁', NEHIR_COUNT],
  hanoi: ['🗼', HANOI_COUNT],
  simit: ['🏁', SIMIT_LEVELS.length],
  kilim: ['🟥', KILIM_COUNT],
  lokum: ['🫙', LOKUM_COUNT],
  cini: ['🖼️', CINI_COUNT],
  sudoku: ['🌷', SUDOKU_COUNT],
};

const STAGE_GAMES: Game[] = ['araba', 'balon', 'roket', 'drone', 'tren', 'sifre', 'av', 'ikiz'];

export function Games({ kind }: { kind: GamesKind }) {
  const { learned, progress } = useApp();
  const [game, setGame] = useState<Game | null>(null);
  const [pickHero, setPickHero] = useState(false);
  useSpeakOnMount(INSTRUCTION[kind]);
  const list = GAMES.filter((g) => ZEKA.includes(g.id) === (kind === 'zeka'));
  const words = availableWords(learned, { includeNames: false });
  const multi = words.filter((w) => syllabify(w.text).length >= 2).length;
  const exit = () => {
    stopSpeaking();
    setGame(null);
  };

  const open = (g: GameCard) => {
    sfx.correct();
    setGame(g.id);
    if (SIMPLE_WORD.includes(g.id)) void speak(g.speech);
    else stopSpeaking();
  };
  const card = GAMES.find((g) => g.id === game);

  return (
    <>
      <TopBar
        title={kind === 'zeka' ? 'Zeka Oyunları' : 'Okuma Yazma Oyunları'}
        emoji={kind === 'zeka' ? '🧩' : '🎮'}
        instruction={INSTRUCTION[kind]}
        color={kind === 'zeka' ? '#a21caf' : '#0d9488'}
      />
      <div className="page space-y-4">
        {kind === 'okuma' && words.length < 3 ? (
          <EmptyLetters />
        ) : card?.Comp ? (
          <GameStageWrapper
            key={card.id}
            game={card.id as GameId}
            title={card.title}
            emoji={card.emoji}
            color={card.color!}
            mapBg={card.mapBg!}
            instruction={card.speech}
            Game={card.Comp}
            onExit={exit}
          />
        ) : game === 'cesme' ? (
          <CesmeYolu onExit={exit} />
        ) : game === 'saklambac' ? (
          <Saklambac onExit={exit} />
        ) : game === 'lokum' ? (
          <LokumcuDukkani onExit={exit} />
        ) : game === 'simit' ? (
          <SimitArabasi onExit={exit} />
        ) : game === 'kilim' ? (
          <KilimAtolyesi onExit={exit} />
        ) : game === 'cini' ? (
          <GizliCini onExit={exit} />
        ) : game === 'sudoku' ? (
          <LaleSudoku onExit={exit} />
        ) : game === 'nehir' ? (
          <KarsiyaGecirme onExit={exit} />
        ) : game === 'hanoi' ? (
          <HalkaKulesi onExit={exit} />
        ) : game === 'isik' ? (
          <IsikHafizasi onExit={exit} />
        ) : game && SIMPLE_WORD.includes(game) ? (
          <>
            <div className="flex flex-wrap items-center gap-3">
              <button onClick={exit} className="btn-secondary !px-3 !py-2 !text-base">
                <ArrowLeft size={20} /> Oyunlar
              </button>
              <h2 className="text-2xl font-bold text-teal-900">
                {card?.emoji} {card?.title}
              </h2>
            </div>
            {game === 'bul' ? (
              <ListenAndFind words={words} />
            ) : game === 'hece' ? (
              <SyllableBuilder words={words} />
            ) : game === 'bulmaca' ? (
              <KelimeBulmacasi words={words} letters={learned} />
            ) : game === 'okubul' ? (
              <OkuVeBul words={words} />
            ) : (
              <KelimeHafizasi words={words} />
            )}
          </>
        ) : (
          <>
            {kind === 'okuma' ? (
              <>
                <div className="flex flex-wrap items-center gap-3">
                  <HeroChip onClick={() => setPickHero(true)} />
                  <button
                    onClick={() => navigate('garaj')}
                    className="flex items-center gap-2 rounded-full bg-gradient-to-r from-orange-400 to-amber-400 px-4 py-3 text-lg font-bold text-white shadow-[0_5px_0_#c2410c] active:translate-y-1 active:shadow-none"
                  >
                    🛠️ Yıldız Atölyesi <span className="rounded-full bg-white/90 px-2 text-amber-700">⭐ {progress.game.spendableStars}</span>
                  </button>
                </div>
                <p className="rounded-2xl bg-white/70 px-4 py-2 text-center text-slate-600">
                  Oyunlarda yalnızca öğrendiğin harfler var: <b className="text-slate-800">{learned.join(' ')}</b>
                </p>
              </>
            ) : (
              <p className="rounded-2xl bg-white/70 px-4 py-2 text-center text-slate-600">
                Kelimesiz bulmacalar, hafıza ve mantık oyunları. Kolaydan zora bölümler, ipuçları ve yıldızlar seni bekliyor! 🧠
              </p>
            )}
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
              {list.map((g) => {
                const locked = g.minSyl >= 2 && multi < 2;
                return (
                  <button
                    key={g.id}
                    onClick={() => (locked ? void speak('Bu oyun için biraz daha harf öğrenelim.') : open(g))}
                    className={`relative flex min-h-40 flex-col items-center justify-center gap-1 overflow-hidden rounded-3xl bg-gradient-to-br p-4 text-center text-white shadow-[0_6px_0_rgb(0_0_0/0.18)] transition active:translate-y-1 active:shadow-none ${g.bg} ${locked ? 'opacity-50 grayscale' : ''}`}
                  >
                    {STAGE_GAMES.includes(g.id) && <MapBadge game={g.id as GameId} />}
                    {g.id === 'saklambac' && (
                      <span className="absolute inset-x-2 top-2 z-10 flex justify-between text-xs font-bold">
                        <span className="rounded-full bg-white/90 px-2 py-0.5 text-orange-700">🏠 {progress.extra.saklambac.filter((v) => v > 0).length}/20</span>
                        <span className="rounded-full bg-white/90 px-2 py-0.5 text-sky-700">😌 Rahatla</span>
                      </span>
                    )}
                    {g.id in PUZZLES && (
                      <span className="absolute inset-x-2 top-2 z-10 flex justify-between text-xs font-bold">
                        <span className="rounded-full bg-white/90 px-2 py-0.5 text-rose-800" data-puzzle-count={g.id}>
                          {PUZZLES[g.id as PuzzleId][0]} {progress.extra[g.id as PuzzleId].filter((v) => v > 0).length}/{PUZZLES[g.id as PuzzleId][1]}
                        </span>
                        <span className="rounded-full bg-white/90 px-2 py-0.5 text-sky-700">🧩 Bulmaca</span>
                      </span>
                    )}
                    {g.id === 'cesme' && (
                      <span className="absolute inset-x-2 top-2 z-10 flex justify-between text-xs font-bold">
                        <span className="rounded-full bg-white/90 px-2 py-0.5 text-emerald-700">🌷 {progress.extra.cesmeLevel}/30</span>
                        <span className="rounded-full bg-white/90 px-2 py-0.5 text-sky-700">😌 Rahatla</span>
                      </span>
                    )}
                    <span className="text-6xl drop-shadow sm:text-7xl">{g.emoji}</span>
                    <span className="text-xl font-bold drop-shadow sm:text-2xl">{g.title}</span>
                    <span className="text-sm font-bold text-white/90 sm:text-base">{g.desc}</span>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>
      {pickHero && <HeroPicker onClose={() => setPickHero(false)} />}
    </>
  );
}

/** Kart köşesinde macera haritası ilerlemesi */
function MapBadge({ game }: { game: GameId }) {
  const { stage, stars } = useGameMapSummary(game);
  return (
    <span className="absolute inset-x-2 top-2 z-10 flex justify-between gap-1 text-xs font-bold">
      <span className="rounded-full bg-white/90 px-2 py-0.5 text-slate-700">🗺️ {stage}/{STAGE_COUNT}</span>
      <span className="rounded-full bg-white/90 px-2 py-0.5 text-amber-600">⭐ {stars}/{STAGE_COUNT * 3}</span>
    </span>
  );
}

/** Dinle ve Bul: kelime söylenir, çocuk yazılı seçeneklerden doğrusunu bulur (resim yok → gerçek okuma) */
function ListenAndFind({ words }: { words: WordItem[] }) {
  const { award, recordPractice, weak } = useApp();
  const make = useCallback(() => {
    const weakHere = words.filter((w) => weak.includes(w.text));
    const answer = (weakHere.length && Math.random() < 0.4 ? pick(weakHere) : pick(words))!;
    // çeldiriciler: benzer uzunlukta, aynı harfle başlayanlar öncelikli (gerçek okuma gerektirsin)
    const others = shuffle(words.filter((w) => w.text !== answer.text)).sort(
      (a, b) =>
        Number(b.text[0] === answer.text[0]) - Number(a.text[0] === answer.text[0]) ||
        Math.abs(a.text.length - answer.text.length) - Math.abs(b.text.length - answer.text.length),
    );
    const count = words.length >= 4 ? 3 : 2;
    return { answer, options: shuffle([answer, ...others.slice(0, count)]) };
  }, [words, weak]);

  const [round, setRound] = useState(make);
  const [wrong, setWrong] = useState<string[]>([]);
  const [done, setDone] = useState(false);

  const say = useCallback(() => void speak(round.answer.text, { rateFactor: 0.8 }), [round]);
  useEffect(() => {
    const t = setTimeout(say, 600);
    return () => clearTimeout(t);
  }, [say]);

  const choose = (w: WordItem) => {
    if (done) return;
    if (w.text === round.answer.text) {
      setDone(true);
      award(wrong.length ? 1 : 2, 'games');
      recordPractice(w.text, wrong.length === 0);
      sfx.correct();
      celebrate(`Evet, ${w.text}!`);
    } else {
      sfx.wrong();
      setWrong((x) => [...x, w.text]);
      // seçtiği kelimeyi okuyarak öğret
      void speak(`Bu ${w.text}. Bir daha dinle.`).then(() => speak(round.answer.text, { rateFactor: 0.8 }));
    }
  };

  const next = () => {
    setRound(make());
    setWrong([]);
    setDone(false);
  };

  return (
    <section className="card flex flex-col items-center gap-6 py-8">
      <button
        onClick={say}
        className="grid h-28 w-28 place-items-center rounded-full bg-teal-500 text-white shadow-[0_6px_0_#0f766e] active:translate-y-1 active:shadow-none"
        aria-label="Kelimeyi dinle"
      >
        <Volume2 size={56} />
      </button>
      <p className="text-xl font-bold text-slate-600">Hangi kelimeyi duydun?</p>
      <div className="grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
        {round.options.map((w) => {
          const isWrong = wrong.includes(w.text);
          const isRight = done && w.text === round.answer.text;
          return (
            <button
              key={w.text}
              onClick={() => choose(w)}
              disabled={isWrong}
              className={`rounded-3xl border-4 px-4 py-6 text-5xl font-bold transition active:scale-95 ${
                isRight ? 'border-green-500 bg-green-50 text-green-700' : isWrong ? 'animate-wiggle border-rose-200 bg-rose-50 text-rose-300' : 'border-slate-200 bg-white text-slate-800'
              }`}
            >
              {w.text}
              {isRight && w.emoji && <span className="ml-2">{w.emoji}</span>}
            </button>
          );
        })}
      </div>
      {done && (
        <button onClick={next} className="btn-primary">
          Sıradaki <ArrowRight />
        </button>
      )}
    </section>
  );
}

/** Heceleri Birleştir: karışık hece kartlarını doğru sırayla dizerek kelimeyi kur */
function SyllableBuilder({ words }: { words: WordItem[] }) {
  const { award, recordPractice, settings } = useApp();
  const multi = words.filter((w) => syllabify(w.text).length >= 2);
  const pool = multi.length ? multi : words;

  const make = useCallback(() => {
    const word = pick(pool)!;
    const syl = syllabify(trLower(word.text));
    // bir çeldirici hece (başka kelimeden), kelimede olmayan
    const distract = shuffle(pool.flatMap((w) => syllabify(trLower(w.text)))).find((s) => !syl.includes(s));
    const tiles = shuffle([...syl, ...(distract && syl.length < 4 ? [distract] : [])]).map((s, i) => ({ id: i, s }));
    return { word, syl, tiles };
  }, [pool]);

  const [round, setRound] = useState(make);
  const [placed, setPlaced] = useState<number[]>([]);
  const [shake, setShake] = useState<number | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const complete = placed.length === round.syl.length;

  useEffect(() => {
    const t = setTimeout(() => void speak(round.word.text, { rateFactor: 0.8 }), 500);
    return () => clearTimeout(t);
  }, [round]);

  const tap = (tile: { id: number; s: string }) => {
    if (complete || placed.includes(tile.id)) return;
    const expected = round.syl[placed.length];
    void speakSyllable(tile.s, { once: true });
    if (tile.s === expected) {
      const next = [...placed, tile.id];
      setPlaced(next);
      if (next.length === round.syl.length) {
        award(mistakes ? 1 : 2, 'games');
        recordPractice(round.word.text, mistakes === 0);
        setTimeout(() => {
          void speak(round.word.text, { rateFactor: 0.8 });
          celebrate();
        }, 700);
      }
    } else {
      sfx.wrong();
      setMistakes((m) => m + 1);
      setShake(tile.id);
      setTimeout(() => setShake(null), 500);
    }
  };

  const next = () => {
    setRound(make());
    setPlaced([]);
    setMistakes(0);
  };

  return (
    <section className="card flex flex-col items-center gap-6 py-8">
      <div className="flex items-center gap-4">
        <span className="text-7xl">{round.word.emoji ?? '🧩'}</span>
        <button
          onClick={() => void speak(round.word.text, { rateFactor: 0.8 })}
          className="grid h-16 w-16 place-items-center rounded-full bg-teal-500 text-white shadow-[0_4px_0_#0f766e]"
          aria-label="Kelimeyi dinle"
        >
          <Volume2 size={32} />
        </button>
      </div>

      {/* yuvalar */}
      <div className="flex flex-wrap justify-center gap-2">
        {round.syl.map((s, i) => (
          <div
            key={i}
            className={`grid h-24 min-w-24 place-items-center rounded-2xl border-4 border-dashed px-3 text-5xl font-bold ${placed[i] !== undefined ? 'border-transparent bg-teal-50' : 'border-slate-300'}`}
            style={{ color: settings.syllableColors ? syllableColor(i) : '#1e293b' }}
          >
            {placed[i] !== undefined ? s : ''}
          </div>
        ))}
      </div>

      {/* kartlar */}
      <div className="flex flex-wrap justify-center gap-3">
        {round.tiles.map((t) => (
          <button
            key={t.id}
            onClick={() => tap(t)}
            disabled={placed.includes(t.id) || complete}
            className={`h-20 min-w-20 rounded-2xl bg-white px-4 text-4xl font-bold text-slate-800 shadow-[0_5px_0_#cbd5e1] ring-2 ring-slate-200 transition active:translate-y-1 active:shadow-none disabled:opacity-20 ${shake === t.id ? 'animate-wiggle bg-rose-100' : ''}`}
          >
            {t.s}
          </button>
        ))}
      </div>

      {complete && (
        <div className="flex flex-col items-center gap-3">
          <p className="text-3xl font-bold text-green-600">{round.word.text} ✓</p>
          <button onClick={next} className="btn-primary">
            Sıradaki <ArrowRight />
          </button>
        </div>
      )}
    </section>
  );
}
