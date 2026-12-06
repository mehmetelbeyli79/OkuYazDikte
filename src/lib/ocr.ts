/**
 * Cihaz üstü el yazısı okuma (API anahtarı gerektirmez, internet gerektirmez).
 * Motor: Tesseract.js (Apache-2.0) + Türkçe LSTM modeli (tessdata_best, Apache-2.0).
 * Dosyalar public/ocr altından yüklenir (scripts/copy-ocr-assets.mjs) — CDN kullanılmaz.
 *
 * Kör okuma ilkesi burada da geçerli:
 *  - Hedef metin motora VERİLMEZ.
 *  - Sözlük (dawg) kapatılır: motor çocuğun yazdığını "anlamlı kelimeye" çevirmesin.
 *  - Yalnızca öğrenilen harfler + noktalama izinlidir (beyaz liste).
 *  - Düşük güvenli harfler "emin değilim" olarak işaretlenir; büyük her zaman düzeltebilir.
 *
 * Sınır: Klasik OCR, 6 yaş el yazısında yapay zekâ kadar iyi değildir. Bu yüzden sonuç
 * güven puanıyla döner ve emin olunmayan durumlarda büyüğe "bir bakar mısın?" denir.
 */
import type { Worker } from 'tesseract.js';
import { trLower, trUpper } from './turkish';

export interface OcrResult {
  text: string;
  uncertain: number[];
  /** 0–100 ortalama güven */
  confidence: number;
}

const UNCERTAIN_BELOW = 65;

let workerPromise: Promise<Worker> | null = null;

function assetBase(): string {
  return new URL('./ocr/', document.baseURI).href;
}

async function getWorker(onProgress?: (p: number) => void): Promise<Worker> {
  if (!workerPromise) {
    workerPromise = (async () => {
      const { createWorker, OEM } = await import('tesseract.js');
      const base = assetBase();
      return createWorker('tur', OEM.LSTM_ONLY, {
        workerPath: base + 'worker.min.js',
        corePath: base + 'core',
        langPath: base + 'lang',
        gzip: true,
        logger: (m) => {
          if (m.status === 'recognizing text') onProgress?.(0.5 + m.progress / 2);
          else if (typeof m.progress === 'number') onProgress?.(m.progress / 2);
        },
      }, {
        // Sözlükleri kapat: yanlış yazılmış kelime gerçek kelimeye "düzeltilmesin"
        load_system_dawg: '0',
        load_freq_dawg: '0',
        load_unambig_dawg: '0',
        load_bigram_dawg: '0',
      });
    })().catch((e) => {
      workerPromise = null;
      const msg = e instanceof Error ? e.message : String(e);
      // Uygulama güncellendiyse eski sayfa yeni dosyayı bulamaz
      if (/dynamically imported module|Importing a module script failed|Failed to fetch/i.test(msg)) {
        throw new Error('Okuma motoru yüklenemedi. Uygulama güncellenmiş olabilir: sayfayı yenileyip tekrar deneyin (ilk kullanımda internet gerekir).');
      }
      throw e;
    });
  }
  return workerPromise;
}

/** Diktenin "Yazdım" adımında arka planda motoru ısıtmak için (indirmeyi önceden başlatır) */
export function warmUpOcr() {
  getWorker().catch(() => undefined);
}

// ---------------------------------------------------------------- Ön işleme

async function loadImage(src: string): Promise<HTMLImageElement> {
  const img = new Image();
  img.src = src;
  await img.decode();
  return img;
}

/**
 * Defter fotoğrafını temizler:
 *  1) Yerel arka plan parlaklığına göre (gölgeye dayanıklı) koyu pikselleri seçer,
 *  2) Renkli kılavuz çizgilerini (doygun kırmızı/mavi/yeşil) atar,
 *  3) Sayfa boyu uzanan yatay çizgi kalıntılarını siler,
 *  4) Yazının olduğu bölgeyi kırpar, beyaz zemine siyah kalın yazı olarak verir.
 */
export async function preprocessNotebook(dataUrl: string): Promise<{ canvas: HTMLCanvasElement; inkRatio: number; lines: number }> {
  const img = await loadImage(dataUrl);
  const scale = Math.min(1, 1400 / Math.max(img.width, img.height));
  const W = Math.round(img.width * scale);
  const H = Math.round(img.height * scale);
  const src = document.createElement('canvas');
  src.width = W;
  src.height = H;
  const sctx = src.getContext('2d', { willReadFrequently: true })!;
  sctx.drawImage(img, 0, 0, W, H);
  const { data } = sctx.getImageData(0, 0, W, H);

  const L = new Float32Array(W * H);
  const S = new Float32Array(W * H);
  const C = new Float32Array(W * H);
  for (let i = 0, p = 0; i < L.length; i++, p += 4) {
    const r = data[p], g = data[p + 1], b = data[p + 2];
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    L[i] = 0.299 * r + 0.587 * g + 0.114 * b;
    S[i] = mx === 0 ? 0 : (mx - mn) / mx;
    C[i] = mx - mn;
  }

  // Yerel arka plan: integral görüntü ile kutu ortalaması
  const R = Math.max(8, Math.round(Math.max(W, H) / 40));
  const I = new Float64Array((W + 1) * (H + 1));
  for (let y = 0; y < H; y++) {
    let row = 0;
    for (let x = 0; x < W; x++) {
      row += L[y * W + x];
      I[(y + 1) * (W + 1) + x + 1] = I[y * (W + 1) + x + 1] + row;
    }
  }
  const ink = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) {
    const y0 = Math.max(0, y - R), y1 = Math.min(H, y + R + 1);
    for (let x = 0; x < W; x++) {
      const x0 = Math.max(0, x - R), x1 = Math.min(W, x + R + 1);
      const sum = I[y1 * (W + 1) + x1] - I[y0 * (W + 1) + x1] - I[y1 * (W + 1) + x0] + I[y0 * (W + 1) + x0];
      const bg = sum / ((x1 - x0) * (y1 - y0));
      const i = y * W + x;
      // Kurşun kalem: arka plandan belirgin koyu ve renksiz (gri). Renkli çizgiler (ve JPEG'le
      // yumuşamış kenarları) doygundur.
      if (L[i] < bg * 0.78 && L[i] < 200 && S[i] < 0.25 && C[i] < 45) ink[i] = 1;
    }
  }

  // Yatay kılavuz çizgisi kalıntıları (düz ya da kesikli): satır boyunca geniş bir pencerenin
  // yarısı mürekkepse ve orada mürekkep ince (≤4 px) ise çizgidir → sil. Kalın kalem izleri korunur.
  const half = Math.max(20, Math.round(W * 0.03));
  const pre = new Uint32Array(W + 1);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) pre[x + 1] = pre[x] + (ink[y * W + x] ? 1 : 0);
    for (let x = 0; x < W; x++) {
      if (!ink[y * W + x]) continue;
      const x0 = Math.max(0, x - half), x1 = Math.min(W, x + half + 1);
      if (pre[x1] - pre[x0] < (x1 - x0) * 0.45) continue;
      let up = 0, down = 0;
      while (up < 5 && y - up - 1 >= 0 && ink[(y - up - 1) * W + x]) up++;
      while (down < 5 && y + down + 1 < H && ink[(y + down + 1) * W + x]) down++;
      if (up + down <= 3) ink[y * W + x] = 2;
    }
  }
  for (let i = 0; i < ink.length; i++) if (ink[i] === 2) ink[i] = 0;
  // Bağlı bileşenler: çizgi kırıntıları ve gürültü küçük bileşenlerdir. En büyük harf parçasının
  // %1,5'inden küçükleri at (i/ü noktaları bundan büyüktür).
  const label = new Int32Array(W * H);
  const areas: number[] = [0];
  const stack: number[] = [];
  for (let i0 = 0; i0 < ink.length; i0++) {
    if (!ink[i0] || label[i0]) continue;
    const lab = areas.length;
    let area = 0;
    label[i0] = lab;
    stack.push(i0);
    while (stack.length) {
      const i = stack.pop()!;
      area++;
      const x = i % W, y = (i - x) / W;
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx, ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
          const j = ny * W + nx;
          if (ink[j] && !label[j]) {
            label[j] = lab;
            stack.push(j);
          }
        }
    }
    areas.push(area);
  }
  const largest = Math.max(0, ...areas);
  const minArea = Math.max(12, largest * 0.015);
  for (let i = 0; i < ink.length; i++) if (ink[i] && areas[label[i]] < minArea) ink[i] = 0;

  // Yazı bölgesi: satır/sütun izdüşümleriyle (tek tük gürültüyü yok say)
  const rowSum = new Uint32Array(H);
  const colSum = new Uint32Array(W);
  let total = 0;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++)
      if (ink[y * W + x]) {
        rowSum[y]++;
        colSum[x]++;
        total++;
      }
  const minRow = Math.max(2, W * 0.004);
  const minCol = 1;
  let top = rowSum.findIndex((v) => v >= minRow);
  let bottom = H - 1 - [...rowSum].reverse().findIndex((v) => v >= minRow);
  let left = colSum.findIndex((v) => v >= minCol);
  let right = W - 1 - [...colSum].reverse().findIndex((v) => v >= minCol);
  if (top < 0 || left < 0 || total < 30) {
    top = 0;
    bottom = H - 1;
    left = 0;
    right = W - 1;
  }

  // Satır sayısı tahmini (yazı bantları)
  let lines = 0;
  let inBand = false;
  let gap = 0;
  for (let y = top; y <= bottom; y++) {
    const on = rowSum[y] >= minRow;
    if (on && !inBand) {
      if (gap > H * 0.03 || lines === 0) lines++;
      inBand = true;
      gap = 0;
    } else if (!on) {
      inBand = false;
      gap++;
    }
  }

  const pad = 24;
  const cw = right - left + 1;
  const ch = bottom - top + 1;
  // Tesseract ~30–60 px harf yüksekliğini sever: satır başına ~90 px olacak şekilde ölçekle
  const k = Math.max(0.5, Math.min(3, (90 * Math.max(1, lines)) / ch));
  const out = document.createElement('canvas');
  out.width = Math.round(cw * k) + pad * 2;
  out.height = Math.round(ch * k) + pad * 2;
  const octx = out.getContext('2d')!;
  const tmp = document.createElement('canvas');
  tmp.width = cw;
  tmp.height = ch;
  const tctx = tmp.getContext('2d')!;
  const tdata = tctx.createImageData(cw, ch);
  for (let y = 0; y < ch; y++)
    for (let x = 0; x < cw; x++) {
      const i = (top + y) * W + (left + x);
      // 1 px kalınlaştırma: ince kurşun kalem çizgileri kopmasın
      const on = ink[i] || (x > 0 && ink[i - 1]) || (y > 0 && ink[i - W]);
      const v = on ? 0 : 255;
      const p = (y * cw + x) * 4;
      tdata.data[p] = tdata.data[p + 1] = tdata.data[p + 2] = v;
      tdata.data[p + 3] = 255;
    }
  tctx.putImageData(tdata, 0, 0);
  octx.fillStyle = '#fff';
  octx.fillRect(0, 0, out.width, out.height);
  octx.imageSmoothingEnabled = true;
  octx.drawImage(tmp, pad, pad, out.width - pad * 2, out.height - pad * 2);

  return { canvas: out, inkRatio: total / (W * H), lines: Math.max(1, lines) };
}

// ---------------------------------------------------------------- Okuma

export async function recognizeHandwriting(dataUrl: string, allowed: string[], onProgress?: (p: number) => void): Promise<OcrResult> {
  const { canvas, inkRatio, lines } = await preprocessNotebook(dataUrl);
  if (inkRatio < 0.0004) return { text: '', uncertain: [], confidence: 0 };

  const worker = await getWorker(onProgress);
  const letters = [...new Set(allowed.flatMap((l) => [l, trUpper(l)]))].join('');
  await worker.setParameters({
    tessedit_char_whitelist: letters + " .,!?'",
    // Tek satırsa "tek satır", değilse "tek blok" kipi
    tessedit_pageseg_mode: (lines <= 1 ? '7' : '6') as never,
    preserve_interword_spaces: '0',
  });
  const { data } = await worker.recognize(canvas, {}, { blocks: true, text: true });

  let text = '';
  const uncertain: number[] = [];
  const confs: number[] = [];
  for (const block of data.blocks ?? [])
    for (const para of block.paragraphs)
      for (const line of para.lines)
        for (const word of line.words) {
          const syms = word.symbols.filter((s) => s.text.trim());
          if (!syms.length) continue;
          if (text) text += ' ';
          syms.forEach((s, k) => {
            if (s.confidence < UNCERTAIN_BELOW) uncertain.push(Array.from(text).length);
            // El yazısında n/N, s/S, o/O gibi harflerin büyük-küçük ayrımı OCR için belirsizdir:
            // kelime içindeki büyük harfler küçük kabul edilir (yalnızca kelime başı büyük olabilir).
            text += k === 0 ? s.text : trLower(s.text);
            confs.push(s.confidence);
          });
        }
  const confidence = confs.length ? confs.reduce((a, b) => a + b, 0) / confs.length : 0;
  return { text: text.trim(), uncertain, confidence };
}
