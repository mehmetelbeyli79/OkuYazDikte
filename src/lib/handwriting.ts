/**
 * Kamera destekli defter dikte kontrolü.
 *
 * TUTARLILIK İLKESİ
 * 1) Yapay zekâya hedef metin VERİLMEZ ("kör okuma"). Model hedefi bilirse çocuğun yazdığını
 *    hedefe doğru "düzeltme" eğilimindedir — yanlış harfler doğru görünür. Model yalnızca
 *    gördüğünü harf harf aktarır; emin olmadığı harfi [köşeli parantez] içinde, okuyamadığını ? ile yazar.
 * 2) Karşılaştırma, yıldız ve geri bildirim CİHAZDA, deterministik olarak hesaplanır (gradeDictation).
 *    Böylece ekrandaki renkli harfler, yıldızlar ve sesli mesaj her zaman birbiriyle tutarlıdır.
 * 3) Büyük (veli/öğretmen) okunan metni her zaman düzeltebilir; sonuç anında yeniden hesaplanır.
 *
 * Sağlayıcılar:
 *  - 'otomatik': Varsayılan. Önce kendisi okur: Gemini anahtarı / sunucu varsa yapay zekâ,
 *               yoksa (veya hata olursa) cihaz üstü OCR (Tesseract, internetsiz). Büyük sonra düzeltebilir.
 *  - 'manual' : Büyüğümle kontrol (API gerekmez) — büyük, çocuğun yazdığını yazar
 *  - 'gemini' : Gemini API'ye doğrudan istek (anahtar cihazda)
 *  - 'proxy'  : Kendi sunucunuz (önerilen; anahtar sunucuda)
 *  - 'mock'   : Simülasyon — fotoğrafı OKUMAZ, yalnızca arayüz testi içindir
 */
import { trLower } from './turkish';
import { recognizeHandwriting } from './ocr';

export type AnalyzerProvider = 'otomatik' | 'manual' | 'gemini' | 'proxy' | 'mock';

export interface AnalyzerConfig {
  provider: AnalyzerProvider;
  apiKey?: string;
  model?: string;
  proxyUrl?: string;
}

export const DEFAULT_GEMINI_MODEL = 'gemini-2.5-flash';

// ------------------------------------------------------------------ Görsel hazırlama
export interface PreparedImage {
  base64: string;
  mimeType: string;
  dataUrl: string;
}

/** Fotoğrafı EXIF yönüne göre düzeltir, isteğe bağlı döndürür ve küçültür */
export async function prepareImage(source: Blob, rotation = 0, maxSide = 1600): Promise<PreparedImage> {
  const bitmap = await createImageBitmap(source, { imageOrientation: 'from-image' });
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const w = Math.round(bitmap.width * scale);
  const h = Math.round(bitmap.height * scale);
  const quarter = ((rotation % 360) + 360) % 360;
  const swap = quarter === 90 || quarter === 270;
  const canvas = document.createElement('canvas');
  canvas.width = swap ? h : w;
  canvas.height = swap ? w : h;
  const ctx = canvas.getContext('2d')!;
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate((quarter * Math.PI) / 180);
  ctx.drawImage(bitmap, -w / 2, -h / 2, w, h);
  bitmap.close();
  const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
  return { base64: dataUrl.split(',')[1], mimeType: 'image/jpeg', dataUrl };
}

// ------------------------------------------------------------------ Kör okuma (transkripsiyon)
export interface Transcription {
  /** Gördüğü metin, köşeli parantez / ? işaretleri temizlenmiş */
  text: string;
  /** text içindeki emin olunmayan karakter indeksleri */
  uncertain: number[];
  /** Ayna gibi ters yazılmış görünen harfler */
  reversed: string[];
  unreadable: boolean;
  tip?: string;
  /** Kim okudu: yapay zekâ, cihaz üstü OCR, büyük ya da simülasyon */
  engine?: TranscriptionEngine;
  /** 0–100; yalnızca cihaz üstü OCR verir */
  confidence?: number;
}

export type TranscriptionEngine = 'ai' | 'cihaz' | 'buyuk' | 'simulasyon';

/** Cihaz OCR'ı bu güvenin altındaysa sonuç "emin değilim" sayılır ve büyüğe sorulur */
export const OCR_TRUST = 70;

export function buildTranscriptionPrompt(allowedLetters: string[]): string {
  return `Bu görsel, 1. sınıf öğrencisinin (6 yaş) 4 çizgili kılavuz defterine kurşun kalemle yazdığı Türkçe el yazısıdır.
Görevin YALNIZCA çocuğun yazdığını, gördüğün gibi harf harf aktarmaktır.

Kesin kurallar:
- Ne yazılması gerektiğini bilmiyorsun ve tahmin etmeye ÇALIŞMA. Yazıyı ASLA düzeltme, tamamlama ya da anlamlı bir kelimeye çevirme.
- Eksik harf varsa ekleme, fazla harf varsa silme, yanlış harf varsa olduğu gibi bırak. "anne" yerine "ane" yazılmışsa "ane" yaz.
- Büyük/küçük harfi, kelimeler arasındaki boşlukları ve noktalamayı gördüğün gibi aktar.
- Çocuğun bu harfleri öğrendiğini bil (okumana yardımcı olur, ama gördüğün başka harfi de yaz): ${allowedLetters.join(', ')}
- Emin olmadığın her harfi köşeli parantez içine al: örn. "na[n]e". Hiç okuyamadığın harf için "?" yaz.
- Aynalanmış/ters yazılmış harfleri (ör. ters s, ters z, b/d karışıklığı, ters n) "reversedLetters" listesine harfin DOĞRU hâliyle ekle.
- Defterde okunabilir el yazısı yoksa "unreadable": true döndür.
- "tip": çocuğun yazısının güzel yanını öven, 6 yaşına uygun tek kısa cümle (ör. harflerin çizgilere oturması, boşluklar). Hata söyleme.

Yalnızca şu JSON'u döndür:
{"text": string, "reversedLetters": string[], "unreadable": boolean, "tip": string}`;
}

/** "na[n]e ?l" → metin + emin olunmayan indeksler */
export function parseUncertain(raw: string): { text: string; uncertain: number[] } {
  let text = '';
  const uncertain: number[] = [];
  let inBracket = false;
  for (const ch of Array.from(raw)) {
    if (ch === '[') inBracket = true;
    else if (ch === ']') inBracket = false;
    else {
      if (inBracket || ch === '?') uncertain.push(Array.from(text).length);
      text += ch;
    }
  }
  return { text: text.replace(/\s+/g, ' ').trim(), uncertain };
}

function toTranscription(raw: unknown): Transcription {
  const r = (raw ?? {}) as { text?: unknown; reversedLetters?: unknown; unreadable?: unknown; tip?: unknown };
  const { text, uncertain } = parseUncertain(String(r.text ?? ''));
  return {
    text,
    uncertain,
    reversed: Array.isArray(r.reversedLetters) ? r.reversedLetters.map((x) => trLower(String(x))).filter(Boolean).slice(0, 6) : [],
    unreadable: Boolean(r.unreadable) || !text,
    tip: r.tip ? String(r.tip) : undefined,
  };
}

function extractJson(text: string): unknown {
  const json = text.match(/\{[\s\S]*\}/)?.[0];
  if (!json) throw new Error('Yapay zekâ yanıtı okunamadı.');
  return JSON.parse(json);
}

async function transcribeWithGemini(img: PreparedImage, prompt: string, cfg: AnalyzerConfig): Promise<unknown> {
  if (!cfg.apiKey) throw new Error('Gemini API anahtarı girilmemiş (Ayarlar).');
  const model = cfg.model?.trim() || DEFAULT_GEMINI_MODEL;
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': cfg.apiKey },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }, { inline_data: { mime_type: img.mimeType, data: img.base64 } }] }],
      generationConfig: { responseMimeType: 'application/json', temperature: 0 },
    }),
  });
  if (!res.ok) throw new Error(`Gemini API hatası (${res.status}): ${(await res.text().catch(() => '')).slice(0, 200)}`);
  const data = await res.json();
  const text: string = data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? '').join('') ?? '';
  return extractJson(text);
}

async function transcribeWithProxy(img: PreparedImage, prompt: string, cfg: AnalyzerConfig): Promise<unknown> {
  if (!cfg.proxyUrl) throw new Error('Sunucu adresi girilmemiş (Ayarlar).');
  const res = await fetch(cfg.proxyUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    // Hedef metin bilinçli olarak gönderilmez (kör okuma)
    body: JSON.stringify({ imageBase64: img.base64, mimeType: img.mimeType, prompt }),
  });
  if (!res.ok) throw new Error(`Sunucu hatası (${res.status})`);
  return res.json();
}

const MIRROR: Record<string, string> = { b: 'd', d: 'b', p: 'b', s: 'z', z: 's', n: 'u', u: 'n' };

/** Simülasyon: fotoğrafı okumaz; hedefi rastgele bozar. Sonuç yine gradeDictation'dan geçtiği için tutarlıdır. */
function simulate(target: string, allowed: string[]): Transcription {
  const chars = Array.from(target);
  const idx = chars.map((c, i) => (/\p{L}/u.test(c) ? i : -1)).filter((i) => i >= 0);
  const pos = idx[Math.floor(Math.random() * idx.length)] ?? 0;
  const roll = Math.random();
  if (roll < 0.4 || idx.length < 2) return { text: target, uncertain: [], reversed: [], unreadable: false, tip: 'Harflerin çizgilere güzelce oturmuş.' };
  if (roll < 0.7) return { text: chars.filter((_, i) => i !== pos).join(''), uncertain: [], reversed: [], unreadable: false };
  const ch = trLower(chars[pos]);
  const mirrored = MIRROR[ch];
  if (mirrored && allowed.includes(mirrored)) {
    return { text: chars.map((c, i) => (i === pos ? mirrored : c)).join(''), uncertain: [pos], reversed: [], unreadable: false };
  }
  return { text: target, uncertain: [], reversed: [ch], unreadable: false };
}

async function transcribeOnDevice(img: PreparedImage, allowed: string[], onProgress?: (p: number) => void): Promise<Transcription> {
  const r = await recognizeHandwriting(img.dataUrl, allowed, onProgress);
  return {
    text: r.text,
    uncertain: r.uncertain,
    reversed: [],
    unreadable: !r.text || r.confidence < 20,
    engine: 'cihaz',
    confidence: Math.round(r.confidence),
  };
}

/**
 * Fotoğraftaki yazıyı hedefi bilmeden okur.
 * 'otomatik': yapay zekâ ayarlıysa önce o; hata olursa / ayarlı değilse cihaz üstü OCR.
 */
export async function transcribeHandwriting(
  img: PreparedImage,
  cfg: AnalyzerConfig,
  allowed: string[],
  targetForSimulation: string,
  onProgress?: (p: number) => void,
): Promise<Transcription> {
  if (cfg.provider === 'mock') {
    await new Promise((r) => setTimeout(r, 1200));
    return { ...simulate(targetForSimulation, allowed), engine: 'simulasyon' };
  }
  const prompt = buildTranscriptionPrompt(allowed);
  if (cfg.provider === 'gemini') return { ...toTranscription(await transcribeWithGemini(img, prompt, cfg)), engine: 'ai' };
  if (cfg.provider === 'proxy') return { ...toTranscription(await transcribeWithProxy(img, prompt, cfg)), engine: 'ai' };

  // otomatik
  const viaAi = cfg.apiKey ? transcribeWithGemini : cfg.proxyUrl ? transcribeWithProxy : null;
  if (viaAi) {
    try {
      return { ...toTranscription(await viaAi(img, prompt, cfg)), engine: 'ai' };
    } catch {
      /* internet yok / kota doldu → cihazda oku */
    }
  }
  return transcribeOnDevice(img, allowed, onProgress);
}

// ------------------------------------------------------------------ Deterministik değerlendirme
export type OpKind = 'ok' | 'sub' | 'miss' | 'extra';

export interface AlignOp {
  kind: OpKind;
  /** Hedefteki karakter (extra'da yok) */
  t?: string;
  /** Yazılan karakter (miss'te yok) */
  w?: string;
  /** Yalnızca büyük/küçük harf farkı */
  caseOnly?: boolean;
  uncertain?: boolean;
  reversed?: boolean;
}

export type MistakeType = 'eksik_kelime' | 'eksik_harf' | 'fazla_harf' | 'ters_harf' | 'yanlis_harf' | 'belirsiz_harf' | 'bosluk' | 'buyuk_harf' | 'noktalama';

export interface Mistake {
  type: MistakeType;
  letter?: string;
  hint: string;
}

export interface DictationResult {
  target: string;
  written: string;
  ops: AlignOp[];
  /** Harf hatası yok (noktalama/büyük harf küçük kusur sayılır) */
  isCorrect: boolean;
  stars: number;
  letterErrors: number;
  mistakes: Mistake[];
  feedbackMessage: string;
  tip?: string;
  unreadable: boolean;
}

const PUNCT = /[.,!?;:'"’]/;

/** Harf + boşluk dizisi (noktalama ayrı değerlendirilir) */
function core(s: string): string[] {
  return Array.from(s.replace(/\s+/g, ' ').trim()).filter((c) => !PUNCT.test(c));
}

/** Levenshtein hizalaması — büyük/küçük harf farkı eşleşme sayılır, ayrıca işaretlenir */
export function align(target: string, written: string, uncertainIdx: number[] = []): AlignOp[] {
  const T = core(target);
  // uncertain indeksleri, noktalama atılmış yazılı metne taşı
  const wAll = Array.from(written.replace(/\s+/g, ' ').trim());
  const W: string[] = [];
  const unc = new Set<number>();
  const uncSrc = new Set(uncertainIdx);
  wAll.forEach((c, i) => {
    if (PUNCT.test(c)) return;
    if (uncSrc.has(i)) unc.add(W.length);
    W.push(c);
  });
  const eq = (a: string, b: string) => trLower(a) === trLower(b);
  const n = T.length;
  const m = W.length;
  const dp = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i <= n; i++)
    for (let j = 1; j <= m; j++)
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (eq(T[i - 1], W[j - 1]) ? 0 : 1));
  const ops: AlignOp[] = [];
  let i = n;
  let j = m;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && dp[i][j] === dp[i - 1][j - 1] + (eq(T[i - 1], W[j - 1]) ? 0 : 1)) {
      const same = eq(T[i - 1], W[j - 1]);
      ops.unshift({ kind: same ? 'ok' : 'sub', t: T[i - 1], w: W[j - 1], caseOnly: same && T[i - 1] !== W[j - 1], uncertain: unc.has(j - 1) });
      i--;
      j--;
    } else if (i > 0 && dp[i][j] === dp[i - 1][j] + 1) {
      ops.unshift({ kind: 'miss', t: T[i - 1] });
      i--;
    } else {
      ops.unshift({ kind: 'extra', w: W[j - 1], uncertain: unc.has(j - 1) });
      j--;
    }
  }
  return ops;
}

const PRAISE_OK = ['Harika! Hepsini doğru yazmışsın.', 'Vay canına! Tek bir harf bile kaçmamış.', 'Süpersin! Dikteni çok güzel yazmışsın.'];

export function gradeDictation(target: string, tr: Transcription): DictationResult {
  if (tr.unreadable) {
    return {
      target, written: '', ops: core(target).map((t) => ({ kind: 'miss' as const, t })), isCorrect: false, stars: 0, letterErrors: 0,
      mistakes: [], unreadable: true,
      feedbackMessage: 'Defterini tam göremedim. Fotoğrafı biraz daha yakından ve aydınlık bir yerde çekelim mi?',
    };
  }
  const ops = align(target, tr.text, tr.uncertain);
  const reversed = new Set(tr.reversed);
  const mistakes: Mistake[] = [];
  let letterErrors = 0;
  let minor = 0;

  // Ters yazılmış ama doğru okunmuş harfleri işaretle
  for (const op of ops) {
    if (op.kind === 'ok' && op.t && reversed.has(trLower(op.t))) {
      op.reversed = true;
      reversed.delete(trLower(op.t));
      letterErrors++;
      mistakes.push({ type: 'ters_harf', letter: trLower(op.t), hint: `"${trLower(op.t)}" harfi aynaya bakmış gibi ters dönmüş. Yönünü birlikte hatırlayalım!` });
    }
  }

  // Tamamen atlanmış kelimeleri tek uyarıda topla ("el" kelimesini unuttuk)
  const targetWords = new Set(core(target).join('').split(' ').map((w) => trLower(w)));
  const skip = new Set<number>();
  for (let k = 0; k < ops.length; k++) {
    if (ops[k].kind !== 'miss') continue;
    let e = k;
    while (e + 1 < ops.length && ops[e + 1].kind === 'miss') e++;
    const run = ops.slice(k, e + 1).map((o) => o.t).join('');
    const word = run.trim();
    if (word.length >= 2 && !word.includes(' ') && targetWords.has(trLower(word))) {
      for (let x = k; x <= e; x++) skip.add(x);
      letterErrors += 2;
      mistakes.push({ type: 'eksik_kelime', letter: word, hint: `"${word}" kelimesini unuttuk. Bir daha dinleyip ekleyelim!` });
    }
    k = e;
  }

  ops.forEach((op, k) => {
    if (skip.has(k)) return;
    const isSpaceT = op.t === ' ';
    const isSpaceW = op.w === ' ';
    if (op.kind === 'miss') {
      if (isSpaceT) {
        minor++;
        mistakes.push({ type: 'bosluk', hint: 'Kelimelerin arasında boşluk bırakalım.' });
      } else {
        letterErrors++;
        mistakes.push({ type: 'eksik_harf', letter: op.t, hint: `"${op.t}" harfi saklambaç oynuyor. Onu da yazalım!` });
      }
    } else if (op.kind === 'extra') {
      if (isSpaceW) {
        minor++;
        mistakes.push({ type: 'bosluk', hint: 'Kelimeyi bölmeden, bitişik yazalım.' });
      } else {
        letterErrors++;
        mistakes.push({ type: 'fazla_harf', letter: op.w, hint: `Burada fazladan bir "${op.w}" var.` });
      }
    } else if (op.kind === 'sub') {
      letterErrors++;
      mistakes.push(
        op.uncertain
          ? { type: 'belirsiz_harf', letter: op.t, hint: `Buradaki harfi tam okuyamadım. "${op.t}" mi yazdın? Büyüğünle birlikte bakın.` }
          : { type: 'yanlis_harf', letter: op.t, hint: `Burada "${op.t}" olacaktı, "${op.w}" olmuş. Bir daha dinleyelim mi?` },
      );
    } else if (op.caseOnly && op.t) {
      const first = k === 0;
      // Yalnızca büyük harf beklenip küçük yazıldıysa uyar (küçük beklenen yerde büyük yazmak sorun sayılmaz)
      const upperExpected = op.t !== trLower(op.t);
      if (upperExpected) {
        minor++;
        mistakes.push({ type: 'buyuk_harf', letter: op.t, hint: first ? 'Cümleye büyük harfle başlarız.' : `"${op.t}" bir isim; büyük harfle başlar.` });
      }
    }
  });

  // Cümle sonu noktalama
  const endPunct = target.trim().match(/[.!?]$/)?.[0];
  if (endPunct && !/[.!?]\s*$/.test(tr.text.trim())) {
    minor++;
    mistakes.push({ type: 'noktalama', letter: endPunct, hint: `Cümlenin sonuna "${endPunct}" koymayı unutmayalım.` });
  }

  const isCorrect = letterErrors === 0;
  const stars = isCorrect ? (minor === 0 ? 3 : 2) : letterErrors === 1 ? 2 : 1;
  const feedbackMessage = isCorrect
    ? minor === 0
      ? PRAISE_OK[Math.floor(Math.random() * PRAISE_OK.length)]
      : 'Harflerin hepsi doğru! Küçük bir ipucu var, birlikte bakalım.'
    : letterErrors === 1
      ? 'Çok güzel yazmışsın! Sadece bir harfe bir daha bakalım.'
      : 'Güzel çalıştın! Sarı renkli yerlere birlikte bakıp bir daha yazalım.';

  return { target, written: tr.text, ops, isCorrect, stars, letterErrors, mistakes: mistakes.slice(0, 6), feedbackMessage, tip: tr.tip, unreadable: false };
}
