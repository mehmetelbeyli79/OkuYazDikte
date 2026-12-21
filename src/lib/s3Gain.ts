/**
 * 3. sınıf denemesi yıldızı: her 5 doğruya 1; ilk kez %80 ve üstüne +5.
 * Sorular sabit olduğu için tekrar çözmede yalnız en iyi sonucun üstüne çıkılan kısım ödüllendirilir.
 */
export const s3Gain = (correct: number, total: number, prevBest: number) => {
  const pct = total ? Math.round((correct / total) * 100) : 0;
  const prev = Math.floor(Math.round((prevBest * total) / 100) / 5);
  return Math.max(0, Math.floor(correct / 5) - prev) + (pct >= 80 && prevBest < 80 ? 5 : 0);
};
/** Öğrenerek çözme: bütün soruları ilk kez cevaplama */
export const s3LearnGain = 3;
