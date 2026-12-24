import type { Speaker } from './stories.ts';

/**
 * How each speaker's standard clip is played: one recording voice is shared by several of them, so each gets
 * their own speed and pitch here, and Wisp a soft ghostly echo. (The private clips are made with this undone,
 * so those voices sound just as they were chosen: scripts/make-elevenlabs-voices.ts.)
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
  // The big baddies (card 035): the Captain a bit slow and grand, Bruno big and slow, the yeti a wobbly bit higher.
  captain: { rate: 0.94, echo: false, volume: 1 },
  bruno: { rate: 0.84, echo: false, volume: 1 },
  yeti: { rate: 1.04, echo: false, volume: 1 },
};
