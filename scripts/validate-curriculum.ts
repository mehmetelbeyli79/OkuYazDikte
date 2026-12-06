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

// Kahraman rütbeleri: 0'dan başlamalı, kesin artan eşikler, benzersiz kimlikler
if (HERO_RANKS[0]?.minStars !== 0) errors.push('İlk kahraman rütbesi 0 yıldızdan başlamalı.');
HERO_RANKS.forEach((r, i) => {
  if (i > 0 && r.minStars <= HERO_RANKS[i - 1].minStars) errors.push(`Rütbe eşikleri artan sırada olmalı: ${r.title}`);
  if (!r.title.trim() || !r.description.trim()) errors.push(`Rütbe adı/açıklaması boş: ${r.id}`);
});
if (new Set(HERO_RANKS.map((r) => r.id)).size !== HERO_RANKS.length) errors.push('Rütbe kimlikleri benzersiz olmalı.');

if (errors.length) {
  console.error(`✗ Veri seti doğrulaması BAŞARISIZ (${errors.length} hata):`);
  for (const e of errors) console.error('  - ' + e);
  process.exit(1);
}
console.log(`✓ Veri seti doğrulandı: ${LETTER_GROUPS.length} grup, ${wordCount} kelime, ${sentenceCount} cümle, ${HERO_RANKS.length} kahraman rütbesi.`);
for (const g of LETTER_GROUPS) {
  console.log(`  ${g.title} [${g.letters.join(' ')}] → ${g.words.length} kelime, ${g.sentences.length} cümle`);
}
