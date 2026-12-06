/**
 * İsteğe bağlı: Gemini TTS ile harf sesi / hece kaydı üretme (Ses Stüdyosu'ndaki "Yapay zekâ ile üret").
 * Standart TTS motorları ünsüzü tek başına söyleyemez (harfin adını okur: "ne", "te").
 * Yönerge alabilen bir ses modeli sesi müfredattaki gibi ("nnn") üretmeyi DENER;
 * sonuç her zaman dinlenip beğenilmezse kendi sesinizle kaydedilmelidir.
 */
import { isVowel } from '../data/mebCurriculum';

export const DEFAULT_TTS_MODEL = 'gemini-2.5-flash-preview-tts';

/** Uzatılabilen (sürekli) ünsüzler: n, m, l, r, s, ş, z, j, f, v, y, h */
const CONTINUANT = new Set(['n', 'm', 'l', 'r', 's', 'ş', 'z', 'j', 'f', 'v', 'y', 'h']);

export function letterSoundPrompt(letter: string): string {
  if (isVowel(letter)) {
    return `Türkçe konuşan, 1. sınıf öğrencisine ilk okuma öğreten sıcak sesli bir öğretmensin. Sadece "${letter}" sesini net ve biraz uzatarak bir kez söyle. Başka hiçbir şey söyleme.`;
  }
  if (letter === 'ğ') {
    return `Türkçe ilk okuma öğretmenisin. Yumuşak g kendi başına okunmaz, önündeki ünlüyü uzatır. Sadece "ağaç" kelimesini yavaş ve net söyle, "a" sesini hafifçe uzat. Başka hiçbir şey söyleme.`;
  }
  const how = CONTINUANT.has(letter)
    ? `sesi ünlü eklemeden yaklaşık bir saniye uzatarak söyle, örneğin "${letter.repeat(4)}"`
    : `sesi ünlü eklemeden, çok kısa ve hafif bir patlama sesi olarak tek bir kez söyle`;
  return `Türkçe konuşan, 1. sınıf öğrencisine ilk okuma öğreten öğretmensin. Türkiye Yüzyılı Maarif Modeli'ne göre "${letter}" harfinin ADINI ("${letter}e") söyleme, yanına hiçbir ünlü ekleme; harfin yalnızca SESİNİ ver: ${how}. Başka hiçbir şey söyleme.`;
}

export function textPrompt(text: string): string {
  const short = text.replace(/[^\p{L}]/gu, '').length <= 3;
  return short
    ? `Türkçe ilk okuma öğretmenisin. "${text}" hecesini harf harf kodlamadan, tek bir hece olarak yavaş, net ve hafifçe uzatarak söyle. Başka hiçbir şey söyleme.`
    : `Türkçe ilk okuma öğretmenisin. Şunu 6 yaşındaki bir çocuğa yavaş, net ve sıcak bir sesle oku: "${text}". Başka hiçbir şey söyleme.`;
}

function pcmToWav(pcm: Uint8Array, sampleRate: number): Blob {
  const header = new ArrayBuffer(44);
  const v = new DataView(header);
  const w = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF');
  v.setUint32(4, 36 + pcm.length, true);
  w(8, 'WAVE');
  w(12, 'fmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true); // PCM
  v.setUint16(22, 1, true); // mono
  v.setUint32(24, sampleRate, true);
  v.setUint32(28, sampleRate * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  w(36, 'data');
  v.setUint32(40, pcm.length, true);
  return new Blob([header, pcm as BlobPart], { type: 'audio/wav' });
}

export async function generateClip(prompt: string, apiKey: string, model = DEFAULT_TTS_MODEL, voiceName = 'Kore'): Promise<Blob> {
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName } } },
      },
    }),
  });
  if (!res.ok) throw new Error(`Ses üretilemedi (${res.status}): ${(await res.text().catch(() => '')).slice(0, 160)}`);
  const data = await res.json();
  const part = data?.candidates?.[0]?.content?.parts?.find((p: { inlineData?: unknown }) => p.inlineData)?.inlineData as
    | { mimeType: string; data: string }
    | undefined;
  if (!part) throw new Error('Yanıtta ses verisi yok.');
  const bytes = Uint8Array.from(atob(part.data), (c) => c.charCodeAt(0));
  if (/wav|mpeg|mp3|ogg/.test(part.mimeType)) return new Blob([bytes], { type: part.mimeType });
  const rate = Number(part.mimeType.match(/rate=(\d+)/)?.[1] ?? 24000);
  return pcmToWav(bytes, rate);
}
