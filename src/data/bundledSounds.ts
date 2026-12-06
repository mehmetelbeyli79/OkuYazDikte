/**
 * Uygulamayla gelen hazır harf sesleri (public/audio/harf).
 *
 * Kaynak: Wikimedia Commons'taki IPA ses kayıtları (insan sesi).
 * Ünsüzler "[Ca aCa]" kayıtlarından yalnızca ünsüz bölümü kesilerek, ünlüler
 * tek ünlü kayıtlarından alınmıştır. Kesildi, 0.8–0.9 sn'ye uzatıldı, ses seviyesi
 * eşitlendi. Lisans: CC BY-SA 3.0 (türev dosyalar da aynı lisansla paylaşılır).
 *
 * Yalnızca TEK BAŞINA uzatılabilen sesler var (n, m, l, s, ş, z, j, f, h ve ünlüler).
 * Patlamalı ünsüzler (t, k, p, b, d, g, c, ç) ile r, y, v, ğ temiz kesilemediği için
 * yoktur; onlar hecelerle ("at … ta") veya Ses Stüdyosu kaydıyla verilir.
 */

export interface SoundCredit {
  letter: string;
  file: string;
  source: string;
  page: string;
  author: string;
  license: string;
}

const C = 'Peter Isotalo';
const V = 'Denelson83';
const page = (f: string) => `https://commons.wikimedia.org/wiki/File:${f.replace(/ /g, '_')}`;

const RAW: [letter: string, file: string, source: string, author: string][] = [
  ['n', 'n.wav', 'Alveolar nasal.ogg', C],
  ['m', 'm.wav', 'Bilabial nasal.ogg', C],
  ['l', 'l.wav', 'Alveolar lateral approximant.ogg', C],
  ['s', 's.wav', 'Voiceless alveolar sibilant.ogg', C],
  ['ş', 's-cengel.wav', 'Voiceless palato-alveolar sibilant.ogg', C],
  ['z', 'z.wav', 'Voiced alveolar sibilant.ogg', C],
  ['j', 'j.wav', 'Voiced palato-alveolar sibilant.ogg', C],
  ['f', 'f.wav', 'Voiceless labiodental fricative.ogg', C],
  ['h', 'h.wav', 'Voiceless glottal fricative.ogg', C],
  ['a', 'a.wav', 'Open front unrounded vowel.ogg', V],
  ['e', 'e.wav', 'Close-mid front unrounded vowel.ogg', V],
  ['ı', 'i-noktasiz.wav', 'Close back unrounded vowel.ogg', V],
  ['i', 'i.wav', 'Close front unrounded vowel.ogg', V],
  ['o', 'o.wav', 'Close-mid back rounded vowel.ogg', V],
  ['ö', 'o-nokta.wav', 'Close-mid front rounded vowel.ogg', V],
  ['u', 'u.wav', 'Close back rounded vowel.ogg', V],
  ['ü', 'u-nokta.wav', 'Close front rounded vowel.ogg', V],
];

export const SOUND_CREDITS: SoundCredit[] = RAW.map(([letter, file, source, author]) => ({
  letter,
  file,
  source,
  page: page(source),
  author,
  license: 'CC BY-SA 3.0',
}));

const BY_LETTER = new Map(SOUND_CREDITS.map((c) => [c.letter, c]));

/** Harf için hazır ses dosyasının göreli adresi (Capacitor/PWA için './' ile) ya da null */
export function bundledLetterUrl(letter: string): string | null {
  const c = BY_LETTER.get(letter);
  return c ? `./audio/harf/${c.file}` : null;
}

export const hasBundledLetter = (letter: string) => BY_LETTER.has(letter);
