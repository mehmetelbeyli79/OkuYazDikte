/**
 * ÖRNEK sunucu proxy'si (bağımlılıksız, Node 18+).
 * API anahtarı tarayıcıya hiç gitmez. Uygulamada Ayarlar › "Kendi sunucum" seçip
 * adresi http(s)://SUNUCU:8787/api/analyze-handwriting olarak girin.
 *
 *   GEMINI_API_KEY=... node server/analyze-handwriting.example.mjs
 *
 * İstek:  { imageBase64, mimeType, prompt }   (hedef metin bilinçli olarak GÖNDERİLMEZ: "kör okuma")
 * Yanıt:  { text, reversedLetters, unreadable, tip }  — karşılaştırma uygulamada yapılır.
 *
 * Üretimde: HTTPS arkasında çalıştırın, ALLOWED_ORIGIN'i kendi alan adınızla sınırlayın,
 * hız sınırı ekleyin ve isterseniz prompt'u istemciden almak yerine burada sabitleyin.
 */
import { createServer } from 'node:http';

const PORT = process.env.PORT ?? 8787;
const KEY = process.env.GEMINI_API_KEY;
const MODEL = process.env.GEMINI_MODEL ?? 'gemini-2.5-flash';
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN ?? '*';
if (!KEY) throw new Error('GEMINI_API_KEY ortam değişkeni gerekli');

createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', ALLOWED_ORIGIN);
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.writeHead(204).end();
  if (req.method !== 'POST' || req.url !== '/api/analyze-handwriting') return res.writeHead(404).end();
  try {
    let body = '';
    for await (const chunk of req) {
      body += chunk;
      if (body.length > 10_000_000) return res.writeHead(413).end();
    }
    const { imageBase64, mimeType = 'image/jpeg', prompt } = JSON.parse(body);
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': KEY },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }, { inline_data: { mime_type: mimeType, data: imageBase64 } }] }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0 },
      }),
    });
    const data = await r.json();
    const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('') ?? '{}';
    res.writeHead(r.ok ? 200 : 502, { 'Content-Type': 'application/json' }).end(text.match(/\{[\s\S]*\}/)?.[0] ?? '{}');
  } catch (e) {
    res.writeHead(500, { 'Content-Type': 'application/json' }).end(JSON.stringify({ error: String(e) }));
  }
}).listen(PORT, () => console.log(`El yazısı proxy: http://localhost:${PORT}/api/analyze-handwriting`));
