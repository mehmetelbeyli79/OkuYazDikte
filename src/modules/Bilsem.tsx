import confetti from 'canvas-confetti';
import { ArrowLeft, ChevronDown, Clock, Lock, Play, RotateCcw, Volume2 } from 'lucide-react';
import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { CellView, StemView } from '../components/BilsemFigures';
import { TopBar } from '../components/TopBar';
import { useApp } from '../context/AppContext';
import { useSpeakOnMount } from '../hooks/useSpeakOnMount';
import { S12_IDS, S3_IDS } from '../data/badges';
import {
  CATEGORIES,
  EXAMS,
  LEVEL_NAMES,
  LEVELS,
  PRACTICE_COUNT,
  examSet,
  practiceSet,
  practiceStars,
  type Category,
  type ExamKind,
  type Question,
} from '../lib/bilsem';
import { sfx } from '../lib/sfx';
import { speak, stopSpeaking } from '../lib/speech';
import type { S3Set } from './BilsemSinif3';

/** 250 sorunun verisi ancak açılınca yüklenir */
const BilsemSinif3 = lazy(() => import('./BilsemSinif3').then((m) => ({ default: m.BilsemSinif3 })));

/**
 * BİLSEM HAZIRLIK — 1. sınıf grup tarama uygulamasına benzer, şekilli akıl yürütme soruları.
 * Uygulama modu: türe ve seviyeye göre 8 soru, anında geri bildirim + açıklama.
 * Deneme modu: gerçek sınav gibi sesli yönerge, soru başına süre, geri bildirim en sonda.
 */

const INTRO =
  'BİLSEM Hazırlık. Burada şekillerle düşünme soruları çözeceksin. Soru türlerinden birini seçip kolaydan zora çalışabilir ya da deneme sınavına girebilirsin. Her soruyu dikkatle dinle ve iyice bak!';

const TIPS: Record<Category, string> = {
  oruntu: 'Neyin tekrar ettiğine bak: renk mi, şekil mi, sayı mı, yön mü? Bazen ikisi birden değişir.',
  matris: 'Önce satırlara, sonra sütunlara bak. Her satırda ve sütunda ortak olan kuralı bul.',
  farkli: 'Şekillerin rengine, biçimine, boyuna, sayısına ve yönüne tek tek bak.',
  analoji: 'Birinci kutudan ikinciye ne değişti? Aynı değişikliği üçüncü kutuya uygula.',
  sayma: 'Parmağınla göstererek say; saydıklarını aklında işaretle. Sayı örüntülerinde artışa bak.',
  kup: 'Sütun sütun say. Üstteki küpün altında görünmese de destek küpü vardır.',
  ayna: 'Aynada sağ ile sol yer değiştirir. Aynaya yakın kareler aynada da aynaya yakındır.',
  dondurme: 'Şekli kafanda çevir. Ters çevrilmiş (aynadaki gibi) şekiller döndürmeyle elde edilmez.',
  parca: 'Desenin nasıl tekrar ettiğini bul, sonra boşluğun çevresindeki karelere bak.',
  hafiza: 'Resimlere bakarken adlarını içinden söyle; sırayla aklında tut.',
  katlama: 'Katlama çizgisini ayna gibi düşün: her deliğin aynadaki eşi de açılır. İki kez katlanırsa delikler dört katına çıkar.',
  gizli: 'Seçenekteki parçayı büyük şeklin üzerinde kafanda gezdir. Parçayı döndürmek yok!',
  yol: 'Parmağınla çizgiyi takip et. Çizgiler kesiştiğinde yolunu şaşırma, düz devam et.',
  terazi: 'Aşağı inen kefe ağırdır. Terazi dengedeyse iki kefe eşittir: birini ötekinin yerine koyabilirsin.',
  meyve: 'Önce tek bir meyvenin sayısını bulan satırdan başla, bulduğun sayıyı diğer satırlarda kullan.',
  makine: 'Makineye giren ve çıkan şekli karşılaştır: renk mi, şekil mi, sayı mı, boy mu değişti? İki makine varsa sırayla uygula.',
};

type View =
  | { k: 'hub' }
  | { k: 's3'; set: S3Set }
  | { k: 'cat'; cat: Category }
  | { k: 'quiz'; mode: 'practice'; cat: Category; level: number; qs: Question[] }
  | { k: 'quiz'; mode: 'exam'; kind: ExamKind; qs: Question[] }
  | { k: 'result'; mode: 'practice'; cat: Category; level: number; qs: Question[]; picks: number[] }
  | { k: 'result'; mode: 'exam'; kind: ExamKind; qs: Question[]; picks: number[] };

export function Bilsem() {
  const [view, setView] = useState<View>({ k: 'hub' });
  useSpeakOnMount(INTRO);

  const startPractice = (cat: Category, level: number) => setView({ k: 'quiz', mode: 'practice', cat, level, qs: practiceSet(cat, level) });
  const startExam = (kind: ExamKind) => setView({ k: 'quiz', mode: 'exam', kind, qs: examSet(kind) });

  let body;
  if (view.k === 'hub') body = <Hub onCat={(cat) => setView({ k: 'cat', cat })} onExam={startExam} onS3={(set) => setView({ k: 's3', set })} />;
  else if (view.k === 's3')
    body = (
      <Suspense fallback={<p className="card text-center text-xl font-bold text-slate-600">Denemeler açılıyor…</p>}>
        <BilsemSinif3 set={view.set} onBack={() => setView({ k: 'hub' })} />
      </Suspense>
    );
  else if (view.k === 'cat') body = <CategoryView cat={view.cat} onBack={() => setView({ k: 'hub' })} onStart={(lv) => startPractice(view.cat, lv)} />;
  else if (view.k === 'quiz')
    body = (
      <Quiz
        key={view.qs.length + (view.mode === 'exam' ? view.kind : `${view.cat}${view.level}`) + view.qs[0].prompt}
        qs={view.qs}
        exam={view.mode === 'exam' ? EXAMS[view.kind].seconds : 0}
        title={view.mode === 'exam' ? EXAMS[view.kind].title : `${CATEGORIES.find((c) => c.id === view.cat)!.title} · ${LEVEL_NAMES[view.level - 1]}`}
        onExit={() => setView(view.mode === 'exam' ? { k: 'hub' } : { k: 'cat', cat: view.cat })}
        onDone={(picks) => setView({ ...view, k: 'result', picks } as View)}
      />
    );
  else
    body = (
      <Result
        view={view}
        onHub={() => setView({ k: 'hub' })}
        onCat={(cat) => setView({ k: 'cat', cat })}
        onPractice={startPractice}
        onExam={startExam}
      />
    );

  return (
    <>
      <TopBar title="BİLSEM Hazırlık" emoji="🧠" instruction={INTRO} color="#4f46e5" />
      <div className="page space-y-4" data-bilsem>
        {body}
      </div>
    </>
  );
}

// ------------------------------------------------------------------ ANA SAYFA
function Hub({ onCat, onExam, onS3 }: { onCat: (c: Category) => void; onExam: (k: ExamKind) => void; onS3: (set: S3Set) => void }) {
  const { progress } = useApp();
  const b = progress.extra.bilsem;
  const [info, setInfo] = useState(false);
  const passed = CATEGORIES.reduce((a, c) => a + (b.levels[c.id] ?? []).filter((v) => v > 0).length, 0);
  const total = CATEGORIES.length * LEVELS;
  return (
    <>
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 p-5 text-white shadow-xl sm:p-7" data-bilsem-hero>
        <BrainPattern />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="grid h-24 w-24 shrink-0 place-items-center rounded-[1.75rem] bg-white/15 text-6xl ring-4 ring-white/30 backdrop-blur">🧠</div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold tracking-widest text-white/80">1. SINIF · GENEL ZİHİNSEL YETENEK</p>
            <h2 className="text-3xl font-bold sm:text-4xl">BİLSEM’e Hazırım!</h2>
            <p className="mt-1 text-white/90">{CATEGORIES.length} soru türü · 5 zorluk seviyesi · her seferinde yeni sorular</p>
            <div className="mt-3 h-4 overflow-hidden rounded-full bg-white/20 ring-1 ring-white/40" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={passed} aria-label="Geçilen seviye">
              <div className="h-full rounded-full bg-gradient-to-r from-amber-300 to-yellow-200 transition-[width] duration-700" style={{ width: `${Math.max(3, (passed / total) * 100)}%` }} />
            </div>
            <p className="mt-1 text-sm font-bold text-white/85">
              {passed}/{total} seviye geçildi
            </p>
          </div>
        </div>
        <div className="relative mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            ['✅', 'Doğru cevap', b.correct],
            ['📝', 'Deneme', b.exams],
            ['🎯', 'Mini en iyi', b.bestMini ? `%${b.bestMini}` : '—'],
            ['🏆', 'Büyük en iyi', b.bestBuyuk ? `%${b.bestBuyuk}` : '—'],
          ].map(([e, l, v]) => (
            <div key={l as string} className="rounded-2xl bg-white/15 px-3 py-2 text-center ring-1 ring-white/25 backdrop-blur">
              <p className="text-2xl font-bold">
                {e} {v}
              </p>
              <p className="text-xs font-bold text-white/85">{l}</p>
            </div>
          ))}
        </div>
      </section>

      <section aria-label="Deneme sınavları" className="grid gap-3 sm:grid-cols-2">
        {(Object.keys(EXAMS) as ExamKind[]).map((k) => {
          const e = EXAMS[k];
          const best = k === 'mini' ? b.bestMini : b.bestBuyuk;
          return (
            <button
              key={k}
              data-exam={k}
              onClick={() => {
                sfx.click();
                onExam(k);
              }}
              className={`group relative flex items-center gap-4 overflow-hidden rounded-[1.75rem] p-4 text-left text-white shadow-lg transition active:scale-[0.98] ${
                k === 'mini' ? 'bg-gradient-to-br from-sky-500 to-indigo-600' : 'bg-gradient-to-br from-amber-500 to-rose-600'
              }`}
            >
              <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-white/20 text-4xl ring-2 ring-white/40">{k === 'mini' ? '📝' : '🏆'}</span>
              <span className="min-w-0 flex-1">
                <span className="block text-2xl font-bold">{e.title}</span>
                <span className="block text-sm font-bold text-white/90">{e.desc}</span>
                <span className="mt-1 flex flex-wrap gap-1 text-xs font-bold">
                  <span className="rounded-full bg-white/25 px-2 py-0.5">
                    <Clock size={12} className="inline" /> soru başına {e.seconds} sn
                  </span>
                  <span className="rounded-full bg-white/25 px-2 py-0.5">en iyi: {best ? `%${best}` : '—'}</span>
                </span>
              </span>
              <Play className="shrink-0 transition group-hover:translate-x-1" size={30} />
            </button>
          );
        })}
      </section>

      {(
        [
          { set: 's12', emoji: '🖍️', title: '1. ve 2. Sınıf Denemeleri', desc: '5 deneme · 94 soru · sesli okuma ve açıklamalı çözüm', ids: S12_IDS, renk: 'from-orange-500 to-rose-600' },
          { set: 's3', emoji: '🎒', title: '3. Sınıf Denemeleri', desc: '5 karışık deneme · 250 soru · açıklamalı çözüm', ids: S3_IDS, renk: 'from-emerald-600 to-teal-700' },
        ] as const
      ).map((g) => (
        <button
          key={g.set}
          data-s3-entry={g.set}
          onClick={() => {
            sfx.click();
            onS3(g.set);
            window.scrollTo(0, 0);
          }}
          className={`flex w-full items-center gap-4 rounded-[1.75rem] bg-gradient-to-br ${g.renk} p-4 text-left text-white shadow-lg transition active:scale-[0.98]`}
        >
          <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-white/20 text-4xl ring-2 ring-white/40">{g.emoji}</span>
          <span className="min-w-0 flex-1">
            <span className="block text-2xl font-bold">{g.title}</span>
            <span className="block text-sm font-bold text-white/90">{g.desc}</span>
            <span className="mt-1 inline-block rounded-full bg-white/25 px-2 py-0.5 text-xs font-bold">
              {g.ids.filter((id) => b.s3.best[id] !== undefined).length}/{g.ids.length} deneme bitti
            </span>
          </span>
          <Play className="shrink-0" size={30} />
        </button>
      ))}

      <h2 className="pt-1 text-2xl font-bold text-indigo-900">🧩 Soru Türleri</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {CATEGORIES.map((c) => {
          const lv = b.levels[c.id] ?? [];
          const done = lv.filter((v) => v > 0).length;
          return (
            <button
              key={c.id}
              data-cat={c.id}
              onClick={() => {
                sfx.click();
                onCat(c.id);
              }}
              className="flex flex-col items-center gap-1 rounded-3xl bg-white p-3 text-center shadow-md ring-2 transition active:scale-95"
              style={{ ['--tw-ring-color' as string]: c.colors[1] }}
            >
              <span className="grid h-14 w-14 place-items-center rounded-2xl text-3xl" style={{ background: c.colors[1] }}>
                {c.emoji}
              </span>
              <span className="text-lg font-bold leading-tight" style={{ color: c.colors[0] }}>
                {c.title}
              </span>
              <span className="text-xs text-slate-500">{c.desc}</span>
              <span className="mt-1 flex gap-1" aria-label={`${done} / ${LEVELS} seviye`}>
                {Array.from({ length: LEVELS }, (_, i) => (
                  <span key={i} className="h-2.5 w-5 rounded-full" style={{ background: (lv[i] ?? 0) > 0 ? c.colors[0] : '#e2e8f0' }} />
                ))}
              </span>
            </button>
          );
        })}
      </div>

      <section className="card !p-4">
        <button onClick={() => setInfo((v) => !v)} className="flex w-full items-center justify-between text-left text-lg font-bold text-slate-700" aria-expanded={info}>
          👪 Büyükler için: BİLSEM tanılaması hakkında
          <ChevronDown className={`transition ${info ? 'rotate-180' : ''}`} />
        </button>
        {info && (
          <div className="mt-3 space-y-2 text-slate-600" data-bilsem-info>
            <p>
              Bilim ve Sanat Merkezleri (BİLSEM) öğrenci tanılaması ilkokul <b>1, 2 ve 3. sınıf</b> öğrencileri için yapılır; genel zihinsel, resim ve müzik
              alanları vardır. Öğretmenin aday gösterdiği öğrenciler önce <b>tablet üzerinden grup tarama</b> uygulamasına girer; başarılı olanlar bireysel
              değerlendirmeye çağrılır.
            </p>
            <p>
              Grup taramada sorular çoğunlukla okuma gerektirmeyen, <b>sesli yönergeli şekil soruları</b>dır: örüntü ve matris tamamlama, farklı olanı bulma,
              şekiller arası ilişki, sayma, uzamsal düşünme (küp, ayna, döndürme), parça-bütün ve dikkat-hafıza.
            </p>
            <p>
              Bu bölümdeki sorular bu soru türlerine benzeyen <b>özgün alıştırmalardır</b>; resmî sınav soruları değildir. Soru sayısı, süre ve takvim her yıl
              MEB’in yayımladığı <i>BİLSEM Öğrenci Tanılama ve Yerleştirme Kılavuzu</i>’nda duyurulur; güncel bilgiyi oradan ve okulunuzdan alın.
            </p>
            <p>
              <b>Sınıf Denemeleri</b> (1. ve 2. sınıf, 3. sınıf), derlenmiş örnek sorulardan uyarlanmıştır; bunlar da resmî ya da çıkmış sınav soruları
              değildir.
            </p>
            <div className="rounded-2xl bg-amber-50 p-3 ring-2 ring-amber-200" data-bilsem-note>
              <p className="font-bold text-amber-800">⚠️ “Çıkmış sorular” hakkında</p>
              <p>
                1. sınıf BİLSEM grup taraması tablette yapılır ve <b>MEB bu sınavın sorularını yayımlamaz</b>. MEB’in yayımladığı son soru kitapçıkları (2015)
                2, 3 ve 4. sınıflar içindir; 1. sınıf kitapçığı hiç yayımlanmamıştır. İnternette “1. sınıf çıkmış sorular” diye paylaşılan ya da satılan
                dosyalar resmî değildir; yayınevlerinin hazırladığı benzer sorulardır.
              </p>
              <p className="mt-1">
                Resmî kaynak: MEB’in uygulama mağazalarındaki <b>“Örnek Tablet Soruları (Bilsem Demo)”</b> uygulaması. Sınav ekranını, sesli yönergeyi ve soru
                biçimini gösterir; sınavdan önce çocuğunuzla bir kez denemeniz, sınav günü ekranın yabancı gelmemesini sağlar.
              </p>
            </div>
            <p>Öneri: Günde 1–2 çalışma seti yeterlidir. Çocuğu yarıştırmadan, keyifle ve kısa oturumlarla çalışın; yanlışlarda açıklamayı birlikte okuyun.</p>
          </div>
        )}
      </section>
    </>
  );
}

function BrainPattern() {
  return (
    <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-15" aria-hidden>
      <defs>
        <pattern id="bz-dots" width="34" height="34" patternUnits="userSpaceOnUse">
          <circle cx="5" cy="5" r="2.5" fill="#fff" />
          <path d="M17 12 l6 10 h-12 Z" fill="none" stroke="#fff" strokeWidth="1.6" />
          <rect x="24" y="24" width="7" height="7" fill="none" stroke="#fff" strokeWidth="1.6" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#bz-dots)" />
    </svg>
  );
}

// ------------------------------------------------------------------ TÜR SAYFASI
function CategoryView({ cat, onBack, onStart }: { cat: Category; onBack: () => void; onStart: (level: number) => void }) {
  const { progress } = useApp();
  const c = CATEGORIES.find((x) => x.id === cat)!;
  const lv = progress.extra.bilsem.levels[cat] ?? [];
  const firstOpen = lv.findIndex((v) => !v);
  const unlockedUpTo = firstOpen === -1 ? lv.length + 1 : firstOpen + 1;
  useEffect(() => {
    const t = setTimeout(() => void speak(`${c.title}. ${c.desc} İpucu: ${TIPS[cat]}`), 300);
    return () => {
      clearTimeout(t);
      stopSpeaking();
    };
  }, [c, cat]);
  return (
    <div className="space-y-4" data-cat-view={cat}>
      <div className="flex flex-wrap items-center gap-3">
        <button onClick={onBack} className="btn-secondary !px-3 !py-2 !text-base">
          <ArrowLeft size={20} /> BİLSEM
        </button>
        <h2 className="flex flex-1 items-center gap-2 text-2xl font-bold" style={{ color: c.colors[0] }}>
          <span className="grid h-11 w-11 place-items-center rounded-xl text-2xl" style={{ background: c.colors[1] }}>
            {c.emoji}
          </span>
          {c.title}
        </h2>
      </div>
      <p className="rounded-2xl px-4 py-3 text-lg text-slate-700 ring-2" style={{ background: c.colors[1], ['--tw-ring-color' as string]: c.colors[0] }}>
        💡 <b>İpucu:</b> {TIPS[cat]}
      </p>
      <div className="grid gap-3 sm:grid-cols-5">
        {Array.from({ length: LEVELS }, (_, i) => {
          const level = i + 1;
          const stars = lv[i] ?? 0;
          const open = level <= unlockedUpTo;
          return (
            <button
              key={level}
              data-level={level}
              disabled={!open}
              onClick={() => {
                sfx.click();
                onStart(level);
              }}
              className={`flex items-center gap-3 rounded-3xl p-4 text-left shadow-md transition active:scale-95 sm:flex-col sm:text-center ${open ? 'bg-white ring-2' : 'bg-slate-100 text-slate-400'}`}
              style={open ? { ['--tw-ring-color' as string]: c.colors[0] } : undefined}
            >
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-2xl font-bold text-white" style={{ background: open ? c.colors[0] : '#cbd5e1' }}>
                {open ? level : <Lock />}
              </span>
              <span className="flex-1">
                <span className="block text-xl font-bold">{LEVEL_NAMES[i]}</span>
                <span className="block text-sm text-slate-500">{PRACTICE_COUNT} soru</span>
              </span>
              <span className="text-2xl tracking-tight" aria-label={`${stars} yıldız`}>
                {[1, 2, 3].map((s) => (
                  <span key={s} className={s <= stars ? '' : 'opacity-25 grayscale'}>
                    ⭐
                  </span>
                ))}
              </span>
            </button>
          );
        })}
      </div>
      <p className="text-center text-sm text-slate-500">Bir seviyeyi geçmek için 8 sorudan en az 5’ini doğru yap. İlk geçişte +2 ⭐, hepsini doğru yaparsan +1 ⭐ daha.</p>
    </div>
  );
}

// ------------------------------------------------------------------ SORU AKIŞI
const LETTERS = ['A', 'B', 'C', 'D'];

function Quiz({ qs, exam, title, onExit, onDone }: { qs: Question[]; exam: number; title: string; onExit: () => void; onDone: (picks: number[]) => void }) {
  const [i, setI] = useState(0);
  const [picks, setPicks] = useState<number[]>([]);
  const [pick, setPick] = useState<number | null>(null);
  const q = qs[i];
  const isMemory = q.stem.k === 'memory';
  const [phase, setPhase] = useState<'show' | 'ask'>(isMemory ? 'show' : 'ask');
  const [left, setLeft] = useState(isMemory && q.stem.k === 'memory' ? q.stem.seconds : exam);
  const practice = !exam;
  const correctSoFar = picks.filter((p, k) => p === qs[k].answer).length;

  const sayPrompt = (qq: Question, ph: 'show' | 'ask') => {
    if (qq.stem.k === 'memory') void speak(ph === 'show' ? 'Resimlere iyi bak ve aklında tut!' : qq.prompt.includes('GÖRMEDİN') ? 'Hangisini görmedin?' : 'Hangisini gördün?');
    else void speak(qq.prompt);
  };

  // her yeni soruda yönergeyi oku
  useEffect(() => {
    const t = setTimeout(() => sayPrompt(q, phase), 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i, phase]);

  useEffect(() => () => stopSpeaking(), []);

  const next = (chosen: number) => {
    const all = [...picks, chosen];
    if (i + 1 >= qs.length) {
      onDone(all);
      return;
    }
    setPicks(all);
    setPick(null);
    const nq = qs[i + 1];
    const mem = nq.stem.k === 'memory';
    setPhase(mem ? 'show' : 'ask');
    setLeft(mem && nq.stem.k === 'memory' ? nq.stem.seconds : exam);
    setI(i + 1);
  };

  // sayaç: hafıza gösterimi ya da deneme süresi
  useEffect(() => {
    if (phase === 'ask' && !exam) return;
    if (pick !== null) return;
    if (left <= 0) {
      if (phase === 'show') {
        setPhase('ask');
        setLeft(exam);
      } else {
        sfx.wrong();
        next(-1);
      }
      return;
    }
    const t = setTimeout(() => setLeft((v) => v - 1), 1000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left, phase, exam, pick]);

  const choose = (k: number) => {
    if (pick !== null || phase !== 'ask') return;
    setPick(k);
    if (practice) {
      if (k === q.answer) {
        sfx.correct();
        void speak(pickPraise());
      } else {
        sfx.wrong();
        void speak(`Olmadı. Doğru cevap ${LETTERS[q.answer]}. ${q.explain}`);
      }
    } else {
      sfx.click();
      setTimeout(() => next(k), 450);
    }
  };

  const shownCorrect = practice && pick !== null;
  const totalSec = phase === 'show' && q.stem.k === 'memory' ? q.stem.seconds : exam;

  return (
    <div className="space-y-3" data-quiz data-q={i} data-cat={q.cat} data-level={q.level}>
      <div className="flex flex-wrap items-center gap-2">
        <button onClick={onExit} className="btn-secondary !px-3 !py-2 !text-base">
          <ArrowLeft size={20} /> Çık
        </button>
        <h2 className="min-w-0 flex-1 truncate text-xl font-bold text-indigo-900">{title}</h2>
        {practice && <span className="rounded-full bg-emerald-100 px-3 py-1 font-bold text-emerald-700">✅ {correctSoFar}</span>}
        <span className="rounded-full bg-white px-3 py-1 font-bold text-indigo-700 shadow" data-progress>
          {i + 1}/{qs.length}
        </span>
      </div>
      <div className="flex gap-1" aria-hidden>
        {qs.map((_, k) => (
          <span
            key={k}
            className={`h-2 flex-1 rounded-full ${k < i ? (practice ? (picks[k] === qs[k].answer ? 'bg-emerald-400' : 'bg-rose-400') : 'bg-indigo-400') : k === i ? 'bg-amber-400' : 'bg-slate-200'}`}
          />
        ))}
      </div>

      <section className="card space-y-4 !p-4 sm:!p-6">
        <div className="flex items-start gap-3">
          <button
            onClick={() => sayPrompt(q, phase)}
            className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-indigo-500 text-white shadow-[0_4px_0_#3730a3] active:translate-y-0.5"
            aria-label="Soruyu tekrar dinle"
          >
            <Volume2 />
          </button>
          <p className="flex-1 text-xl font-bold leading-snug text-slate-800 sm:text-2xl" data-prompt>
            {isMemory && phase === 'show' ? 'Resimlere iyi bak ve aklında tut!' : isMemory ? (q.prompt.includes('GÖRMEDİN') ? 'Hangisini GÖRMEDİN?' : 'Hangisini gördün?') : q.prompt}
          </p>
          {totalSec > 0 && pick === null && (
            <span className={`flex shrink-0 items-center gap-1 rounded-full px-3 py-1 text-lg font-bold ${left <= 5 ? 'animate-pulse bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-600'}`} data-timer>
              <Clock size={18} /> {left}
            </span>
          )}
        </div>
        {totalSec > 0 && pick === null && (
          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-gradient-to-r from-indigo-400 to-violet-500 transition-[width] duration-1000 ease-linear" style={{ width: `${(left / totalSec) * 100}%` }} />
          </div>
        )}

        <StemView stem={q.stem} hideMemory={phase === 'ask'} />

        {phase === 'ask' && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4" role="group" aria-label="Seçenekler">
            {q.options.map((o, k) => {
              const isAns = k === q.answer;
              const state = !shownCorrect ? (pick === k ? 'picked' : '') : isAns ? 'right' : pick === k ? 'wrong' : 'dim';
              return (
                <button
                  key={k}
                  data-option={k}
                  onClick={() => choose(k)}
                  aria-label={`Seçenek ${LETTERS[k]}`}
                  className={`relative rounded-3xl p-2 pt-7 shadow-md ring-4 transition active:scale-95 ${
                    state === 'right'
                      ? 'bg-emerald-50 ring-emerald-400'
                      : state === 'wrong'
                        ? 'animate-wiggle bg-rose-50 ring-rose-400'
                        : state === 'picked'
                          ? 'bg-indigo-50 ring-indigo-400'
                          : state === 'dim'
                            ? 'bg-white opacity-50 ring-transparent'
                            : 'bg-white ring-transparent hover:ring-indigo-200'
                  }`}
                >
                  <span
                    className={`absolute left-2 top-2 grid h-7 w-7 place-items-center rounded-full text-sm font-bold text-white ${
                      state === 'right' ? 'bg-emerald-500' : state === 'wrong' ? 'bg-rose-500' : 'bg-indigo-500'
                    }`}
                  >
                    {state === 'right' ? '✓' : state === 'wrong' ? '✗' : LETTERS[k]}
                  </span>
                  <span className="mx-auto block aspect-square w-full max-w-[8rem]">
                    <CellView cell={o} />
                  </span>
                </button>
              );
            })}
          </div>
        )}
        {phase === 'show' && (
          <p className="text-center text-lg font-bold text-fuchsia-700" data-memory-wait>
            👀 {left} saniye sonra resimler kapanacak…
          </p>
        )}

        {shownCorrect && (
          <div className={`flex flex-col items-center gap-3 rounded-2xl p-3 sm:flex-row ${pick === q.answer ? 'bg-emerald-50' : 'bg-amber-50'}`} data-feedback>
            <p className="flex-1 text-lg font-bold text-slate-700">
              {pick === q.answer ? '🎉 Doğru! ' : `💡 Doğru cevap ${LETTERS[q.answer]}. `}
              <span className="font-normal">{q.explain}</span>
            </p>
            <button onClick={() => next(pick!)} className="btn-primary !bg-indigo-600 !py-2 !shadow-[0_5px_0_#3730a3]" data-next autoFocus>
              {i + 1 >= qs.length ? 'Sonucu gör' : 'Sonraki ▶'}
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

const PRAISE = ['Harika!', 'Süpersin!', 'Aferin, doğru!', 'Çok güzel düşündün!', 'Bravo!'];
const pickPraise = () => PRAISE[Math.floor(Math.random() * PRAISE.length)];

// ------------------------------------------------------------------ SONUÇ
function Result({
  view,
  onHub,
  onCat,
  onPractice,
  onExam,
}: {
  view: Extract<View, { k: 'result' }>;
  onHub: () => void;
  onCat: (c: Category) => void;
  onPractice: (c: Category, level: number) => void;
  onExam: (k: ExamKind) => void;
}) {
  const { completeBilsemPractice, completeBilsemExam } = useApp();
  const { qs, picks } = view;
  const correct = picks.filter((p, k) => p === qs[k].answer).length;
  const pct = Math.round((correct / qs.length) * 100);
  const [gain, setGain] = useState<number | null>(null);
  const [review, setReview] = useState(false);
  const saved = useRef(false);
  const stars = view.mode === 'practice' ? practiceStars(correct) : 0;

  useEffect(() => {
    if (saved.current) return;
    saved.current = true;
    const g = view.mode === 'practice' ? completeBilsemPractice(view.cat, view.level, correct, qs.length) : completeBilsemExam(view.kind, correct, qs.length);
    setGain(g);
    const good = view.mode === 'practice' ? stars > 0 : pct >= 60;
    if (good) {
      sfx.win();
      void confetti({ particleCount: 120, spread: 110, startVelocity: 30, origin: { y: 0.5 }, zIndex: 70, colors: ['#6366f1', '#a855f7', '#f59e0b', '#22c55e', '#ec4899'] });
    }
    void speak(
      view.mode === 'practice'
        ? stars > 0
          ? `Tebrikler! ${qs.length} sorudan ${correct} doğru. ${stars} yıldız aldın.`
          : `${qs.length} sorudan ${correct} doğru. Biraz daha çalışalım, bir dahakine geçeceksin!`
        : `Deneme bitti. ${qs.length} sorudan ${correct} doğru yaptın. Başarın yüzde ${pct}.`,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const byCat = useMemo(() => {
    const m = new Map<Category, { ok: number; all: number }>();
    qs.forEach((q, k) => {
      const v = m.get(q.cat) ?? { ok: 0, all: 0 };
      v.all++;
      if (picks[k] === q.answer) v.ok++;
      m.set(q.cat, v);
    });
    return m;
  }, [qs, picks]);
  const wrong = qs.map((q, k) => ({ q, pick: picks[k] })).filter((x) => x.pick !== x.q.answer);
  const msg = pct >= 90 ? 'Muhteşem! Zihnin ışıl ışıl! 🌟' : pct >= 75 ? 'Çok iyi! Biraz daha pratikle zirvedesin. 💪' : pct >= 50 ? 'İyi gidiyorsun! Zorlandığın türlere çalışalım. 📚' : 'Her deneme seni güçlendirir. Kolay seviyelerden tekrar edelim! 🌱';

  return (
    <div className="space-y-4" data-result>
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-indigo-600 to-violet-700 p-6 text-center text-white shadow-xl">
        <BrainPattern />
        <div className="relative">
          <p className="text-sm font-bold tracking-widest text-white/80">
            {view.mode === 'exam' ? EXAMS[view.kind].title.toLocaleUpperCase('tr') : `${CATEGORIES.find((c) => c.id === view.cat)!.title.toLocaleUpperCase('tr')} · ${LEVEL_NAMES[view.level - 1].toLocaleUpperCase('tr')}`}
          </p>
          <div className="mx-auto my-3 grid h-36 w-36 place-items-center rounded-full bg-white/15 ring-8 ring-white/25" style={{ background: `conic-gradient(#fcd34d ${pct * 3.6}deg, rgb(255 255 255 / 0.15) 0)` }}>
            <div className="grid h-28 w-28 place-items-center rounded-full bg-indigo-700">
              <span className="text-4xl font-bold" data-score>
                {correct}/{qs.length}
              </span>
            </div>
          </div>
          {view.mode === 'practice' ? (
            <p className="text-4xl" aria-label={`${stars} yıldız`}>
              {[1, 2, 3].map((s) => (
                <span key={s} className={s <= stars ? '' : 'opacity-30 grayscale'}>
                  ⭐
                </span>
              ))}
            </p>
          ) : (
            <p className="text-3xl font-bold">%{pct}</p>
          )}
          <p className="mt-2 text-lg font-bold">{view.mode === 'practice' && !stars ? 'Geçmek için en az 5 doğru gerekiyor. Tekrar dene!' : msg}</p>
          {gain !== null && gain > 0 && <p className="mx-auto mt-2 w-fit rounded-full bg-amber-300 px-5 py-1.5 text-2xl font-bold text-amber-900">⭐ +{gain}</p>}
        </div>
      </section>

      {view.mode === 'exam' && (
        <section className="card !p-4" aria-label="Türlere göre sonuç" data-by-cat>
          <h3 className="mb-3 text-xl font-bold text-indigo-900">📊 Türlere göre başarı</h3>
          <div className="grid gap-2 sm:grid-cols-2">
            {CATEGORIES.filter((c) => byCat.has(c.id)).map((c) => {
              const v = byCat.get(c.id)!;
              const p = v.ok / v.all;
              return (
                <button key={c.id} onClick={() => onCat(c.id)} className="flex items-center gap-2 rounded-2xl p-1 text-left hover:bg-slate-50">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-xl" style={{ background: c.colors[1] }}>
                    {c.emoji}
                  </span>
                  <span className="w-28 shrink-0 text-sm font-bold text-slate-700">{c.title}</span>
                  <span className="h-4 flex-1 overflow-hidden rounded-full bg-slate-100">
                    <span className="block h-full rounded-full" style={{ width: `${Math.max(4, p * 100)}%`, background: p >= 0.75 ? '#22c55e' : p >= 0.5 ? '#f59e0b' : '#f43f5e' }} />
                  </span>
                  <span className="w-10 text-right text-sm font-bold text-slate-600">
                    {v.ok}/{v.all}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-sm text-slate-500">Bir türe dokunarak o türde çalışma setlerine geçebilirsin.</p>
        </section>
      )}

      <div className="flex flex-wrap justify-center gap-2">
        {view.mode === 'practice' ? (
          <>
            <button onClick={() => onPractice(view.cat, view.level)} className="btn-secondary">
              <RotateCcw /> Yeni sorularla tekrar
            </button>
            {stars > 0 && view.level < LEVELS && (
              <button onClick={() => onPractice(view.cat, view.level + 1)} className="btn-primary !bg-indigo-600 !shadow-[0_5px_0_#3730a3]" data-next-level>
                {LEVEL_NAMES[view.level]} seviye ▶
              </button>
            )}
            <button onClick={() => onCat(view.cat)} className="btn-secondary">
              Seviyeler
            </button>
          </>
        ) : (
          <>
            <button onClick={() => onExam(view.kind)} className="btn-secondary">
              <RotateCcw /> Yeni deneme
            </button>
            <button onClick={onHub} className="btn-primary !bg-indigo-600 !shadow-[0_5px_0_#3730a3]">
              BİLSEM ana sayfa
            </button>
          </>
        )}
      </div>

      {wrong.length > 0 && (
        <section className="card !p-4">
          <button onClick={() => setReview((v) => !v)} className="flex w-full items-center justify-between text-left text-lg font-bold text-slate-700" aria-expanded={review} data-review-toggle>
            🔍 Yanlışlarımı incele ({wrong.length})
            <ChevronDown className={`transition ${review ? 'rotate-180' : ''}`} />
          </button>
          {review && (
            <div className="mt-3 space-y-4">
              {wrong.map(({ q, pick }, k) => (
                <div key={k} className="space-y-3 rounded-2xl bg-slate-50 p-3 ring-1 ring-slate-200" data-review>
                  <p className="font-bold text-slate-700">
                    {CATEGORIES.find((c) => c.id === q.cat)!.emoji} {q.prompt}
                  </p>
                  <div className="pointer-events-none origin-top scale-[0.85]">
                    <StemView stem={q.stem} />
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    {pick >= 0 && (
                      <div className="text-center">
                        <div className="mx-auto h-20 w-20 rounded-2xl bg-rose-50 p-1 ring-4 ring-rose-300">
                          <CellView cell={q.options[pick]} />
                        </div>
                        <span className="text-xs font-bold text-rose-600">Senin cevabın</span>
                      </div>
                    )}
                    {pick < 0 && <span className="rounded-full bg-slate-200 px-3 py-1 text-sm font-bold text-slate-600">⏰ Süre doldu</span>}
                    <div className="text-center">
                      <div className="mx-auto h-20 w-20 rounded-2xl bg-emerald-50 p-1 ring-4 ring-emerald-400">
                        <CellView cell={q.options[q.answer]} />
                      </div>
                      <span className="text-xs font-bold text-emerald-700">Doğru cevap</span>
                    </div>
                  </div>
                  <p className="text-center text-slate-600">💡 {q.explain}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
