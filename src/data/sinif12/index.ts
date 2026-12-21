import type { Ham } from '../../lib/ciz.ts';
import type { S3Exam } from '../../lib/sinif3.ts';
import { k1 } from './k1.ts';
import { k2 } from './k2.ts';
import { k3 } from './k3.ts';
import { k4 } from './k4.ts';
import { k5 } from './k5.ts';

/** 1. ve 2. SINIF DENEMELERİ — 5 deneme, 94 soru. Cevap anahtarı kaynakta yoktu; cevaplar tek tek çözülerek yazıldı. */
const KAYNAK: { id: string; title: string; desc: string; count: number; qs: () => Ham[] }[] = [
  { id: 'k1', title: 'Deneme 1', desc: 'Karışık sorular', count: 30, qs: k1 },
  { id: 'k2', title: 'Deneme 2', desc: 'Matris, ilişki ve eksik parça', count: 20, qs: k2 },
  { id: 'k3', title: 'Deneme 3', desc: 'Terazi, şifre, gölge ve küpler', count: 20, qs: k3 },
  { id: 'k4', title: 'Deneme 4', desc: 'Matris soruları', count: 12, qs: k4 },
  { id: 'k5', title: 'Deneme 5', desc: 'Katlama soruları', count: 12, qs: k5 },
];

let cache: S3Exam[] | null = null;
export function s12Exams(): S3Exam[] {
  cache ??= KAYNAK.map(({ id, title, desc, qs }) => ({ id, title, desc, qs: qs().map((q, i) => ({ ...q, no: i + 1 })) }));
  return cache;
}
/** Liste ekranı için özet (soruları çizmeden) */
export const S12_LIST = KAYNAK.map(({ id, title, desc, count }) => ({ id, title, desc, count }));
