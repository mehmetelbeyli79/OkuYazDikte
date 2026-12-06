// Cihaz üstü el yazısı okuma (Tesseract.js) dosyalarını public/ocr altına kopyalar.
// Böylece OCR internet/CDN olmadan da (PWA çevrimdışı, Capacitor/Android) çalışır.
// npm run dev / build öncesinde otomatik çalışır.
import { copyFileSync, existsSync, mkdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const nm = join(root, 'node_modules');
const out = join(root, 'public', 'ocr');
const files = [
  ['tesseract.js/dist/worker.min.js', 'worker.min.js'],
  // Yalnızca LSTM çekirdekleri (eski motor gerekmez); tarayıcı SIMD desteğine göre biri seçilir
  ['tesseract.js-core/tesseract-core-lstm.wasm.js', 'core/tesseract-core-lstm.wasm.js'],
  ['tesseract.js-core/tesseract-core-simd-lstm.wasm.js', 'core/tesseract-core-simd-lstm.wasm.js'],
  ['tesseract.js-core/tesseract-core-relaxedsimd-lstm.wasm.js', 'core/tesseract-core-relaxedsimd-lstm.wasm.js'],
  // Türkçe model (tessdata_best int, yalnız LSTM, ~2 MB)
  ['@tesseract.js-data/tur/4.0.0_best_int/tur.traineddata.gz', 'lang/tur.traineddata.gz'],
];

let copied = 0;
for (const [src, dst] of files) {
  const from = join(nm, src);
  const to = join(out, dst);
  if (!existsSync(from)) {
    console.warn(`[ocr] bulunamadı: ${src} (npm install çalıştırın)`);
    continue;
  }
  if (existsSync(to) && statSync(to).size === statSync(from).size) continue;
  mkdirSync(dirname(to), { recursive: true });
  copyFileSync(from, to);
  copied++;
}
console.log(`[ocr] ${copied ? copied + ' dosya kopyalandı' : 'dosyalar güncel'} → public/ocr`);
