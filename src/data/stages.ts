/**
 * MACERA HARİTASI — her oyunda 10 bölüm.
 * Bölüm 5 "Ara Görev", Bölüm 10 "Büyük Hazine Sandığı": daha uzun ve zor, ekstra bonus verir.
 */

export type GameId = 'araba' | 'balon' | 'roket' | 'drone' | 'tren' | 'sifre' | 'av' | 'ikiz';
export const GAME_IDS: GameId[] = ['araba', 'balon', 'roket', 'drone', 'tren', 'sifre', 'av', 'ikiz'];
export const STAGE_COUNT = 10;
export const MAX_HEARTS = 3;

export interface StageConfig {
  n: number;
  /** Bu bölümdeki soru sayısı */
  questions: number;
  special?: 'ara-gorev' | 'hazine';
  /** Hareket hızı çarpanı (araba, balon) */
  speed: number;
  /** Fazladan çeldirici sayısı (oyun kendi tabanına ekler) */
  extraDistractors: number;
  /** Uzun (3+ heceli) kelimeleri tercih et */
  preferLong: boolean;
  /** Bölüm sonu ek yıldız */
  bonus: number;
}

export function stageConfig(n: number): StageConfig {
  if (n === 5) return { n, questions: 5, special: 'ara-gorev', speed: 1.25, extraDistractors: 1, preferLong: false, bonus: 10 };
  if (n === 10) return { n, questions: 6, special: 'hazine', speed: 1.5, extraDistractors: 2, preferLong: true, bonus: 25 };
  return {
    n,
    questions: n < 5 ? 4 : 5,
    speed: 1 + (n - 1) * 0.07,
    extraDistractors: n >= 7 ? 2 : n >= 4 ? 1 : 0,
    preferLong: n >= 8,
    bonus: 0,
  };
}

export const STAGE_TITLES: Record<number, string> = { 5: 'Ara Görev', 10: 'Büyük Hazine Sandığı' };

/** Bölüm yıldızı: kalan cana göre 1–3 */
export const stageStarsFor = (heartsLeft: number) => Math.max(1, Math.min(3, heartsLeft));

/**
 * Puanlama:
 *  - İlk denemede doğru: 2, tekrar deneyerek doğru: 1 puan
 *  - Combo: üst üste 3+ doğru ×2 (İcat Turbo'su açıksa ×4)
 *  - Bölüm sonu: bölüm yıldızı × 2 + özel bölüm bonusu
 */
export const POINTS_FIRST_TRY = 2;
export const POINTS_RETRY = 1;
export const COMBO_AT = 3;
