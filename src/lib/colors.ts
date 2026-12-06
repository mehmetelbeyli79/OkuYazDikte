/** Hece renkleri: ardışık heceler farklı renkte (yüksek kontrastlı, renk körlüğüne dayanıklı sıra) */
export const SYLLABLE_COLORS = ['#dc2626', '#2563eb', '#16a34a', '#c026d3', '#ea580c', '#0891b2'];
export const syllableColor = (i: number) => SYLLABLE_COLORS[i % SYLLABLE_COLORS.length];
