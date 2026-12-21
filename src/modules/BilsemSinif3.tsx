import confetti from 'canvas-confetti';
import { ArrowLeft, ArrowRight, ChevronDown, RotateCcw, Volume2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { S3CellView, S3StemView } from '../components/Sinif3Figures';
import { useApp } from '../context/AppContext';
import { S12_LIST, s12Exams } from '../data/sinif12/index';
import { S3_LETTERS, S3_LIST, S3_TOPICS, describeCell, s3Exams, type S3Exam, type S3Question } from '../lib/sinif3';
import { sfx } from '../lib/sfx';
import { speak, stopSpeaking } from '../lib/speech';

/**
 * SINIF DENEMELERİ — 1. ve 2. sınıf (5 deneme, 94 soru) ile 3. sınıf (5 deneme × 50 soru); ekranlar ortaktır.
 * Sınav: cevaplar sonda görülür, sorular arasında gezilebilir. Öğrenerek çöz: her sorudan sonra açıklama.
 * Yarım kalan deneme kaydedilir; süre sınırı yoktur.
 */

type Mode = 'sinav' | 'ogren';
type View = { k: 'list' } | { k: 'solve'; exam: S3Exam; mode: Mode; picks: number[] } | { k: 'result'; exam: S3Exam; mode: Mode; picks: number[] };

const SETS = {
  s12: {
    title: '🖍️ 1. ve 2. Sınıf Denemeleri',
    kisa: '1. ve 2. Sınıf',
    intro: '5 deneme, toplam 94 soru. Hoparlöre basınca soru okunur. Süre yok; istediğin yerde bırakıp sonra devam edebilirsin.',
    list: S12_LIST,
    exams: s12Exams,
  },
  s3: {
    title: '🎒 3. Sınıf Denemeleri',
    kisa: '3. Sınıf',
    intro: '5 karışık deneme, her birinde 50 soru. Süre yok; istediğin yerde bırakıp sonra devam edebilirsin.',
    list: S3_LIST,
    exams: s3Exams,
  },
};
export type S3Set = keyof typeof SETS;

const COLORS = ['from-sky-500 to-indigo-600', 'from-emerald-500 to-teal-700', 'from-amber-500 to-orange-600', 'from-fuchsia-500 to-purple-700', 'from-rose-500 to-pink-700'];
/** Sesli okumada simge kalmasın */
const say = (q: S3Question) => void speak(q.prompt.replace(/×/g, ' çarpı ').replace(/−/g, ' eksi ').replace(/°/g, ' derece'));

export function BilsemSinif3({ set, onBack }: { set: S3Set; onBack: () => void }) {
  const grup = SETS[set];
  const { progress, saveS3Draft } = useApp();
  const [view, setView] = useState<View>({ k: 'list' });
  const s3 = progress.extra.bilsem.s3;

  /** Yarım kalmışsa kaldığı yerden, değilse baştan açar */
  const open = (id: string, mode: Mode) => {
    const exam = grup.exams().find((e) => e.id === id)!;
    const d = s3.drafts[`${id}:${mode}`] ?? [];
    sfx.click();
    setView({ k: 'solve', exam, mode, picks: exam.qs.map((q, i) => (d[i] >= 0 && d[i] < q.options.length ? d[i] : -1)) });
    window.scrollTo(0, 0);
  };

  if (view.k === 'solve')
    return (
      <Solve
        key={view.exam.id + view.mode}
        exam={view.exam}
        mode={view.mode}
        initial={view.picks}
        onExit={() => setView({ k: 'list' })}
        onDone={(picks) => {
          setView({ ...view, k: 'result', picks });
          window.scrollTo(0, 0);
        }}
      />
    );
  if (view.k === 'result') return <Result kisa={grup.kisa} exam={view.exam} mode={view.mode} picks={view.picks} onList={() => setView({ k: 'list' })} onAgain={() => open(view.exam.id, view.mode)} />;

  const answeredIn = (id: string, mode: Mode) => (s3.drafts[`${id}:${mode}`] ?? []).filter((p) => p >= 0).length;
  return (
    <div className="space-y-4" data-s3-list={set}>
      <div className="flex flex-wrap items-center gap-3">
        <button onClick={onBack} className="btn-secondary !px-3 !py-2 !text-base">
          <ArrowLeft size={20} /> BİLSEM
        </button>
        <h2 className="text-2xl font-bold text-indigo-900">{grup.title}</h2>
      </div>
      <p className="rounded-2xl bg-indigo-50 px-4 py-3 text-lg text-slate-700 ring-2 ring-indigo-200">
        {grup.intro}
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        {grup.list.map((e, i) => {
          const best = s3.best[e.id];
          return (
            <section key={e.id} className={`rounded-[1.75rem] bg-gradient-to-br ${COLORS[i]} p-4 text-white shadow-lg`} data-s3-exam={e.id}>
              <div className="flex items-start gap-3">
                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white/20 text-3xl font-bold ring-2 ring-white/40">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <h3 className="text-2xl font-bold">{e.title}</h3>
                  <p className="font-bold text-white/90">{e.desc}</p>
                  <p className="text-sm font-bold text-white/90">
                    {e.count} soru · en iyi: {best === undefined ? '—' : `%${best}`}
                  </p>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {(['sinav', 'ogren'] as Mode[]).map((mode) => {
                  const n = answeredIn(e.id, mode);
                  return (
                    <div key={mode} className="text-center">
                      <button
                        onClick={() => open(e.id, mode)}
                        className={`w-full rounded-2xl px-2 py-2.5 text-lg font-bold leading-tight active:scale-95 ${mode === 'sinav' ? 'bg-white text-slate-800 shadow' : 'bg-white/20 ring-2 ring-white/60'}`}
                        data-s3-start={mode}
                      >
                        {mode === 'sinav' ? '📝 Sınav' : '💡 Öğrenerek çöz'}
                        {n > 0 && (
                          <span className="block text-sm">
                            Devam et ({n}/{e.count})
                          </span>
                        )}
                      </button>
                      {n > 0 && (
                        <button onClick={() => saveS3Draft(e.id, mode, null)} className="mt-1 px-2 py-1 text-sm font-bold text-white underline" data-s3-restart={mode}>
                          Cevapları sil
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
      <p className="text-center text-sm text-slate-500">
        <b>Sınav:</b> sonuçlar en sonda. Her 5 doğru +1 ⭐, ilk kez %80 ve üstü +5 ⭐; tekrar çözünce yalnız rekorunu geçersen yıldız gelir. <b>Öğrenerek çöz:</b> her sorudan sonra açıklama; hepsini ilk kez cevaplayınca +3 ⭐. Bunlar resmî sınav soruları değildir.
      </p>
    </div>
  );
}

function Solve({ exam, mode, initial, onExit, onDone }: { exam: S3Exam; mode: Mode; initial: number[]; onExit: () => void; onDone: (picks: number[]) => void }) {
  const { saveS3Draft } = useApp();
  const learn = mode === 'ogren';
  const total = exam.qs.length;
  const [picks, setPicks] = useState(initial);
  const [i, setI] = useState(() => Math.max(0, initial.findIndex((p) => p < 0)));
  const [palette, setPalette] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const q = exam.qs[i];
  const pick = picks[i];
  const answered = picks.filter((p) => p >= 0).length;
  const shown = learn && pick >= 0;
  const textOpts = q.options.every((o) => o.t === 'yazi');
  // yan yana dizilmiş küçük resimler (şifreler) geniş kutuda gösterilir
  const wideOpts = q.options.every((o) => o.t === 'svg' && o.w / o.h > 2);

  useEffect(() => {
    const t = setTimeout(() => say(q), 300);
    return () => {
      clearTimeout(t);
      stopSpeaking();
    };
  }, [q]);

  const feedback = useRef<HTMLParagraphElement>(null);
  // küçük ekranda açıklama aşağıda kalmasın
  useEffect(() => {
    if (shown) feedback.current?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, [shown, i]);

  const choose = (k: number) => {
    if (shown) return;
    const next = picks.map((p, n) => (n === i ? k : p));
    setPicks(next);
    setConfirm(false);
    saveS3Draft(exam.id, mode, next);
    if (!learn) {
      sfx.click();
      return;
    }
    if (k === q.answer) {
      sfx.correct();
      void speak('Doğru!');
    } else {
      sfx.wrong();
      void speak(`Doğru cevap ${S3_LETTERS[q.answer]}. ${q.explain}`);
    }
  };
  const go = (n: number) => {
    setI(n);
    setPalette(false);
    setConfirm(false);
    window.scrollTo(0, 0);
  };
  const finish = () => {
    if (answered < total && !confirm) {
      setConfirm(true);
      return;
    }
    onDone(picks);
  };

  return (
    <div className="space-y-3" data-s3-solve={exam.id} data-q={q.no}>
      <div className="flex flex-wrap items-center gap-2">
        <button onClick={onExit} className="btn-secondary !px-3 !py-2 !text-base">
          <ArrowLeft size={20} /> Çık
        </button>
        <h2 className="min-w-0 flex-1 truncate text-xl font-bold text-indigo-900">
          {exam.title} {learn ? '💡' : '📝'}
        </h2>
        <button onClick={() => setPalette((v) => !v)} className="flex items-center gap-1 rounded-full bg-white px-3 py-2 font-bold text-indigo-700 shadow" aria-expanded={palette} data-s3-palette>
          Soru {q.no}/{total} <ChevronDown size={18} className={`transition ${palette ? 'rotate-180' : ''}`} />
        </button>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-slate-200" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={answered} aria-label="Cevaplanan soru">
        <div className="h-full rounded-full bg-indigo-500 transition-[width]" style={{ width: `${(answered / total) * 100}%` }} />
      </div>
      {palette && (
        <div className="card grid grid-cols-8 gap-1.5 !p-3 sm:grid-cols-10">
          {exam.qs.map((x, n) => {
            const p = picks[n];
            const tone = p < 0 ? 'bg-slate-100 text-slate-600' : !learn ? 'bg-indigo-500 text-white' : p === x.answer ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white';
            return (
              <button key={n} onClick={() => go(n)} aria-label={`Soru ${n + 1}${p < 0 ? ', boş' : ''}`} className={`aspect-square rounded-xl font-bold ${tone} ${n === i ? 'ring-4 ring-amber-400' : ''}`}>
                {n + 1}
              </button>
            );
          })}
        </div>
      )}

      <section className="card space-y-4 !p-4 sm:!p-6">
        <div className="flex items-start gap-3">
          <button onClick={() => say(q)} className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-indigo-500 text-white shadow-[0_4px_0_#3730a3] active:translate-y-0.5" aria-label="Soruyu dinle">
            <Volume2 />
          </button>
          <p className="flex-1 text-lg font-bold leading-snug text-slate-800 sm:text-2xl" data-prompt>
            {q.no}. {q.prompt}
          </p>
        </div>
        <S3StemView stem={q.stem} />
        <div className={`grid gap-2.5 sm:gap-3 ${wideOpts ? 'grid-cols-1' : textOpts || q.options.length === 4 ? 'grid-cols-2' : 'grid-cols-3'} ${wideOpts ? 'sm:grid-cols-2' : q.options.length === 4 ? 'sm:grid-cols-4' : q.options.length === 5 ? 'sm:grid-cols-5' : 'sm:grid-cols-6'}`} role="group" aria-label="Seçenekler">
          {q.options.map((o, k) => {
            const tone = shown
              ? k === q.answer
                ? 'bg-emerald-50 ring-emerald-400'
                : k === pick
                  ? 'bg-rose-50 ring-rose-400'
                  : 'bg-white opacity-50 ring-transparent'
              : k === pick
                ? 'bg-indigo-50 ring-indigo-500'
                : 'bg-white ring-slate-100 hover:ring-indigo-200';
            return (
              <button
                key={k}
                data-option={k}
                onClick={() => choose(k)}
                aria-pressed={k === pick}
                aria-label={`${S3_LETTERS[k]}: ${describeCell(o)}`}
                className={`relative rounded-3xl p-2 shadow-md ring-4 transition active:scale-95 ${wideOpts ? 'pl-12' : textOpts ? 'pl-11 sm:pl-2 sm:pt-10' : 'pt-9'} ${tone}`}
              >
                <span className={`absolute left-2 top-2 grid h-7 w-7 place-items-center rounded-full text-sm font-bold text-white ${shown && k === q.answer ? 'bg-emerald-500' : shown && k === pick ? 'bg-rose-500' : 'bg-indigo-500'}`}>
                  {S3_LETTERS[k]}
                </span>
                <span className={wideOpts ? 'block h-14' : textOpts ? 'block min-h-12' : 'mx-auto block aspect-square w-full max-w-[7rem]'}>
                  <S3CellView cell={o} />
                </span>
              </button>
            );
          })}
        </div>
        {shown && (
          <p className={`rounded-2xl p-3 text-lg text-slate-700 ${pick === q.answer ? 'bg-emerald-50' : 'bg-amber-50'}`} data-feedback ref={feedback} role="status">
            <b>{pick === q.answer ? '🎉 Doğru! ' : `💡 Doğru cevap ${S3_LETTERS[q.answer]}. `}</b>
            {q.explain}
          </p>
        )}
        <div className="flex items-center justify-between gap-2">
          <button onClick={() => go(i - 1)} disabled={i === 0} className="btn-secondary !px-4 !py-2 !text-base disabled:opacity-40">
            <ArrowLeft size={20} /> Önceki
          </button>
          {i + 1 < total ? (
            <button onClick={() => go(i + 1)} className="btn-primary !bg-indigo-600 !px-5 !py-2 !shadow-[0_5px_0_#3730a3]" data-s3-next>
              {pick < 0 ? 'Boş geç' : 'Sonraki'} <ArrowRight size={20} />
            </button>
          ) : (
            <button onClick={finish} className="btn-primary !bg-emerald-600 !px-5 !py-2 !shadow-[0_5px_0_#065f46]" data-s3-finish>
              {confirm ? 'Evet, bitir' : 'Denemeyi bitir'}
            </button>
          )}
        </div>
        {confirm && (
          <p className="rounded-2xl bg-amber-50 p-3 text-center font-bold text-amber-800" role="alert">
            {total - answered} soru boş. Yukarıdaki soru listesinden boşlara dönebilir ya da yine de bitirebilirsin.
          </p>
        )}
      </section>
      {i + 1 < total && answered === total && (
        <button onClick={finish} className="btn-primary mx-auto !bg-emerald-600 !shadow-[0_5px_0_#065f46]">
          Denemeyi bitir
        </button>
      )}
    </div>
  );
}

function Result({ kisa, exam, mode, picks, onList, onAgain }: { kisa: string; exam: S3Exam; mode: Mode; picks: number[]; onList: () => void; onAgain: () => void }) {
  const { completeS3Exam } = useApp();
  const total = exam.qs.length;
  const correct = picks.filter((p, i) => p === exam.qs[i].answer).length;
  const blank = picks.filter((p) => p < 0).length;
  const pct = Math.round((correct / total) * 100);
  const [gain, setGain] = useState(0);
  const [review, setReview] = useState(false);
  const saved = useRef(false);

  useEffect(() => {
    if (saved.current) return;
    saved.current = true;
    setGain(completeS3Exam(exam.id, mode, correct, blank, total));
    if (pct >= 60) {
      sfx.win();
      void confetti({ particleCount: 120, spread: 110, startVelocity: 30, origin: { y: 0.5 }, zIndex: 70 });
    }
    void speak(`Deneme bitti. ${total} sorudan ${correct} doğru yaptın.`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const wrong = exam.qs.map((q, i) => ({ q, pick: picks[i] })).filter((x) => x.pick !== x.q.answer);
  return (
    <div className="space-y-4" data-s3-result>
      <section className="rounded-[2rem] bg-gradient-to-br from-indigo-600 to-violet-700 p-6 text-center text-white shadow-xl">
        <p className="font-bold text-white/85">
          {kisa} · {exam.title} · {mode === 'sinav' ? 'Sınav' : 'Öğrenerek çöz'}
        </p>
        <p className="mt-2 text-6xl font-bold" data-score>
          {correct}/{total}
        </p>
        <p className="mt-1 text-2xl font-bold">%{pct}</p>
        <p className="mt-2 font-bold text-white/90">
          ✅ {correct} doğru · ❌ {total - correct - blank} yanlış · ⬜ {blank} boş
        </p>
        {gain > 0 && <p className="mx-auto mt-3 w-fit rounded-full bg-amber-300 px-5 py-1.5 text-2xl font-bold text-amber-900">⭐ +{gain}</p>}
        {mode === 'ogren' && <p className="mt-3 text-white/90">Cevapları gördüğün için bu sonuç “en iyi” puanına yazılmaz. Şimdi sınav olarak dene!</p>}
      </section>

      <section className="card !p-4" aria-label="Konulara göre sonuç">
        <h3 className="mb-3 text-xl font-bold text-indigo-900">📊 Konulara göre</h3>
        <div className="grid gap-2 sm:grid-cols-2">
          {S3_TOPICS.map((t) => {
            const idx = exam.qs.flatMap((q, i) => (q.topic === t.id ? [i] : []));
            if (!idx.length) return null;
            const ok = idx.filter((i) => picks[i] === exam.qs[i].answer).length;
            const p = ok / idx.length;
            return (
              <div key={t.id} className="flex items-center gap-2">
                <span className="text-xl">{t.emoji}</span>
                <span className="w-32 shrink-0 text-sm font-bold text-slate-700">{t.title}</span>
                <span className="h-4 flex-1 overflow-hidden rounded-full bg-slate-100">
                  <span className="block h-full rounded-full" style={{ width: `${p * 100}%`, background: p >= 0.75 ? '#22c55e' : p >= 0.5 ? '#f59e0b' : '#f43f5e' }} />
                </span>
                <span className="w-12 text-right text-sm font-bold text-slate-600">
                  {ok}/{idx.length}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      <div className="flex flex-wrap justify-center gap-2">
        <button onClick={onAgain} className="btn-secondary">
          <RotateCcw /> Tekrar çöz
        </button>
        <button onClick={onList} className="btn-primary !bg-indigo-600 !shadow-[0_5px_0_#3730a3]" data-s3-back>
          Denemeler
        </button>
      </div>

      {wrong.length > 0 && (
        <section className="card !p-4">
          <button onClick={() => setReview((v) => !v)} className="flex w-full items-center justify-between text-left text-lg font-bold text-slate-700" aria-expanded={review} data-s3-review>
            🔍 Yanlış ve boşları incele ({wrong.length})
            <ChevronDown className={`transition ${review ? 'rotate-180' : ''}`} />
          </button>
          {review && (
            <div className="mt-3 space-y-4">
              {wrong.map(({ q, pick }) => (
                <div key={q.no} className="space-y-3 rounded-2xl bg-slate-50 p-3 ring-1 ring-slate-200">
                  <p className="font-bold text-slate-700">
                    {q.no}. {q.prompt}
                  </p>
                  <S3StemView stem={q.stem} />
                  <div className="flex flex-wrap items-start justify-center gap-4">
                    {pick >= 0 ? <Answer q={q} k={pick} label="Senin cevabın" ok={false} /> : <span className="self-center rounded-full bg-slate-200 px-3 py-1 text-sm font-bold text-slate-600">Boş</span>}
                    <Answer q={q} k={q.answer} label="Doğru cevap" ok />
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

function Answer({ q, k, label, ok }: { q: S3Question; k: number; label: string; ok: boolean }) {
  return (
    <div className="text-center">
      <div className={`mx-auto h-24 w-24 rounded-2xl p-1 ring-4 ${ok ? 'bg-emerald-50 ring-emerald-400' : 'bg-rose-50 ring-rose-300'}`}>
        <S3CellView cell={q.options[k]} />
      </div>
      <span className={`mt-1 block text-xs font-bold ${ok ? 'text-emerald-700' : 'text-rose-600'}`}>
        {label}: {S3_LETTERS[k]}
      </span>
    </div>
  );
}
