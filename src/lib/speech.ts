/**
 * Ses servisleri: Türkçe metin okuma (TTS) ve konuşma tanıma.
 *
 * Tarayıcı / PWA: Web Speech API (speechSynthesis + SpeechRecognition, lang 'tr-TR').
 * Android (Capacitor): WebView'de Web Speech API bulunmadığı için, kuruluysa yerel eklentiler
 * kullanılır — paket importu gerekmez, `registerPlugin` adla bağlanır:
 *   - @capacitor-community/text-to-speech  → 'TextToSpeech'
 *   - @capacitor-community/speech-recognition → 'SpeechRecognition'
 */
import { Capacitor, registerPlugin } from '@capacitor/core';
import { isVowel } from '../data/mebCurriculum';
import { clipKey, getClip, hasClip } from './audioStore';
import { bundledLetterUrl } from '../data/bundledSounds';
import { cloudActive, getCloudClip } from './cloudVoice';

const LANG = 'tr-TR';

// ---------------------------------------------------------------- TTS
interface NativeTtsPlugin {
  speak(o: { text: string; lang: string; rate: number; pitch: number; volume: number }): Promise<void>;
  stop(): Promise<void>;
}
const NativeTts = registerPlugin<NativeTtsPlugin>('TextToSpeech');
const nativeTtsAvailable = () => Capacitor.isNativePlatform() && Capacitor.isPluginAvailable('TextToSpeech');

let baseRate = 0.75;
let repeatSyllables = true;
let preferredVoice = '';
export type VoiceGender = 'erkek' | 'kadin' | 'farketmez';
let preferredGender: VoiceGender = 'erkek';
/** Ses kalınlığı çarpanı (1 = doğal; 0.7 civarı kadın sesini kalınlaştırır) */
let userPitch = 1;
let trVoice: SpeechSynthesisVoice | null = null;
const voiceListeners = new Set<() => void>();

const isTurkish = (v: SpeechSynthesisVoice) => v.lang?.toLowerCase().replace('_', '-').startsWith('tr');

/**
 * Ses kalitesi puanı: çocuk kulağına en doğal gelen sesler önce.
 *  - Microsoft Edge doğal sesleri (Emel / Ahmet "Online (Natural)") en akıcı ve sıcak seslerdir; Emel önce.
 *  - Apple "Premium / Enhanced" (Yelda, Cem) sesleri
 *  - Google Türkçe (Chrome, Android)
 *  - diğer çevrimiçi sesler, en son eski yerel masaüstü sesleri (Tolga vb.)
 */
export function voiceScore(v: SpeechSynthesisVoice): number {
  const n = v.name.toLowerCase();
  let score = 1;
  if (n.includes('natural') || n.includes('neural')) score = 6;
  else if (n.includes('premium')) score = 5.5;
  else if (n.includes('enhanced') || n.includes('geliştirilmiş')) score = 5;
  else if (n.includes('google')) score = 4;
  else if (!v.localService || n.includes('online')) score = 3;
  return score;
}

/**
 * Sesin cinsiyeti (adından). Bilinmiyorsa null: Android Chrome tek bir "Türkçe" ses verir; onun
 * kadın mı erkek mi olacağı telefonun Metin Okuma ayarındaki seçili sese bağlıdır.
 */
export function voiceGender(v: SpeechSynthesisVoice): 'erkek' | 'kadin' | null {
  const n = v.name.toLowerCase();
  if (/female|kadın|kadin|emel|yelda|seda|filiz|zeynep|google türkçe|google turkish/.test(n)) return 'kadin';
  if (/\bmale\b|erkek|tolga|ahmet|\bcem\b|emre|kerem|murat/.test(n)) return 'erkek';
  return null;
}

/** Sıralama puanı: önce istenen ses tipi (erkek/kadın), sonra kalite */
function rankScore(v: SpeechSynthesisVoice): number {
  const g = voiceGender(v);
  const genderBonus = preferredGender === 'farketmez' || !g ? 0 : g === preferredGender ? 10 : -10;
  return genderBonus + voiceScore(v);
}

/** Ayarlar'da gösterilen kalite etiketi */
export function voiceQualityLabel(v: SpeechSynthesisVoice): string {
  const sc = voiceScore(v);
  return sc >= 6 ? '⭐ Doğal ses' : sc >= 5 ? '⭐ Gelişmiş ses' : sc >= 4 ? 'Google sesi' : sc >= 3 ? 'Çevrimiçi ses' : 'Standart ses';
}

const isNaturalVoice = (v: SpeechSynthesisVoice | null) => !!v && voiceScore(v) >= 5;

export function listTurkishVoices(): SpeechSynthesisVoice[] {
  if (typeof speechSynthesis === 'undefined') return [];
  return speechSynthesis
    .getVoices()
    .filter(isTurkish)
    .sort((a, b) => rankScore(b) - rankScore(a));
}

function pickVoice() {
  const tr = listTurkishVoices();
  trVoice = tr.find((v) => v.name === preferredVoice) ?? tr[0] ?? null;
  voiceListeners.forEach((fn) => fn());
}
if (typeof speechSynthesis !== 'undefined') {
  pickVoice();
  speechSynthesis.addEventListener?.('voiceschanged', pickVoice);
}

export function onVoicesChanged(fn: () => void): () => void {
  voiceListeners.add(fn);
  return () => voiceListeners.delete(fn);
}

export const ttsSupported = () => nativeTtsAvailable() || typeof speechSynthesis !== 'undefined';
export const hasTurkishVoice = () => nativeTtsAvailable() || trVoice !== null;
export const turkishVoiceName = () => (nativeTtsAvailable() ? 'Android yerel ses' : trVoice?.name ?? null);

export function setSpeechPrefs(p: { rate?: number; voiceName?: string; repeatSyllables?: boolean; gender?: VoiceGender; pitch?: number }) {
  if (p.pitch !== undefined) userPitch = Math.min(1.4, Math.max(0.5, p.pitch));
  if (p.gender !== undefined && p.gender !== preferredGender) {
    preferredGender = p.gender;
    pickVoice();
  }
  if (p.rate !== undefined) baseRate = Math.min(1.2, Math.max(0.4, p.rate));
  if (p.repeatSyllables !== undefined) repeatSyllables = p.repeatSyllables;
  if (p.voiceName !== undefined && p.voiceName !== preferredVoice) {
    preferredVoice = p.voiceName;
    pickVoice();
  }
}
export const getSpeechRate = () => baseRate;

// ---- kayıtlı ses çalma
let currentAudio: HTMLAudioElement | null = null;
function playBlob(blob: Blob, rate = 1): Promise<boolean> {
  const url = URL.createObjectURL(blob);
  return playUrl(url, rate).then((ok) => {
    URL.revokeObjectURL(url);
    return ok;
  });
}

/** Her konuşma isteği ve stopSpeaking bu sayacı artırır: gecikmeli (bulut) ses eski istekse çalınmaz */
let speechGen = 0;

/** Adresteki sesi çalar; true = ses gerçekten çalmaya başladı (dosya yok/bozuksa false) */
function playUrl(url: string, rate = 1): Promise<boolean> {
  stopSpeaking();
  return new Promise((resolve) => {
    const a = new Audio(url);
    a.playbackRate = rate;
    a.preservesPitch = true;
    currentAudio = a;
    let ok = false;
    a.onplaying = () => (ok = true);
    const done = () => {
      if (currentAudio === a) currentAudio = null;
      resolve(ok);
    };
    a.onended = done;
    a.onerror = done;
    a.onpause = done;
    a.play().catch(done);
  });
}

/** Kayıt varsa çalar ve true döner */
export async function playClipIfAny(key: string): Promise<boolean> {
  if (!hasClip(key)) return false;
  const blob = await getClip(key);
  if (!blob) return false;
  await playBlob(blob);
  return true;
}

export interface SpeakOptions {
  /** Temel hıza göre çarpan (1 = ayarlanan hız) */
  rateFactor?: number;
  pitch?: number;
  /** Kayıtlı sesleri yok say (yalnızca TTS) */
  ttsOnly?: boolean;
}

async function ttsSpeak(text: string, rate: number, pitch: number): Promise<void> {
  if (nativeTtsAvailable()) {
    try {
      await NativeTts.stop().catch(() => undefined);
      await NativeTts.speak({ text, lang: LANG, rate, pitch, volume: 1 });
    } catch {
      /* sessizce geç */
    }
    return;
  }
  if (typeof speechSynthesis === 'undefined') return;
  // Uzun metinler: Chrome ~15 sn sonra okumayı kesiyor; cümle cümle okumak hem güvenli hem daha doğal duraklamalı
  if (text.length > 140) {
    const parts = text.match(/[^.!?…]+[.!?…]*\s*/g)?.map((t) => t.trim()).filter(Boolean) ?? [text];
    if (parts.length > 1) {
      const gen = speechGen;
      for (const part of parts) {
        if (gen !== speechGen) return;
        await ttsSpeak(part, rate, pitch);
      }
      return;
    }
  }
  // Doğal (sinirsel) seslerde perde oynamak sesi yapay yapar
  // Doğal seslerde yalnızca kullanıcının kalınlık ayarı uygulanır (ek perde oyunu sesi yapay yapar)
  const finalPitch = Math.min(2, Math.max(0.1, isNaturalVoice(trVoice) ? userPitch : pitch * userPitch));
  return new Promise<void>((resolve) => {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = LANG;
    if (trVoice) u.voice = trVoice;
    u.rate = rate;
    u.pitch = finalPitch;
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      clearTimeout(guard);
      resolve();
    };
    u.onend = finish;
    u.onerror = finish;
    // Bazı tarayıcılarda onend hiç tetiklenmez: metin uzunluğuna göre emniyet süresi
    const guard = setTimeout(finish, 1500 + (text.length * 180) / rate);
    speechSynthesis.speak(u);
  });
}

/**
 * Metni Türkçe okur; bitince çözülür, hata fırlatmaz.
 * Öğretmen/veli bu metni Ses Stüdyosu'nda kaydettiyse kayıt çalınır.
 */
export async function speak(text: string, opts: SpeakOptions = {}): Promise<void> {
  const gen = ++speechGen;
  if (!opts.ttsOnly && (await playClipIfAny(clipKey('metin', text)))) return;
  const letters = text.replace(/[^\p{L}]/gu, '');
  if (!letters) return;
  // Bulut sesi (isteğe bağlı): doğal öğretmen sesi, önbellekten anında
  if (cloudActive()) {
    const blob = await getCloudClip(text);
    if (gen !== speechGen) return; // bu arada başka bir şey okunmaya başlandı / durduruldu
    if (blob) {
      // hız ayarı: üretilen ses zaten yavaş; ayar ve çarpan yumuşatılarak uygulanır
      const r = (baseRate / 0.75) * (opts.rateFactor ?? 1);
      const rate = Math.min(1.15, Math.max(0.7, 0.85 + (r - 1) * 0.5));
      if (await playBlob(blob, rate)) return;
    }
  }
  if (gen !== speechGen) return;
  // Çok kısa metinler (hece) motorlarda yutulur: ek yavaşlatma
  const shortFactor = letters.length <= 3 ? 0.8 : 1;
  await ttsSpeak(text, baseRate * (opts.rateFactor ?? 1) * shortFactor, opts.pitch ?? 1.05);
}

/** Hece okuma: yavaş, gerekirse iki kez ("na … na") — kısa heceler tek seferde anlaşılmıyor */
export async function speakSyllable(syl: string, opts: { once?: boolean } = {}) {
  const clean = syl.replace(/[^\p{L}]/gu, '').toLocaleLowerCase('tr-TR');
  if (!clean) return;
  await speak(clean, { rateFactor: 0.7 });
  if (repeatSyllables && !opts.once && !hasClip(clipKey('metin', clean))) {
    await new Promise((r) => setTimeout(r, 450));
    await speak(clean, { rateFactor: 0.7 });
  }
}

/** Parçaları (ör. heceleri) aralarında duraklama ile sırayla okur */
export async function speakSequence(parts: string[], gapMs = 450, opts: SpeakOptions = { rateFactor: 0.7 }) {
  for (const p of parts) {
    await speak(p, opts);
    await new Promise((r) => setTimeout(r, gapMs));
  }
}

export type LetterSoundSource = 'kayit' | 'hazir' | 'unlu' | 'hece';

/**
 * Harfin SESİNİ çalar (Maarif Modeli: harf adı değil, ses).
 * 1) Öğretmen/veli kaydı varsa onu çalar ("nnn", kısa "t").
 * 2) Uygulamayla gelen hazır insan sesi varsa onu çalar (Wikimedia, CC BY-SA).
 * 3) Ünlüyse TTS ile söyler.
 * 4) Ünsüz ve kayıt yoksa: TTS ünsüzü tek başına söyleyemez (harf adını okur: "ne", "te"),
 *    bu yüzden ses hecelerle hissettirilir: "an … na".
 */
export async function speakLetterSound(letter: string): Promise<LetterSoundSource> {
  if (await playClipIfAny(clipKey('harf', letter))) return 'kayit';
  const url = bundledLetterUrl(letter);
  if (url && (await playUrl(url))) return 'hazir';
  if (isVowel(letter)) {
    await speak(letter, { rateFactor: 0.6, ttsOnly: true });
    return 'unlu';
  }
  if (letter === 'ğ') {
    await speakSequence(['ağ', 'dağ'], 500);
    return 'hece';
  }
  await speakSyllable(`a${letter}`, { once: true });
  await new Promise((r) => setTimeout(r, 400));
  await speakSyllable(`${letter}a`, { once: true });
  return 'hece';
}

export function stopSpeaking() {
  speechGen++;
  if (currentAudio) {
    const a = currentAudio;
    currentAudio = null;
    a.pause();
  }
  if (nativeTtsAvailable()) {
    NativeTts.stop().catch(() => undefined);
    return;
  }
  if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
}

// ---------------------------------------------------------------- Konuşma tanıma
export type RecognitionErrorKind = 'unsupported' | 'not-allowed' | 'no-speech' | 'network' | 'aborted' | 'other';

export class RecognitionError extends Error {
  constructor(public kind: RecognitionErrorKind, message?: string) {
    super(message ?? kind);
  }
}

interface NativeSrPlugin {
  available(): Promise<{ available: boolean }>;
  checkPermissions(): Promise<{ speechRecognition: string }>;
  requestPermissions(): Promise<{ speechRecognition: string }>;
  start(o: { language: string; maxResults: number; prompt?: string; partialResults: boolean; popup: boolean }): Promise<{ matches?: string[] }>;
  stop(): Promise<void>;
}
const NativeSr = registerPlugin<NativeSrPlugin>('SpeechRecognition');
const nativeSrAvailable = () => Capacitor.isNativePlatform() && Capacitor.isPluginAvailable('SpeechRecognition');

// Web Speech API tipleri (TS DOM kütüphanesinde standart değil)
interface WebSpeechResultEvent {
  results: ArrayLike<ArrayLike<{ transcript: string; confidence: number }> & { isFinal: boolean }>;
}
interface WebSpeechRecognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: WebSpeechResultEvent) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}
type WebSpeechCtor = new () => WebSpeechRecognition;

function webSpeechCtor(): WebSpeechCtor | null {
  const w = window as unknown as { SpeechRecognition?: WebSpeechCtor; webkitSpeechRecognition?: WebSpeechCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export const recognitionSupported = () => nativeSrAvailable() || webSpeechCtor() !== null;

export interface ListenHandle {
  /** Tanınan alternatif metinler (en olası ilk sırada) */
  result: Promise<string[]>;
  stop(): void;
}

/**
 * Tek seferlik dinleme. MUTLAKA bir kullanıcı dokunuşu içinden çağrılmalıdır
 * (tarayıcılar mikrofon iznini ancak kullanıcı etkileşimiyle ister).
 */
export function listenOnce(timeoutMs = 8000): ListenHandle {
  if (nativeSrAvailable()) {
    const result = (async () => {
      const { available } = await NativeSr.available();
      if (!available) throw new RecognitionError('unsupported');
      let perm = await NativeSr.checkPermissions();
      if (perm.speechRecognition !== 'granted') perm = await NativeSr.requestPermissions();
      if (perm.speechRecognition !== 'granted') throw new RecognitionError('not-allowed');
      const r = await NativeSr.start({ language: LANG, maxResults: 5, partialResults: false, popup: false });
      if (!r.matches?.length) throw new RecognitionError('no-speech');
      return r.matches;
    })();
    return { result, stop: () => void NativeSr.stop().catch(() => undefined) };
  }

  const Ctor = webSpeechCtor();
  if (!Ctor) return { result: Promise.reject(new RecognitionError('unsupported')), stop: () => undefined };

  const rec = new Ctor();
  rec.lang = LANG;
  rec.continuous = false;
  rec.interimResults = false;
  rec.maxAlternatives = 5;

  let timer: ReturnType<typeof setTimeout> | undefined;
  const result = new Promise<string[]>((resolve, reject) => {
    let alternatives: string[] = [];
    let error: RecognitionError | null = null;
    rec.onresult = (e) => {
      const last = e.results[e.results.length - 1];
      alternatives = Array.from({ length: last.length }, (_, i) => last[i].transcript).filter(Boolean);
    };
    rec.onerror = (e) => {
      const map: Record<string, RecognitionErrorKind> = {
        'not-allowed': 'not-allowed',
        'service-not-allowed': 'not-allowed',
        'no-speech': 'no-speech',
        network: 'network',
        aborted: 'aborted',
        'audio-capture': 'not-allowed',
      };
      error = new RecognitionError(map[e.error] ?? 'other', e.error);
    };
    rec.onend = () => {
      clearTimeout(timer);
      if (alternatives.length) resolve(alternatives);
      else reject(error ?? new RecognitionError('no-speech'));
    };
    try {
      rec.start();
    } catch (err) {
      reject(new RecognitionError('other', String(err)));
    }
    timer = setTimeout(() => rec.stop(), timeoutMs);
  });
  return {
    result,
    stop: () => {
      clearTimeout(timer);
      try {
        rec.stop();
      } catch {
        /* zaten durmuş */
      }
    },
  };
}

export function recognitionErrorMessage(kind: RecognitionErrorKind): string {
  switch (kind) {
    case 'unsupported':
      return 'Bu tarayıcı konuşma tanımayı desteklemiyor (ör. Firefox). Chrome veya Edge kullanabilir ya da büyüğünle birlikte "Okudum" düğmesiyle devam edebilirsin.';
    case 'not-allowed':
      return `Mikrofon izni verilmedi. Büyüğün izni açabilir: ${micPermissionSteps().join(' ')}`;
    case 'no-speech':
      return 'Sesini duyamadım. Mikrofona biraz daha yakın ve yüksek sesle okur musun?';
    case 'network':
      return 'Konuşma tanıma için internet bağlantısı gerekiyor.';
    case 'aborted':
      return 'Dinleme durduruldu.';
    default:
      return 'Bir şeyler ters gitti. Bir daha deneyelim mi?';
  }
}

// ---------------------------------------------------------------- Mikrofon izni yardımı
export type DevicePlatform = 'ios' | 'android' | 'masaustu';

export function devicePlatform(): DevicePlatform {
  const ua = navigator.userAgent;
  // iPadOS 13+ kendini Mac olarak tanıtır: dokunmatik Mac = iPad
  if (/iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'ios';
  if (/Android/i.test(ua)) return 'android';
  return 'masaustu';
}

/** Cihaza göre mikrofon iznini açma adımları (büyükler için, kısa cümleler) */
export function micPermissionSteps(p: DevicePlatform = devicePlatform()): string[] {
  if (p === 'ios')
    return [
      '1) Ayarlar uygulamasını aç, Safari’ye dokun, Mikrofon’u “İzin Ver” yap.',
      '2) Ayarlar › Genel › Klavye bölümünde “Dikteyi Etkinleştir”i aç (konuşma tanıma bunu kullanır).',
      '3) Sayfayı yenile; “Mikrofon kullanılsın mı?” sorusuna “İzin Ver” de.',
    ];
  if (p === 'android')
    return [
      '1) Chrome’da adres çubuğunun solundaki simgeye dokun, İzinler › Mikrofon’u aç.',
      '2) Olmazsa telefon Ayarlar › Uygulamalar › Chrome › İzinler › Mikrofon › “Uygulama kullanılırken izin ver”.',
      '3) Sayfayı yenile ve tekrar dene.',
    ];
  return [
    '1) Adres çubuğundaki kilit/ayar simgesine tıkla, Mikrofon’u “İzin ver” yap.',
    '2) Windows Ayarlar › Gizlilik ve güvenlik › Mikrofon bölümünde tarayıcının iznini aç.',
    '3) Sayfayı yenile.',
  ];
}

/** Mikrofon izin durumu (tarayıcı desteklemiyorsa 'bilinmiyor') */
export async function micPermissionState(): Promise<'granted' | 'denied' | 'prompt' | 'bilinmiyor'> {
  try {
    const st = await navigator.permissions.query({ name: 'microphone' as PermissionName });
    return st.state;
  } catch {
    return 'bilinmiyor';
  }
}

/** İzin penceresini açtırır (getUserMedia) ve hemen kapatır; true = izin var */
export async function requestMicPermission(): Promise<boolean> {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    stream.getTracks().forEach((t) => t.stop());
    return true;
  } catch {
    return false;
  }
}

/** Şu an kullanılan cihaz sesinin cinsiyeti (Android'de adından anlaşılamayabilir: null) */
export function currentVoiceGender(): 'erkek' | 'kadin' | null {
  return trVoice ? voiceGender(trVoice) : null;
}
