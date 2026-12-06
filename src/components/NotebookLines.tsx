/**
 * MEB standardı 4 çizgili, 3 aralıklı defter çizgileri (SVG içinde kullanılır).
 * y=0..3 birim; 1. ve 4. çizgi düz, ortadaki aralığı sınırlayan 2. ve 3. çizgi kesikli.
 * Orta aralık (küçük harf bölgesi) hafifçe renklendirilir.
 */
export function NotebookLines({ x, width }: { x: number; width: number }) {
  return (
    <g>
      <rect x={x} y={1} width={width} height={1} fill="#fef3c7" opacity={0.7} />
      <line x1={x} x2={x + width} y1={0} y2={0} stroke="#ef4444" strokeWidth={0.025} />
      <line x1={x} x2={x + width} y1={1} y2={1} stroke="#3b82f6" strokeWidth={0.02} strokeDasharray="0.08 0.06" />
      <line x1={x} x2={x + width} y1={2} y2={2} stroke="#3b82f6" strokeWidth={0.02} strokeDasharray="0.08 0.06" />
      <line x1={x} x2={x + width} y1={3} y2={3} stroke="#ef4444" strokeWidth={0.025} />
    </g>
  );
}
