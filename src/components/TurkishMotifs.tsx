import { useId } from 'react';

/**
 * Türkiye temalı süsler: Türk bayrağı (Bayrak Kanunu oranları), lale logosu ve İznik çinisi bordürü.
 */

/** Türk bayrağı — 3:2 oran, hilal ve yıldız resmî ölçülere göre (G = 60000 birim). */
export function TurkFlag({ className = 'h-8', waving = true }: { className?: string; waving?: boolean }) {
  return (
    <svg
      viewBox="0 -30000 90000 60000"
      className={`${className} ${waving ? 'animate-flag' : ''} rounded-[3px] shadow-md`}
      role="img"
      aria-label="Türk bayrağı"
    >
      <rect x="0" y="-30000" width="90000" height="60000" fill="#E30A17" />
      <path
        fill="#fff"
        d="m41750 0 13568-4408-8386 11541v-14266l8386 11541zm925 8021a15000 15000 0 1 1 0-16042 12000 12000 0 1 0 0 16042z"
      />
    </svg>
  );
}

/** Lale logosu — Türk sanatının simgesi, kırmızı çini zemin üzerinde */
export function TulipLogo({ size = 56 }: { size?: number }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden className="drop-shadow-lg">
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f43f5e" />
          <stop offset="1" stopColor="#b80d1e" />
        </linearGradient>
        <linearGradient id={`${id}-p`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#ffe4e6" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="18" fill={`url(#${id}-bg)`} />
      <rect x="3" y="3" width="58" height="58" rx="15" fill="none" stroke="#fde68a" strokeWidth="1.5" opacity="0.7" />
      {/* sap ve yapraklar */}
      <path d="M32 54 V36" stroke="#a7f3d0" strokeWidth="3" strokeLinecap="round" />
      <path d="M32 50 C24 48 19 42 18 35 C25 37 30 42 32 50 Z" fill="#6ee7b7" />
      <path d="M32 47 C39 45 44 40 46 33 C39 35 34 40 32 47 Z" fill="#a7f3d0" />
      {/* lale çiçeği: üç taç yaprak, sivri uçlu klasik Osmanlı lalesi */}
      <path d="M32 38 C23 36 20 26 23 14 C26 20 29 22 32 22 C35 22 38 20 41 14 C44 26 41 36 32 38 Z" fill={`url(#${id}-p)`} />
      <path d="M32 38 C28 32 28 20 32 9 C36 20 36 32 32 38 Z" fill="#fff" stroke="#fecdd3" strokeWidth="1" />
    </svg>
  );
}

/** İznik çinisi bordürü — kobalt, turkuaz ve mercan kırmızısı rozet ve lale deseni */
/** scale: desen ölçeği; bordür yüksekliği 20 × scale piksel olmalı */
export function CiniBand({ className = 'h-5', scale = 1 }: { className?: string; scale?: number }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg className={`block w-full ${className}`} preserveAspectRatio="none" aria-hidden>
      <defs>
        <pattern id={`${id}-c`} width="40" height="20" patternUnits="userSpaceOnUse" patternTransform={`scale(${scale})`}>
          <rect width="40" height="20" fill="#fffdf7" />
          <path d="M0 0 H40 M0 20 H40" stroke="#1e3a8a" strokeWidth="3" />
          {/* rozet */}
          <circle cx="10" cy="10" r="5" fill="#0e9aa7" />
          <circle cx="10" cy="10" r="2" fill="#fff" />
          {[0, 90, 180, 270].map((a) => (
            <ellipse key={a} cx="10" cy="4.2" rx="1.6" ry="2.2" fill="#1e40af" transform={`rotate(${a} 10 10)`} />
          ))}
          {/* küçük lale */}
          <path d="M30 15 C26 14 25 9 26.5 5 C28 7.5 29 8 30 8 C31 8 32 7.5 33.5 5 C35 9 34 14 30 15 Z" fill="#dc2626" />
          <path d="M30 15 V18" stroke="#059669" strokeWidth="1.2" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id}-c)`} />
    </svg>
  );
}
