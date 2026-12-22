import { settings } from './Settings';
import { pickVoice, VOICES, type Speaker } from './voicePick';

/**
 * Reads the friends' stories aloud with the browser's built-in speech (card 021). One line at a time;
 * a new line, or `stop()`, cuts off the last one. Silent when "Story voices" is off in Settings, or
 * when the browser has no speech. Java analogy: a static utility class wrapping a platform service.
 */
export const Voice = {
  get available(): boolean {
    return typeof speechSynthesis !== 'undefined' && typeof SpeechSynthesisUtterance !== 'undefined';
  },

  get on(): boolean {
    return this.available && settings().voices;
  },

  /** Ask the browser for its voice list early (Chrome fills it in a moment after load). */
  warmUp(): void {
    if (this.available) speechSynthesis.getVoices();
  },

  /** Say `text` as `who`; `done` runs when it finishes (or straight away when voices are off). */
  say(text: string, who: Speaker, done?: () => void): void {
    this.stop();
    if (!this.on) {
      done?.();
      return;
    }
    const style = VOICES[who];
    const u = new SpeechSynthesisUtterance(text);
    const v = pickVoice(speechSynthesis.getVoices(), style);
    if (v) {
      u.voice = v;
      u.lang = v.lang;
    } else u.lang = 'en-GB';
    u.pitch = style.pitch;
    u.rate = style.rate;
    let finished = false;
    const end = () => {
      if (finished) return;
      finished = true;
      done?.();
    };
    u.onend = end;
    u.onerror = end;
    speechSynthesis.speak(u);
  },

  stop(): void {
    if (this.available) speechSynthesis.cancel();
  },
};
