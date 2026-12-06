/**
 * Ses kayıt deposu (IndexedDB).
 * Öğretmen/veli harf seslerini ve heceleri kendi sesiyle kaydeder; uygulama bir metni
 * seslendirirken ÖNCE burada kayıt arar, yoksa TTS'e düşer.
 * Anahtarlar:  harf:n   → "n" harfinin sesi (müfredattaki gibi, ör. "nnn")
 *              metin:na → "na" hecesi / herhangi bir kelime-cümle
 */
const DB_NAME = 'okuyaz-audio';
const STORE = 'clips';

export type ClipKind = 'harf' | 'metin';

export function clipKey(kind: ClipKind, text: string): string {
  const norm = text
    .toLocaleLowerCase('tr-TR')
    .replace(/[^\p{L}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return `${kind}:${norm}`;
}

let dbPromise: Promise<IDBDatabase> | null = null;
function db(): Promise<IDBDatabase> {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') return reject(new Error('IndexedDB yok'));
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  return dbPromise;
}

function tx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return db().then(
    (d) =>
      new Promise<T>((resolve, reject) => {
        const req = fn(d.transaction(STORE, mode).objectStore(STORE));
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      }),
  );
}

const keyCache = new Set<string>();
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((fn) => fn());

export const clipsReady: Promise<void> = tx('readonly', (s) => s.getAllKeys())
  .then((keys) => {
    keys.forEach((k) => keyCache.add(String(k)));
    notify();
  })
  .catch(() => undefined);

export function onClipsChanged(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export const hasClip = (key: string) => keyCache.has(key);
export const clipCount = () => keyCache.size;

export async function getClip(key: string): Promise<Blob | undefined> {
  if (!keyCache.has(key)) return undefined;
  try {
    return (await tx<Blob | undefined>('readonly', (s) => s.get(key))) ?? undefined;
  } catch {
    return undefined;
  }
}

export async function putClip(key: string, blob: Blob) {
  await tx('readwrite', (s) => s.put(blob, key));
  keyCache.add(key);
  notify();
}

export async function deleteClip(key: string) {
  await tx('readwrite', (s) => s.delete(key));
  keyCache.delete(key);
  notify();
}

// ------------------------------------------------ Paylaşım (öğretmen → veliler)
const blobToDataUrl = (b: Blob) =>
  new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(r.error);
    r.readAsDataURL(b);
  });

/** Tüm kayıtları tek bir JSON dosyası olarak dışa aktarır (öğretmen sınıfla paylaşabilir) */
export async function exportClips(): Promise<Blob> {
  const clips: Record<string, string> = {};
  for (const key of keyCache) {
    const b = await getClip(key);
    if (b) clips[key] = await blobToDataUrl(b);
  }
  return new Blob([JSON.stringify({ app: 'okuyaz', version: 1, clips })], { type: 'application/json' });
}

export async function importClips(file: File): Promise<number> {
  const data = JSON.parse(await file.text()) as { app?: string; clips?: Record<string, string> };
  if (data.app !== 'okuyaz' || !data.clips) throw new Error('Bu dosya bir OkuYaz ses paketi değil.');
  let n = 0;
  for (const [key, url] of Object.entries(data.clips)) {
    if (!/^(harf|metin):/.test(key) || !url.startsWith('data:audio/')) continue;
    await putClip(key, await (await fetch(url)).blob());
    n++;
  }
  return n;
}
