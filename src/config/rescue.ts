import type { Speaker } from './stories';

/** Friends who can come to the rescue in stage 3 (card 033), in turn. Everyone from the earlier levels. */
export type Rescuer = Extract<Speaker, 'wisp' | 'morag' | 'dougie' | 'ember' | 'zog' | 'clover'>;
export const RESCUERS: readonly Rescuer[] = ['wisp', 'morag', 'dougie', 'ember', 'zog', 'clover'];

/** What each friend says with the hug and the biscuit. Short, and never "you lost". */
export const RESCUE_TEXT: Record<Rescuer, string> = {
  wisp: 'Woo! I’ve got you. Have a wee biscuit!',
  morag: 'Big hug! There you go, good as new!',
  dougie: 'Take a wee rest. Here’s a biscuit.',
  ember: 'I’m here! A nice warm hug for you.',
  zog: 'Zog to the rescue! Biscuit time!',
  clover: 'There, there. Have a biscuit, and off you hop!',
};

export const rescueClip = (who: Rescuer): string => `rescue-${who}`;

/** Every rescue line to record (scripts/make-voices.ts). */
export function rescueLines(): { key: string; speaker: Rescuer; text: string }[] {
  return RESCUERS.map((who) => ({ key: rescueClip(who), speaker: who, text: RESCUE_TEXT[who] }));
}
