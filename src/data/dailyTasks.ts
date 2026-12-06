/**
 * GÜNLÜK 3 GÖREV — her gün tarihe göre (deterministik) seçilen 3 mikro hedef.
 * Üçü tamamlanınca Günlük Sürpriz Sandık açılır (+50 ⭐).
 */

export type DailyKind = 'hikaye' | 'dinle' | 'akici' | 'oyun' | 'kumbara' | 'yazi' | 'okuma' | 'dikte';

export interface DailyTaskDef {
  kind: DailyKind;
  goal: number;
  text: string;
  emoji: string;
}

export const DAILY_POOL: DailyTaskDef[] = [
  { kind: 'hikaye', goal: 1, text: '1 hikâye oku ve sorularını çöz', emoji: '📖' },
  { kind: 'dinle', goal: 1, text: '1 dinlediğini anlama tamamla', emoji: '👂' },
  { kind: 'oyun', goal: 2, text: 'Herhangi bir oyunda 2 bölüm geç', emoji: '🎮' },
  { kind: 'akici', goal: 1, text: '1 akıcı okuma çalışması yap', emoji: '🐇' },
  { kind: 'kumbara', goal: 1, text: 'Hata Kumbarası’nda 1 kelimeyi doğru oku', emoji: '🐷' },
  { kind: 'yazi', goal: 3, text: '3 harf yaz', emoji: '✏️' },
  { kind: 'okuma', goal: 2, text: '2 kez sesli doğru oku', emoji: '🎤' },
  { kind: 'dikte', goal: 1, text: '1 dikte çalışması yap', emoji: '📝' },
];

export const DAILY_CHEST_STARS = 50;

export interface DailyState {
  date: string;
  tasks: DailyKind[];
  counts: Partial<Record<DailyKind, number>>;
  chestOpened: boolean;
}

/** Tarihten sabit tohum: aynı gün hep aynı 3 görev */
function seeded(date: string) {
  let h = 2166136261;
  for (const ch of date) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

/** Günün 3 görevi: biri her zaman okuma/dinleme ağırlıklıdır; zayıf kelime yoksa kumbara seçilmez */
export function pickDailyTasks(date: string, hasWeak: boolean): DailyKind[] {
  const rnd = seeded(date);
  const first: DailyKind = rnd() < 0.5 ? 'hikaye' : 'dinle';
  const pool = DAILY_POOL.map((t) => t.kind).filter((k) => k !== first && (hasWeak || k !== 'kumbara'));
  const out: DailyKind[] = [first];
  // 'oyun' sık çıksın (çocukların sevdiği hedef)
  if (rnd() < 0.6) out.push('oyun');
  while (out.length < 3) {
    const k = pool[Math.floor(rnd() * pool.length)];
    if (!out.includes(k)) out.push(k);
  }
  return out;
}

export const dailyDef = (k: DailyKind) => DAILY_POOL.find((t) => t.kind === k)!;

export const dailyDone = (d: DailyState) => d.tasks.every((k) => (d.counts[k] ?? 0) >= dailyDef(k).goal);
