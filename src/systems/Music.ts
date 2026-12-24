import Phaser from 'phaser';
import { AUDIO } from '../config/tuning';
import { settings } from './Settings';
import { chordFor, midiToHz, PIPE_STING, TITLE_AIR, tuneLength, ZOOMIES_JIG, type Tune } from './tunes';

/**
 * Background music in an 8-bit (chiptune) style, synthesised on Web Audio like Sfx (no files to load or
 * credit): a pulse-wave tune, a thin rippling arpeggio and a triangle-wave bass, like an old games console.
 * Kept soft with a low-pass filter and quiet by default (AUDIO.musicVolume, G7); tunes fade in and out.
 *
 * It schedules notes a little ahead of time on the audio clock (the usual Web Audio "lookahead"
 * pattern; Java analogy: a ScheduledExecutorService topping up a queue every 100 ms).
 */
export type MusicName = 'title' | 'level' | 'none';

const LOOKAHEAD = 0.4;
/** Music sits well under the sound effects. */
const MUSIC_LEVEL = 0.22;

/** A tune being played: its volume knob, and the timer that keeps queueing its notes. */
interface Playing {
  bus: GainNode;
  timer: number;
}

export class Music {
  private static readonly instances = new WeakMap<Phaser.Game, Music>();
  private readonly ctx?: AudioContext;
  private readonly out?: GainNode;
  private current: MusicName = 'none';
  private voice?: Playing;

  static for(scene: Phaser.Scene): Music {
    let m = Music.instances.get(scene.game);
    if (!m) {
      m = new Music(scene.sound);
      Music.instances.set(scene.game, m);
    }
    return m;
  }

  private constructor(sound: Phaser.Sound.BaseSoundManager) {
    if (!(sound instanceof Phaser.Sound.WebAudioSoundManager)) return;
    this.ctx = sound.context;
    this.out = this.ctx.createGain();
    this.out.gain.value = settings().music ? AUDIO.musicVolume * MUSIC_LEVEL : 0;
    this.out.connect(this.ctx.destination);
  }

  /** Music on/off changed in Settings (fades so it never cuts with a click). */
  refresh(): void {
    if (!this.ctx || !this.out) return;
    this.out.gain.setTargetAtTime(settings().music ? AUDIO.musicVolume * MUSIC_LEVEL : 0, this.ctx.currentTime, 0.1);
  }

  /** Start a tune (keeps playing if it's already on). `slower` stretches it a little for calm worlds. */
  play(name: MusicName, slower = 1): void {
    if (!this.ctx || name === this.current) return;
    this.stop();
    this.current = name;
    if (name === 'none') return;
    const tune = name === 'title' ? TITLE_AIR : ZOOMIES_JIG;
    this.voice = this.start(tune, slower, true);
  }

  /** Fade the current tune out. */
  stop(fade = 0.8): void {
    const v = this.voice;
    this.voice = undefined;
    this.current = 'none';
    if (v) this.fadeAway(v, fade);
  }

  /** Stop queueing notes, fade what's playing, then unplug it so nothing is left behind. */
  private fadeAway(v: Playing, fade: number): void {
    window.clearInterval(v.timer);
    v.bus.gain.setTargetAtTime(0.0001, this.ctx!.currentTime, fade / 4);
    window.setTimeout(() => v.bus.disconnect(), (fade + 0.5) * 1000);
  }

  /** End of a level: the loop fades and a short 8-bit bagpipe-style flourish (with grace blips) plays once. */
  sting(): void {
    this.stop(0.4);
    if (!this.ctx) return;
    const v = this.start(PIPE_STING, 1, false, true);
    window.setTimeout(() => this.fadeAway(v, 1.2), (tuneLength(PIPE_STING) * PIPE_STING.step + 0.6) * 1000);
  }

  /** Pulse waves are the classic 8-bit sound: duty 0.25 for the tune, 0.125 for the thin arpeggios. */
  private pulse(duty: number): PeriodicWave {
    const ctx = this.ctx!;
    const n = 32;
    const real = new Float32Array(n);
    const imag = new Float32Array(n);
    for (let k = 1; k < n; k++) real[k] = (2 / (k * Math.PI)) * Math.sin(k * Math.PI * duty);
    return ctx.createPeriodicWave(real, imag);
  }

  private start(tune: Tune, slower: number, loop: boolean, pipes = false): Playing {
    const ctx = this.ctx!;
    if (ctx.state === 'suspended') void ctx.resume();
    // Everything goes through a gentle low-pass so the square waves stay soft, not buzzy (G7).
    const bus = ctx.createGain();
    const soft = ctx.createBiquadFilter();
    soft.type = 'lowpass';
    soft.frequency.value = 3200;
    const t0 = ctx.currentTime + 0.1;
    bus.gain.setValueAtTime(0.0001, t0);
    bus.gain.exponentialRampToValueAtTime(1, t0 + 0.6);
    bus.connect(soft).connect(this.out!);
    const lead = this.pulse(0.25);
    const thin = this.pulse(0.125);

    const step = tune.step * slower;
    let i = 0;
    let at = t0;
    let stepInBar = 0;
    let chord = chordFor(tune.notes[0][0]);
    const tick = () => {
      // After a long stall, carry on from now instead of playing every missed note at once (G7).
      at = Math.max(at, ctx.currentTime);
      while (at < ctx.currentTime + LOOKAHEAD) {
        if (i >= tune.notes.length) {
          if (!loop) return;
          i = 0;
        }
        const [midi, steps] = tune.notes[i++];
        const dur = steps * step;
        if (stepInBar === 0 && midi) chord = chordFor(midi);
        if (midi) {
          if (pipes) this.blip(bus, lead, midiToHz(midi + 5), at - 0.04, 0.035, 0.14); // quick grace blip
          this.blip(bus, lead, midiToHz(midi), at, dur * 0.9, pipes ? 0.26 : 0.2);
        }
        if (!pipes) {
          // Triangle bass: root on the bar's first beat, fifth halfway (like an NES triangle channel).
          if (stepInBar === 0) this.bass(bus, midiToHz(chord[0] - 12), at, step * Math.min(2, tune.bar / 2));
          if (stepInBar === tune.bar / 2) this.bass(bus, midiToHz(chord[2] - 12), at, step * Math.min(2, tune.bar / 2));
          // Thin rippling arpeggio through the chord, two blips per step, very quiet.
          for (let k = 0; k < steps * 2; k++) {
            const note = chord[(Math.round(stepInBar * 2) + k) % 3];
            this.blip(bus, thin, midiToHz(note), at + (k * step) / 2, step * 0.4, 0.05);
          }
        }
        stepInBar = (stepInBar + steps) % tune.bar;
        at += dur;
      }
    };
    tick();
    const timer = window.setInterval(tick, 100);
    return { bus, timer };
  }

  /** One chip-tune note: instant on, short soft tail (no clicks). */
  private blip(bus: GainNode, wave: PeriodicWave, hz: number, t: number, dur: number, peak: number): void {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.setPeriodicWave(wave);
    o.frequency.setValueAtTime(hz, t);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + 0.008);
    g.gain.setValueAtTime(peak, t + Math.max(0.01, dur * 0.75));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(bus);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  private bass(bus: GainNode, hz: number, t: number, dur: number): void {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.type = 'triangle';
    o.frequency.value = hz;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.5, t + 0.01);
    g.gain.setValueAtTime(0.5, t + dur * 0.6);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.9);
    o.connect(g).connect(bus);
    o.start(t);
    o.stop(t + dur);
  }
}
