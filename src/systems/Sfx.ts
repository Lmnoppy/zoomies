import Phaser from 'phaser';
import { AUDIO } from '../config/tuning';
import { settings } from './Settings';

/**
 * Tiny sound-effect synth on Web Audio. Every sound is a few lines of "recipe" instead of an audio
 * file, so there is nothing to download, load or credit (A1, A2). Real recorded sounds can replace
 * these later in the Audio play without changing callers.
 *
 * Java analogy: one shared instance per Game (like a singleton service), fetched with `Sfx.for(scene)`.
 */
export class Sfx {
  private static readonly instances = new WeakMap<Phaser.Game, Sfx>();
  private readonly ctx?: AudioContext;
  private readonly master?: GainNode;
  private noise?: AudioBuffer;

  static for(scene: Phaser.Scene): Sfx {
    let sfx = Sfx.instances.get(scene.game);
    if (!sfx) {
      sfx = new Sfx(scene.sound);
      Sfx.instances.set(scene.game, sfx);
    }
    return sfx;
  }

  private constructor(sound: Phaser.Sound.BaseSoundManager) {
    if (!(sound instanceof Phaser.Sound.WebAudioSoundManager)) return; // no Web Audio: stay silent
    this.ctx = sound.context;
    this.master = this.ctx.createGain();
    this.master.gain.value = settings().sound ? AUDIO.sfxVolume : 0;
    this.master.connect(this.ctx.destination);
  }

  /** Sound on/off changed in Settings. */
  refresh(): void {
    if (this.master) this.master.gain.value = settings().sound ? AUDIO.sfxVolume : 0;
  }

  jump(): void {
    this.tone({ type: 'sine', from: 320, to: 640, dur: 0.18, peak: 0.8 });
  }

  land(): void {
    this.tone({ type: 'sine', from: 150, to: 80, dur: 0.12, peak: 0.6 });
  }

  dash(): void {
    this.whoosh(0.35, 400, 1800, 0.9);
  }

  swap(): void {
    this.tone({ type: 'triangle', from: 660, dur: 0.08, peak: 0.6 });
    this.tone({ type: 'triangle', from: 880, dur: 0.12, peak: 0.6, delay: 0.07 });
  }

  /** Notes of the diamond ding scale (C major pentatonic, bright and happy). */
  static readonly DING_SCALE = [1047, 1175, 1319, 1568, 1760, 2093, 2349, 2637];

  /** Diamond pickup: `step` climbs the scale for quick pickups (see DiamondBag). */
  ding(step: number): void {
    this.tone({ type: 'triangle', from: Sfx.DING_SCALE[step], dur: 0.14, peak: 0.4 });
    this.tone({ type: 'sine', from: Sfx.DING_SCALE[step] * 2, dur: 0.1, peak: 0.15, delay: 0.02 });
  }

  /** Bounce pad: a big springy boing. */
  bounce(): void {
    this.tone({ type: 'sine', from: 180, to: 720, dur: 0.32, peak: 0.8 });
  }

  /** A space rock bump (card 024): a soft, low, wobbly boing. Nothing is lost. */
  boing(): void {
    this.tone({ type: 'sine', from: 260, to: 150, dur: 0.22, peak: 0.45 });
    this.tone({ type: 'sine', from: 390, to: 300, dur: 0.16, peak: 0.15, delay: 0.05 });
  }

  /** End-of-level party: a happy little fanfare (a bagpipe sting comes in the Audio play). */
  party(): void {
    const notes = [523, 659, 784, 1047, 784, 1047, 1319];
    notes.forEach((f, i) => this.tone({ type: 'triangle', from: f, dur: i === notes.length - 1 ? 0.5 : 0.14, peak: 0.55, delay: i * 0.13 }));
  }

  /** Found a lantern: a warm, soft three-note chime. */
  lantern(): void {
    [659, 988, 1319].forEach((f, i) => this.tone({ type: 'sine', from: f, dur: 0.3, peak: 0.5, delay: i * 0.08 }));
  }

  /** Wisp's friendly "woo": a gentle rising-and-falling glide. */
  woo(): void {
    this.tone({ type: 'sine', from: 420, to: 640, dur: 0.25, peak: 0.45 });
    this.tone({ type: 'sine', from: 640, to: 380, dur: 0.3, peak: 0.4, delay: 0.24 });
  }

  /** Islay's Star Spin: a quick sparkly rising arpeggio. */
  spin(): void {
    [880, 1175, 1568].forEach((f, i) => this.tone({ type: 'triangle', from: f, dur: 0.1, peak: 0.45, delay: i * 0.05 }));
  }

  /** Logan's Thunder Dash smashing a crystal wall: soft crystal clinks, not a crash (G7). */
  smash(): void {
    this.whoosh(0.15, 2500, 5000, 0.5);
    [2093, 1568, 2637, 1976].forEach((f, i) => this.tone({ type: 'triangle', from: f, dur: 0.18, peak: 0.35, delay: 0.03 + i * 0.06 }));
  }

  /** A short note per hero: Logan low, Islay high. */
  select(high: boolean): void {
    this.tone({ type: 'triangle', from: high ? 784 : 523, dur: 0.16, peak: 0.6 });
  }

  /** Happy rising jingle for starting and picking. */
  jingle(): void {
    [523, 659, 784, 1047].forEach((f, i) => this.tone({ type: 'triangle', from: f, dur: 0.12, peak: 0.55, delay: i * 0.09 }));
  }

  /** Gentle falling notes when going back to the title. */
  bye(): void {
    [784, 659, 523].forEach((f, i) => this.tone({ type: 'triangle', from: f, dur: 0.14, peak: 0.45, delay: i * 0.1 }));
  }

  /** Ember's sneeze: a little "a-a-achoo" (soft, never loud, G3). */
  achoo(): void {
    this.tone({ type: 'sine', from: 500, to: 700, dur: 0.18, peak: 0.3 });
    this.tone({ type: 'sine', from: 560, to: 760, dur: 0.18, peak: 0.3, delay: 0.2 });
    this.whoosh(0.25, 2000, 600, 0.5);
  }

  /** Bopped a baddie on the head: a springy "boing" up. */
  bop(): void {
    this.tone({ type: 'square', from: 300, to: 900, dur: 0.15, peak: 0.25 });
    this.tone({ type: 'sine', from: 600, to: 1200, dur: 0.15, peak: 0.4, delay: 0.05 });
  }

  /** A cooking pot knocked off a baddie's head: a soft, silly "ting-tong" (card 028). */
  clang(): void {
    this.tone({ type: 'triangle', from: 1245, to: 1180, dur: 0.22, peak: 0.4 });
    this.tone({ type: 'triangle', from: 932, to: 880, dur: 0.26, peak: 0.35, delay: 0.12 });
  }

  /** A baddie is about to do something ("!", card 033): a soft, low "uh-oh". */
  warn(): void {
    this.tone({ type: 'triangle', from: 330, dur: 0.12, peak: 0.35 });
    this.tone({ type: 'triangle', from: 262, dur: 0.2, peak: 0.35, delay: 0.15 });
  }

  /** Big Bruno's stomp: a soft, low thud. */
  stomp(): void {
    this.tone({ type: 'sine', from: 140, to: 60, dur: 0.22, peak: 0.6 });
    this.whoosh(0.2, 700, 250, 0.3);
  }

  /** Out of zoom: a sleepy, wobbly slide down as the hero sits (never a sad sound). */
  dizzy(): void {
    [587, 523, 587, 494, 440].forEach((f, i) => this.tone({ type: 'sine', from: f, to: f * 0.94, dur: 0.18, peak: 0.4, delay: i * 0.13 }));
  }

  /** Sword swipe: a short soft swish. */
  swipe(): void {
    this.whoosh(0.16, 900, 3000, 0.5);
  }

  /** A baddie giggles (beaten, turned friendly): quick little hops up and down. */
  giggle(): void {
    [880, 1046, 880, 1175].forEach((f, i) => this.tone({ type: 'triangle', from: f, dur: 0.07, peak: 0.3, delay: i * 0.07 }));
  }

  /** Bumped (G1: gentle, never harsh): a soft "oops" slide down. */
  oops(): void {
    this.tone({ type: 'sine', from: 520, to: 300, dur: 0.25, peak: 0.5 });
  }

  /** Splash into water: a soft whoosh and a bloop. */
  splash(): void {
    this.whoosh(0.3, 1800, 400, 0.35);
    this.tone({ type: 'sine', from: 300, to: 700, dur: 0.15, peak: 0.35, delay: 0.05 });
  }

  /** A snowball bursts: a soft, powdery "pff" (card 027). */
  splat(): void {
    this.whoosh(0.16, 1400, 500, 0.4);
    this.tone({ type: 'sine', from: 240, to: 130, dur: 0.1, peak: 0.3 });
  }

  /** The yeti's grumpy wee grumble as he throws (silly, soft and low, G3). */
  grumble(): void {
    this.tone({ type: 'triangle', from: 150, to: 210, dur: 0.14, peak: 0.35 });
    this.tone({ type: 'triangle', from: 210, to: 120, dur: 0.2, peak: 0.35, delay: 0.13 });
  }

  /** The ninja kick: a rising "hiii-YA!". */
  hiya(): void {
    this.tone({ type: 'triangle', from: 520, to: 760, dur: 0.28, peak: 0.45 });
    this.tone({ type: 'triangle', from: 1050, to: 620, dur: 0.22, peak: 0.5, delay: 0.3 });
    this.whoosh(0.5, 500, 2200, 0.5);
  }

  /** Shield bubble pops instead of a bump. */
  pop(): void {
    this.tone({ type: 'sine', from: 1400, to: 300, dur: 0.1, peak: 0.6 });
  }

  /** Picked up a power-up: a bright rising arpeggio. */
  powerUp(): void {
    [523, 784, 1047, 1568].forEach((f, i) => this.tone({ type: 'triangle', from: f, dur: 0.12, peak: 0.45, delay: i * 0.06 }));
  }

  /** Magic sword wave: a shimmering sweep of high notes. */
  magic(): void {
    [1568, 2093, 2637, 3136, 2637].forEach((f, i) => this.tone({ type: 'sine', from: f, dur: 0.2, peak: 0.25, delay: i * 0.05 }));
  }

  // ---- The big story and the cutscenes (cards 034, 035) ----

  /** The star's hiccup: "hic!", a quick squeak up. */
  hic(): void {
    this.tone({ type: 'triangle', from: 420, to: 1250, dur: 0.13, peak: 0.6 });
  }

  /** The star bursts: a big soft pop and a sparkle (never a bang, G7). */
  starPop(): void {
    this.tone({ type: 'sine', from: 900, to: 140, dur: 0.28, peak: 0.8 });
    this.whoosh(0.5, 3000, 500, 0.45);
    [1568, 2093, 2637].forEach((f, i) => this.tone({ type: 'sine', from: f, dur: 0.3, peak: 0.25, delay: 0.12 + i * 0.07 }));
  }

  /** Lots of diamonds landing: soft tinkles, spread out and slowing down. */
  shower(): void {
    for (let i = 0; i < 14; i++) {
      const f = Sfx.DING_SCALE[(i * 5) % Sfx.DING_SCALE.length];
      this.tone({ type: 'sine', from: f, dur: 0.16, peak: 0.22, delay: 0.7 + i * 0.11 + (i % 3) * 0.03 });
    }
  }

  /** The black hole's burp: low, round and wobbly. */
  burp(): void {
    [98, 112, 92, 104, 82].forEach((f, i) => this.tone({ type: 'sawtooth', from: f, to: f * 0.85, dur: 0.16, peak: 0.4, delay: i * 0.11 }));
    this.tone({ type: 'sine', from: 190, to: 95, dur: 0.6, peak: 0.6 });
  }

  /** The star is mended: a slow shimmer all the way up. */
  mend(): void {
    [523, 659, 784, 1047, 1319, 1568, 2093].forEach((f, i) => this.tone({ type: 'sine', from: f, dur: 0.5, peak: 0.4, delay: i * 0.28 }));
  }

  /** The Captain's tummy: "grrrumble-gurgle". */
  tummy(): void {
    [120, 160, 105, 175, 130, 95].forEach((f, i) => this.tone({ type: 'triangle', from: f, to: f * (i % 2 ? 0.7 : 1.4), dur: 0.2, peak: 0.6, delay: i * 0.14 }));
  }

  /** Whoops, a banana skin: a slide whistle up and down again. */
  slip(): void {
    this.tone({ type: 'sine', from: 500, to: 1500, dur: 0.3, peak: 0.5 });
    this.tone({ type: 'sine', from: 1500, to: 350, dur: 0.32, peak: 0.45, delay: 0.3 });
  }

  /** A giant snowball rolling closer: a soft, low rumble of bumps. */
  roll(): void {
    for (let i = 0; i < 9; i++) this.tone({ type: 'sine', from: 95 + (i % 2) * 22, to: 62, dur: 0.17, peak: 0.35 + i * 0.03, delay: i * 0.15 });
  }

  /** A wee sniff-sniff. */
  sniff(): void {
    this.whoosh(0.16, 1800, 3200, 0.35);
    this.tone({ type: 'sine', from: 620, to: 480, dur: 0.35, peak: 0.25, delay: 0.3 });
  }

  private ready(): boolean {
    if (!this.ctx || !this.master) return false;
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    return this.ctx.state !== 'closed';
  }

  private tone(o: { type: OscillatorType; from: number; to?: number; dur: number; peak: number; delay?: number }): void {
    if (!this.ready()) return;
    const ctx = this.ctx!;
    const t0 = ctx.currentTime + (o.delay ?? 0);
    const osc = ctx.createOscillator();
    osc.type = o.type;
    osc.frequency.setValueAtTime(o.from, t0);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t0 + o.dur);
    const env = this.envelope(t0, o.dur, o.peak);
    osc.connect(env);
    osc.start(t0);
    osc.stop(t0 + o.dur + 0.05);
  }

  private whoosh(dur: number, fromHz: number, toHz: number, peak: number): void {
    if (!this.ready()) return;
    const ctx = this.ctx!;
    const t0 = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer();
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 1.2;
    filter.frequency.setValueAtTime(fromHz, t0);
    filter.frequency.exponentialRampToValueAtTime(toHz, t0 + dur);
    src.connect(filter);
    filter.connect(this.envelope(t0, dur, peak));
    src.start(t0);
    src.stop(t0 + dur + 0.05);
  }

  /** Fade in quickly (no click), fade out smoothly; everything is capped at AUDIO.notePeak (G7). */
  private envelope(t0: number, dur: number, peak: number): GainNode {
    const ctx = this.ctx!;
    const g = ctx.createGain();
    const top = AUDIO.notePeak * peak;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(top, t0 + AUDIO.attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    g.connect(this.master!);
    return g;
  }

  private noiseBuffer(): AudioBuffer {
    if (!this.noise) {
      const ctx = this.ctx!;
      this.noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.5), ctx.sampleRate);
      const data = this.noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    return this.noise;
  }
}
