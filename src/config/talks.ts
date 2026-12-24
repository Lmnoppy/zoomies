import type { Speaker } from './stories.ts';

/** The three big baddies who get a wee cutscene (card 035). */
export type BigBaddie = Extract<Speaker, 'captain' | 'bruno' | 'yeti'>;

/** The silly thing that happens to a baddie while they talk (acted out by CutScene). */
export type Gag = 'slip' | 'rumble' | 'dark' | 'pot' | 'helmet' | 'sit' | 'toes' | 'snowball' | 'sniff' | 'cuddle';

export interface Talk {
  who: BigBaddie;
  text: string;
  gag: Gag;
  /** How far through the line the gag starts (0 to 1). */
  gagAt: number;
  /** What the hero says back, in a bubble. */
  answer: string;
  /** How to act the line: only for the private recordings, never shown. */
  mood: string;
}

/**
 * What each big baddie says when you first meet them in their own level, one line per stage. They get a
 * bit friendlier every time, until they all come to the last party. One cutscene per level at most.
 */
export const TALKS: Record<string, Talk> = {
  L03: {
    who: 'captain', gag: 'slip', gagAt: 0.8, answer: 'Zoom zoom!', mood: 'grumpy, boastful',
    text: 'Diamonds for breakfast! Diamonds for tea! None for you, and ALL for me!',
  },
  L05: {
    who: 'bruno', gag: 'pot', gagAt: 0.15, answer: 'Zoom zoom!', mood: 'big, silly, cheerful',
    text: 'Bruno STOMP! Just don’t tickle me. I’m very ticklish.',
  },
  L08: {
    who: 'yeti', gag: 'toes', gagAt: 0.6, answer: 'Let’s go, go, go!', mood: 'nervous, trying to sound scary',
    text: 'Who goes there? I’ve got big pointy teeth! And… very cold toes.',
  },
  S2L03: {
    who: 'captain', gag: 'rumble', gagAt: 0.6, answer: 'Zoom zoom!', mood: 'boastful, then embarrassed',
    text: 'Nobody can stop Captain Grumbleguts! Oh. Pardon me.',
  },
  S2L05: {
    who: 'bruno', gag: 'helmet', gagAt: 0.75, answer: 'Let’s go, go, go!', mood: 'big, silly, proud',
    text: 'You tickled Bruno last time. This time, Bruno wear a helmet!',
  },
  S2L08: {
    who: 'yeti', gag: 'snowball', gagAt: 0.7, answer: 'Zoom zoom!', mood: 'startled, wobbly',
    text: 'Aaargh! What was that big bang? Stay back, or I’ll throw snowballs!',
  },
  S3L03: {
    who: 'captain', gag: 'dark', gagAt: 0.35, answer: 'It’s all right!', mood: 'pretending to be brave',
    text: 'I’m not scared of the dark! YOU’RE scared of the dark! Who turned that light off?',
  },
  S3L05: {
    who: 'bruno', gag: 'sit', gagAt: 0.6, answer: 'Zoom zoom!', mood: 'big, silly, then puffed out',
    text: 'Bruno big! Bruno strong! Bruno… need a wee sit down.',
  },
  S3L08: {
    who: 'yeti', gag: 'sniff', gagAt: 0.55, answer: 'Let’s go, go, go!', mood: 'sad, sorry for himself',
    text: 'Oh no, not you again! My toes are frozen, and nobody invited me to the party!',
  },
};

/** What the yeti says every time he's beaten. */
export const CUDDLE: Talk = {
  who: 'yeti', gag: 'cuddle', gagAt: 0.5, answer: 'Cuddle time!', mood: 'relieved, happy',
  text: 'You’re not scary at all! Can I have a cuddle?',
};

export const talkClip = (levelId: string): string => `talk-${levelId}`;
export const CUDDLE_CLIP = 'talk-cuddle';

/** Every cutscene line to record (scripts/make-voices.ts). */
export function talkLines(): { key: string; speaker: BigBaddie; text: string; mood: string }[] {
  const line = (key: string, t: Talk) => ({ key, speaker: t.who, text: t.text, mood: t.mood });
  return [...Object.entries(TALKS).map(([id, t]) => line(talkClip(id), t)), line(CUDDLE_CLIP, CUDDLE)];
}
