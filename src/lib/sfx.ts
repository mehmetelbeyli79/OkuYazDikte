/**
 * Ses efektleri — tamamen Web Audio API ile sentezlenir (ses dosyası yok, çevrimdışı çalışır).
 * Tasarım ilkesi: neşeli ve yumuşak. Yanlış cevap sesi asla "ceza" gibi sert değildir.
 * AudioContext ilk dokunuşta oluşturulur (tarayıcı otomatik oynatma kuralı).
 */

type Wave = OscillatorType;

let ctx: AudioContext | null = null;
let master: GainNode | null = null;

function ac(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!ctx) {
    ctx = new Ctor();
    master = ctx.createGain();
    master.gain.value = 0.35; // konuşma sesinin önüne geçmesin
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

/** Tek nota: zarf (attack/decay) ile tıklamasız */
function tone(freq: number, start: number, dur: number, opts: { type?: Wave; vol?: number; slideTo?: number } = {}) {
  const c = ac();
  if (!c || !master) return;
  const t0 = c.currentTime + start;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = opts.type ?? 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  if (opts.slideTo) osc.frequency.exponentialRampToValueAtTime(opts.slideTo, t0 + dur);
  const v = opts.vol ?? 0.6;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(v, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

/** Filtreli gürültü (patlama, roket, rüzgâr) */
function noise(start: number, dur: number, opts: { from?: number; to?: number; vol?: number; type?: BiquadFilterType } = {}) {
  const c = ac();
  if (!c || !master) return;
  const t0 = c.currentTime + start;
  const len = Math.max(1, Math.floor(c.sampleRate * dur));
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = opts.type ?? 'bandpass';
  f.frequency.setValueAtTime(opts.from ?? 1200, t0);
  if (opts.to) f.frequency.exponentialRampToValueAtTime(opts.to, t0 + dur);
  const g = c.createGain();
  const v = opts.vol ?? 0.5;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(v, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(f).connect(g).connect(master);
  src.start(t0);
  src.stop(t0 + dur + 0.05);
}

const NOTE = { C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A5: 880, C6: 1046.5, E6: 1318.5, G4: 392, C4: 261.63, E4: 329.63 };

export const sfx = {
  /** Doğru: yükselen iki nota "ting-ting" */
  correct() {
    tone(NOTE.E5, 0, 0.18, { type: 'triangle' });
    tone(NOTE.C6, 0.1, 0.3, { type: 'triangle' });
  },
  /** Yanlış: yumuşak, aşağı kayan "boing" (ceza değil, "bir daha" hissi) */
  wrong() {
    tone(330, 0, 0.32, { type: 'sine', slideTo: 200, vol: 0.45 });
  },
  /** Balon patlaması */
  pop() {
    noise(0, 0.12, { from: 2500, to: 600, vol: 0.7, type: 'bandpass' });
    tone(900, 0, 0.08, { type: 'square', slideTo: 300, vol: 0.15 });
  },
  /** Turbo / hızlanma */
  turbo() {
    tone(220, 0, 0.5, { type: 'sawtooth', slideTo: 880, vol: 0.18 });
    noise(0, 0.5, { from: 400, to: 3000, vol: 0.25 });
  },
  /** Yavaşlama */
  slow() {
    tone(300, 0, 0.45, { type: 'sawtooth', slideTo: 110, vol: 0.12 });
  },
  /** Zıplama (astronot taşa atlar) */
  jump() {
    tone(400, 0, 0.18, { type: 'sine', slideTo: 900, vol: 0.4 });
  },
  /** Roket fırlatma: alçak gümbürtü + yükselen ıslık */
  launch() {
    noise(0, 1.6, { from: 150, to: 900, vol: 0.6, type: 'lowpass' });
    tone(180, 0.2, 1.4, { type: 'sawtooth', slideTo: 1200, vol: 0.1 });
  },
  /** Drone iniş: inen ton + küçük "tık" */
  land() {
    tone(700, 0, 0.35, { type: 'triangle', slideTo: 350, vol: 0.35 });
    tone(NOTE.G5, 0.38, 0.12, { type: 'square', vol: 0.12 });
  },
  /** Tur tamamlandı: kısa arpej */
  win() {
    [NOTE.C5, NOTE.E5, NOTE.G5, NOTE.C6].forEach((f, i) => tone(f, i * 0.1, 0.35, { type: 'triangle' }));
  },
  /** Ok atışı: yay gerilmesi + vınlayan uçuş + saplanma "tok" */
  arrow() {
    tone(160, 0, 0.12, { type: 'triangle', slideTo: 90, vol: 0.3 });
    noise(0.08, 0.35, { from: 3000, to: 900, vol: 0.35, type: 'bandpass' });
    tone(220, 0.42, 0.09, { type: 'square', slideTo: 120, vol: 0.25 });
  },
  /** Drone vızıltısı + tarama bip'leri */
  droneScan() {
    tone(180, 0, 1.1, { type: 'sawtooth', vol: 0.06 });
    tone(186, 0, 1.1, { type: 'sawtooth', vol: 0.06 });
    [0.25, 0.5, 0.75].forEach((t, i) => tone(1200 + i * 200, t, 0.08, { type: 'sine', vol: 0.3 }));
  },
  /** Zaman bükümü: yavaşlayan, dalgalanan iniş */
  timeWarp() {
    tone(900, 0, 1.2, { type: 'sine', slideTo: 140, vol: 0.35 });
    tone(1350, 0.05, 1.1, { type: 'triangle', slideTo: 210, vol: 0.15 });
    noise(0, 1.0, { from: 2000, to: 200, vol: 0.12, type: 'lowpass' });
  },
  /** Zaman normale döndü */
  timeResume() {
    tone(200, 0, 0.4, { type: 'sine', slideTo: 800, vol: 0.25 });
  },
  /** Combo: hızlı yükselen arpej (seviye arttıkça daha tiz) */
  combo(level = 1) {
    const base = 1 + Math.min(level, 4) * 0.12;
    [NOTE.C5, NOTE.E5, NOTE.G5].forEach((f, i) => tone(f * base, i * 0.06, 0.16, { type: 'square', vol: 0.14 }));
    tone(NOTE.C6 * base, 0.2, 0.3, { type: 'triangle', vol: 0.3 });
  },
  /** Kalkan hatayı engelledi: metalik "ting" */
  shield() {
    tone(1568, 0, 0.5, { type: 'triangle', vol: 0.35 });
    tone(2093, 0.02, 0.45, { type: 'sine', vol: 0.2 });
    tone(2637, 0.04, 0.4, { type: 'sine', vol: 0.12 });
  },
  /** Kalp kaybı: yumuşak inen iki nota */
  heartLost() {
    tone(NOTE.E5, 0, 0.18, { type: 'triangle', vol: 0.3 });
    tone(NOTE.C5 * 0.9, 0.16, 0.3, { type: 'triangle', vol: 0.3 });
  },
  /** Kahraman gücü etkinleşti */
  power() {
    tone(NOTE.G4, 0, 0.12, { type: 'square', vol: 0.12 });
    tone(NOTE.C5, 0.08, 0.12, { type: 'square', vol: 0.12 });
    tone(NOTE.G5, 0.16, 0.4, { type: 'triangle', vol: 0.3 });
    noise(0.1, 0.4, { from: 600, to: 4000, vol: 0.12 });
  },
  /** Bölüm geçme: zafer fanfarı (kısa) */
  stageClear() {
    const seq: [number, number, number][] = [
      [NOTE.C5, 0, 0.12],
      [NOTE.C5, 0.13, 0.12],
      [NOTE.C5, 0.26, 0.12],
      [NOTE.C5, 0.4, 0.3],
      [NOTE.A5 * 0.9, 0.72, 0.3],
      [NOTE.D5 * 1.12, 1.04, 0.3],
      [NOTE.C6, 1.36, 0.8],
    ];
    for (const [f, t, d] of seq) {
      tone(f, t, d, { type: 'square', vol: 0.14 });
      tone(f / 2, t, d, { type: 'triangle', vol: 0.2 });
    }
  },
  /** Tren düdüğü: iki tonlu akor "düüüt-düt" + buhar */
  whistle() {
    const chord = [523.25, 659.25, 783.99];
    for (const [t, d] of [[0, 0.55], [0.65, 0.9]] as const) chord.forEach((f) => tone(f, t, d, { type: 'sawtooth', vol: 0.07 }));
    noise(0, 1.5, { from: 3000, to: 1200, vol: 0.12, type: 'highpass' });
  },
  /** Vagon bağlanma "çat" */
  couple() {
    tone(180, 0, 0.08, { type: 'square', vol: 0.25, slideTo: 90 });
    noise(0, 0.07, { from: 1800, vol: 0.4 });
  },
  /** Kilit çarkı tıkırtısı */
  click() {
    tone(1800, 0, 0.03, { type: 'square', vol: 0.12 });
  },
  /** Kilit açıldı: mekanik "klak" + parıltı */
  unlock() {
    tone(220, 0, 0.1, { type: 'square', vol: 0.3, slideTo: 110 });
    noise(0.02, 0.12, { from: 1500, vol: 0.4 });
    [NOTE.C6, NOTE.E6, NOTE.G5 * 2].forEach((f, i) => tone(f, 0.2 + i * 0.08, 0.35, { type: 'sine', vol: 0.22 }));
  },
  /** Süre azalıyor: hafif tik */
  tick() {
    tone(1000, 0, 0.04, { type: 'sine', vol: 0.18 });
  },
  /** Enerji bağı: yükselen elektrik vızıltısı */
  link() {
    tone(300, 0, 0.35, { type: 'sawtooth', slideTo: 1200, vol: 0.1 });
    tone(NOTE.G5, 0.25, 0.25, { type: 'triangle', vol: 0.3 });
  },
  /** Satın alma: kasa "çiling" */
  purchase() {
    [NOTE.E6, NOTE.G5 * 2, NOTE.C6 * 2].forEach((f, i) => tone(f, i * 0.07, 0.25, { type: 'sine', vol: 0.25 }));
    noise(0, 0.15, { from: 6000, vol: 0.15, type: 'highpass' });
  },
  /** Çeşme Yolu: taş döndürme — yumuşak tahta "tok" */
  rotate() {
    tone(520, 0, 0.07, { type: 'sine', vol: 0.18, slideTo: 420 });
  },
  /** Su damlası: kısa, yükselen "plip" */
  drop() {
    tone(900, 0, 0.12, { type: 'sine', vol: 0.2, slideTo: 1600 });
  },
  /** Sakin müzik notası (pentatonik, uzun ve yumuşak) */
  calmNote(freq: number) {
    tone(freq, 0, 2.4, { type: 'sine', vol: 0.09 });
    tone(freq * 2, 0.02, 1.6, { type: 'triangle', vol: 0.025 });
  },
  /** Bahçe sulandı: yumuşak çan arpeji */
  bloom() {
    [NOTE.C5, NOTE.E5, NOTE.G5, NOTE.C6, NOTE.E6].forEach((f, i) => tone(f, i * 0.12, 1.2, { type: 'sine', vol: 0.2 }));
  },
  /** Rütbe atlama fanfarı: "ta-ta-ta-taaa" + akor */
  fanfare() {
    const seq: [number, number, number][] = [
      [NOTE.G4, 0, 0.14],
      [NOTE.C5, 0.15, 0.14],
      [NOTE.E5, 0.3, 0.14],
      [NOTE.G5, 0.45, 0.5],
      [NOTE.E5, 0.75, 0.14],
      [NOTE.G5, 0.9, 0.9],
    ];
    for (const [f, t, d] of seq) {
      tone(f, t, d, { type: 'square', vol: 0.18 });
      tone(f * 2, t, d, { type: 'triangle', vol: 0.15 });
    }
    // final akoru
    [NOTE.C5, NOTE.E5, NOTE.G5, NOTE.C6].forEach((f) => tone(f, 0.9, 1.1, { type: 'triangle', vol: 0.22 }));
  },
};
