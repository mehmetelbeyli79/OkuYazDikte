import confetti from 'canvas-confetti';
import { pick } from './turkish';
import { speak } from './speech';

const PRAISE = ['Aferin sana!', 'Harikasın!', 'Süpersin!', 'Bravo!', 'Çok güzel okudun!', 'Muhteşem!', 'Tebrikler!'];

export function confettiBurst() {
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;
  const colors = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899'];
  confetti({ particleCount: 90, spread: 75, origin: { y: 0.65 }, colors, disableForReducedMotion: true });
  setTimeout(() => confetti({ particleCount: 50, angle: 60, spread: 60, origin: { x: 0 }, colors }), 200);
  setTimeout(() => confetti({ particleCount: 50, angle: 120, spread: 60, origin: { x: 1 }, colors }), 350);
}

/** Konfeti + sesli övgü. Söylenen övgüyü döndürür. */
export function celebrate(extra?: string): string {
  confettiBurst();
  const msg = pick(PRAISE) ?? 'Aferin!';
  void speak(extra ? `${msg} ${extra}` : msg, { pitch: 1.25 });
  return msg;
}
