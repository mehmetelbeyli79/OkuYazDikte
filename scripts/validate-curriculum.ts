/**
 * MEB veri seti doğrulayıcı: `npm run validate`
 * - Her kelime/cümle yalnızca kümülatif grup harflerini kullanmalı.
 * - Her kelime/cümle kendi grubunun en az bir yeni harfini içermeli.
 * - Alfabe dışı harf, yinelenen kelime ve boş grup olmamalı.
 */
import {
  LETTER_GROUPS, LETTER_ORDER, TURKISH_ALPHABET, TEMPLATE_VERBS,
  cumulativeLetters, lettersOf,
} from '../src/data/mebCurriculum.ts';
import { HERO_RANKS } from '../src/data/heroRanks.ts';
import { HEROES } from '../src/data/heroes.ts';
import { STORIES, LISTENING, PYRAMIDS, sentenceRange } from '../src/data/storiesAndListening.ts';

const errors: string[] = [];
const alphabet = new Set<string>(TURKISH_ALPHABET);

if (LETTER_ORDER.length !== 29 || new Set(LETTER_ORDER).size !== 29) {
  errors.push(`Harf sırası 29 benzersiz harf içermeli (şu an ${LETTER_ORDER.length}).`);
}
for (const l of LETTER_ORDER) if (!alphabet.has(l)) errors.push(`Alfabe dışı harf: ${l}`);

const seen = new Map<string, number>();
let wordCount = 0;
let sentenceCount = 0;

for (const g of LETTER_GROUPS) {
  const allowed = new Set(cumulativeLetters(g.id));
  const fresh = new Set(g.letters);
  const check = (kind: string, text: string) => {
    const letters = lettersOf(text);
    const bad = [...new Set(letters.filter((c) => !allowed.has(c)))];
    if (bad.length) errors.push(`[${g.title}] ${kind} "${text}" izin verilmeyen harf içeriyor: ${bad.join(', ')}`);
    if (!letters.some((c) => fresh.has(c))) errors.push(`[${g.title}] ${kind} "${text}" grubun yeni harflerinden hiçbirini içermiyor (daha önceki gruba taşıyın).`);
  };
  if (!g.words.length || !g.sentences.length) errors.push(`[${g.title}] boş kelime/cümle listesi`);
  for (const w of g.words) {
    check('kelime', w.text);
    const key = w.text.toLocaleLowerCase('tr-TR') + (w.name ? '#isim' : '');
    if (seen.has(key)) errors.push(`Yinelenen kelime: "${w.text}" (grup ${seen.get(key)} ve ${g.id})`);
    seen.set(key, g.id);
    wordCount++;
  }
  for (const s of g.sentences) { check('cümle', s); sentenceCount++; }
}

for (const v of TEMPLATE_VERBS) {
  if (lettersOf(v).some((c) => !alphabet.has(c))) errors.push(`Şablon fiili alfabe dışı: ${v}`);
}

// Kahraman kimlikleri benzersiz olmalı (seçili kahraman kimlikle saklanır)
{
  const ids = HEROES.map((h) => h.id);
  const dup = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (dup.length) errors.push(`Kahraman kimliği tekrar ediyor: ${dup.join(', ')}`);
}

// Kahraman rütbeleri: 0'dan başlamalı, kesin artan eşikler, benzersiz kimlikler
if (HERO_RANKS[0]?.minStars !== 0) errors.push('İlk kahraman rütbesi 0 yıldızdan başlamalı.');
HERO_RANKS.forEach((r, i) => {
  if (i > 0 && r.minStars <= HERO_RANKS[i - 1].minStars) errors.push(`Rütbe eşikleri artan sırada olmalı: ${r.title}`);
  if (!r.title.trim() || !r.description.trim()) errors.push(`Rütbe adı/açıklaması boş: ${r.id}`);
});
if (new Set(HERO_RANKS.map((r) => r.id)).size !== HERO_RANKS.length) errors.push('Rütbe kimlikleri benzersiz olmalı.');

// Okuma Atölyesi: hikâye ve kelime merdiveni metinleri harf grubuna kilitli olmalı
const lockCheck = (where: string, group: number, text: string) => {
  const allowed = new Set(cumulativeLetters(group));
  const bad = [...new Set(lettersOf(text).filter((c) => !allowed.has(c)))];
  if (bad.length) errors.push(`[${where}] "${text}" ${group}. gruba kadar öğretilmeyen harf içeriyor: ${bad.join(', ')}`);
};
const ids = new Set<string>();
const uniqueId = (id: string) => {
  if (ids.has(id)) errors.push(`Yinelenen okuma metni kimliği: ${id}`);
  ids.add(id);
};
for (const st of STORIES) {
  uniqueId(st.id);
  if (st.group < 1 || st.group > LETTER_GROUPS.length) errors.push(`[${st.id}] geçersiz grup ${st.group}`);
  const [lo, hi] = sentenceRange(st.group);
  if (st.sentences.length < lo || st.sentences.length > hi) errors.push(`[${st.id}] ${st.group}. grup hikâyesi ${lo}–${hi} cümle olmalı (şu an ${st.sentences.length}).`);
  lockCheck(st.id + ' başlık', st.group, st.title);
  st.sentences.forEach((x) => lockCheck(st.id, st.group, x));
  const kinds = st.questions.map((q) => q.kind).join(',');
  if (kinds !== 'bilgi,dy,neden') errors.push(`[${st.id}] sorular sırayla bilgi, dy, neden olmalı (şu an ${kinds}).`);
  for (const q of st.questions) {
    if (q.kind === 'dy') lockCheck(st.id + ' D/Y', st.group, q.statement);
    else {
      if (q.answer < 0 || q.answer >= q.options.length) errors.push(`[${st.id}] cevap dizini geçersiz: ${q.ask}`);
      q.options.forEach((o) => lockCheck(st.id + ' şık', st.group, o.text));
    }
  }
}
for (const l of LISTENING) {
  uniqueId(l.id);
  if (l.questions.length !== 3) errors.push(`[${l.id}] 3 soru olmalı`);
  for (const q of l.questions) {
    if (q.answer < 0 || q.answer >= q.options.length) errors.push(`[${l.id}] cevap dizini geçersiz: ${q.ask}`);
    if (q.options.some((o) => !o.emoji)) errors.push(`[${l.id}] dinleme şıkları resimli (emoji) olmalı: ${q.ask}`);
  }
}
for (const p of PYRAMIDS) {
  uniqueId(p.id);
  p.steps.forEach((x, i) => {
    lockCheck(p.id, p.group, x);
    const n = x.split(/\s+/).length;
    if (i > 0 && n <= p.steps[i - 1].split(/\s+/).length) errors.push(`[${p.id}] basamaklar kelime kelime uzamalı: "${x}"`);
  });
}
for (let g = 1; g <= LETTER_GROUPS.length; g++) {
  if (!STORIES.some((s) => s.group === g)) errors.push(`${g}. grup için hikâye yok`);
  if (!PYRAMIDS.some((s) => s.group === g)) errors.push(`${g}. grup için kelime merdiveni yok`);
}

if (errors.length) {
  console.error(`✗ Veri seti doğrulaması BAŞARISIZ (${errors.length} hata):`);
  for (const e of errors) console.error('  - ' + e);
  process.exit(1);
}
console.log(`✓ Veri seti doğrulandı: ${LETTER_GROUPS.length} grup, ${wordCount} kelime, ${sentenceCount} cümle, ${HERO_RANKS.length} kahraman rütbesi, ${HEROES.length} kahraman, ${STORIES.length} hikâye, ${LISTENING.length} dinleme metni, ${PYRAMIDS.length} kelime merdiveni.`);
for (const g of LETTER_GROUPS) {
  console.log(`  ${g.title} [${g.letters.join(' ')}] → ${g.words.length} kelime, ${g.sentences.length} cümle`);
}
