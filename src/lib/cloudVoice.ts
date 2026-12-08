/**
 * BULUT SESİ (isteğe bağlı) — Gemini TTS ile doğal, sıcak bir öğretmen sesi.
 *
 * Veli Ayarlar'da açar ve Gemini anahtarı girerse, uygulamanın okuduğu her metin bu sesle
 * üretilir ve cihazda (IndexedDB) önbelleğe alınır: aynı metin ikinci kez internetsiz, anında çalar.
 * İnternet yoksa, anahtar hatalıysa ya da yanıt gecikirse (CLOUD_TIMEOUT_MS) cihazın kendi sesine düşülür.
 */
import { DEFAULT_TTS_MODEL, generateClip } from './geminiTts';

/** Türkçede iyi sonuç veren Gemini hazır sesleri */
export const CLOUD_VOICES: { id: string; label: string }[] = [
  { id: 'Sulafat', label: 'Sulafat — sıcak, şefkatli (kadın)' },
  { id: 'Achernar', label: 'Achernar — yumuşak, sakin (kadın)' },
  { id: 'Leda', label: 'Leda — genç, neşeli (kadın)' },
  { id: 'Aoede', label: 'Aoede — ferah, akıcı (kadın)' },
  { id: 'Kore', label: 'Kore — net, öğretmen gibi (kadın)' },
  { id: 'Vindemiatrix', label: 'Vindemiatrix — nazik (kadın)' },
  { id: 'Achird', label: 'Achird — samimi (erkek)' },
  { id: 'Puck', label: 'Puck — enerjik, neşeli (erkek)' },
];

/** Ses tipine göre varsayılan bulut sesi */
export const defaultCloudVoice = (gender: 'erkek' | 'kadin' | 'farketmez') => (gender === 'kadin' ? 'Sulafat' : 'Achird');

export const CLOUD_TIMEOUT_MS = 7000;

export interface CloudConfig {
  enabled: boolean;
  apiKey: string;
  voice: string;
  model: string;
}

let cfg: CloudConfig = { enabled: false, apiKey: '', voice: 'Sulafat', model: DEFAULT_TTS_MODEL };
/** Ardışık hatalarda bir süre bulutu dinlendir (ör. anahtar geçersiz, kota doldu) */
let pausedUntil = 0;

export function setCloudConfig(c: Partial<CloudConfig>) {
  cfg = { ...cfg, ...c, model: c.model || cfg.model || DEFAULT_TTS_MODEL };
  pausedUntil = 0;
}
export const cloudActive = () => cfg.enabled && !!cfg.apiKey && Date.now() >= pausedUntil && navigator.onLine !== false;

/** Metne göre doğal okuma yönergesi */
export function cloudPrompt(text: string): string {
  const short = text.replace(/[^\p{L}]/gu, '').length <= 3;
  return short
    ? `Türkçe ilk okuma öğretmenisin. "${text}" hecesini harf harf kodlamadan, tek bir hece olarak yavaş, net ve hafifçe uzatarak söyle. Başka hiçbir şey söyleme.`
    : `Sıcak, neşeli ve sakin bir öğretmen sesiyle, altı yaşındaki bir çocuğa yavaş ve net oku: ${text}`;
}

// ---------------------------------------------------------------- IndexedDB önbellek
const DB_NAME = 'okuyaz-cloud-tts';
const STORE = 'clips';
let dbp: Promise<IDBDatabase> | null = null;
function db(): Promise<IDBDatabase> {
  if (!dbp) {
    dbp = new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') return reject(new Error('IndexedDB yok'));
      const r = indexedDB.open(DB_NAME, 1);
      r.onupgradeneeded = () => r.result.createObjectStore(STORE);
      r.onsuccess = () => resolve(r.result);
      r.onerror = () => reject(r.error);
    });
  }
  return dbp;
}
function req<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return db().then(
    (d) =>
      new Promise<T>((resolve, reject) => {
        const r = fn(d.transaction(STORE, mode).objectStore(STORE));
        r.onsuccess = () => resolve(r.result);
        r.onerror = () => reject(r.error);
      }),
  );
}

const keyOf = (text: string) => `${cfg.model}|${cfg.voice}|${text.trim().replace(/\s+/g, ' ')}`;
const inflight = new Map<string, Promise<Blob | null>>();

/** Önbellekteki ya da yeni üretilen sesi döndürür; olmazsa null (cihaz sesine düşülür) */
export async function getCloudClip(text: string): Promise<Blob | null> {
  if (!cloudActive()) return null;
  const key = keyOf(text);
  const cached = await req<Blob | undefined>('readonly', (s) => s.get(key)).catch(() => undefined);
  if (cached) return cached;
  let p = inflight.get(key);
  if (!p) {
    p = (async () => {
      try {
        const blob = await generateClip(cloudPrompt(text), cfg.apiKey, cfg.model, cfg.voice);
        await req('readwrite', (s) => s.put(blob, key)).catch(() => undefined);
        return blob;
      } catch {
        pausedUntil = Date.now() + 60_000;
        return null;
      } finally {
        inflight.delete(key);
      }
    })();
    inflight.set(key, p);
  }
  // Çok gecikirse beklemeden cihaz sesine geç (üretim arka planda sürer ve önbelleğe girer)
  return Promise.race([p, new Promise<null>((r) => setTimeout(() => r(null), CLOUD_TIMEOUT_MS))]);
}

/** Önbellekteki bulut sesi sayısı */
export const cloudCacheCount = () => req<number>('readonly', (s) => s.count()).catch(() => 0);
export const clearCloudCache = () => req('readwrite', (s) => s.clear()).catch(() => undefined);
