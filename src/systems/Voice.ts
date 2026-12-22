import Phaser from 'phaser';
import type { Speaker } from '../config/stories';
import { settings } from './Settings';

/**
 * Each friend's voice (card 023): recorded clips in public/voices, played with Web Audio. No Mac or
 * browser voices are used, so it sounds the same on every computer. One recording voice is shared by
 * several friends, so each gets their own speed and pitch here, and Wisp a soft ghostly echo.
 * Java analogy: a static utility wrapping a platform service.
 */
export const VOICE_STYLE: Record<Speaker, { rate: number; echo: boolean; volume: number }> = {
  narrator: { rate: 1, echo: false, volume: 1 },
  wisp: { rate: 1.12, echo: true, volume: 0.95 },
  morag: { rate: 0.88, echo: false, volume: 1 },
  dougie: { rate: 0.95, echo: false, volume: 1 },
  ember: { rate: 1.15, echo: false, volume: 1 },
  // Zog: the deeper voice played a bit fast and high, so he sounds like a cheeky wee alien.
  zog: { rate: 1.22, echo: false, volume: 1 },
  // Clover: a warm, bright Scottish mum bunny.
  clover: { rate: 1.06, echo: false, volume: 1 },
};

/** Where a clip lives, relative to the page. */
export const clipUrl = (key: string): string => `voices/${key}.m4a`;

let playing: { src: AudioBufferSourceNode; done?: () => void } | undefined;

export const Voice = {
  /** "Story voices" on in Settings. */
  get on(): boolean {
    return settings().voices;
  },

  /** Queue this level's clips on the scene's loader; a missing clip is simply skipped. */
  load(scene: Phaser.Scene, keys: string[]): void {
    for (const k of keys) if (!scene.cache.audio.exists(`voice-${k}`)) scene.load.audio(`voice-${k}`, clipUrl(k));
  },

  /** Play a clip as `who`; `done` runs when it ends, or straight away if it can't play. */
  say(scene: Phaser.Scene, key: string, who: Speaker, done?: () => void): void {
    this.stop();
    const sound = scene.sound;
    const buffer = scene.cache.audio.get(`voice-${key}`) as AudioBuffer | undefined;
    if (!this.on || !(sound instanceof Phaser.Sound.WebAudioSoundManager) || !(buffer instanceof AudioBuffer)) {
      done?.();
      return;
    }
    const ctx = sound.context;
    const style = VOICE_STYLE[who];
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.playbackRate.value = style.rate;
    const gain = ctx.createGain();
    gain.gain.value = style.volume;
    src.connect(gain).connect(ctx.destination);
    if (style.echo) {
      // A light ghostly touch: one faint, quick echo that fades at once (kept low so the words stay clear).
      const delay = ctx.createDelay(1);
      delay.delayTime.value = 0.11;
      const feedback = ctx.createGain();
      feedback.gain.value = 0.1;
      const wet = ctx.createGain();
      wet.gain.value = 0.14;
      gain.connect(delay).connect(feedback).connect(delay);
      delay.connect(wet).connect(ctx.destination);
    }
    const entry = { src, done };
    playing = entry;
    src.onended = () => {
      if (playing !== entry) return;
      playing = undefined;
      done?.();
    };
    src.start();
  },

  /** Stop whatever is being said (without calling its `done`). */
  stop(): void {
    const p = playing;
    playing = undefined;
    try {
      p?.src.stop();
    } catch {
      /* already stopped */
    }
  },
};
