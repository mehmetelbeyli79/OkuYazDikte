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
