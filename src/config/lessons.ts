/**
 * The key lessons at the start of level 1 (card 026): one key at a time, a big picture of it, and the
 * storyteller saying what it does. The words are for grown-ups to read along; toddlers go by the
 * picture and the voice. Each one is finished just by doing it, so nothing can be failed.
 */
export type LessonId = 'right' | 'left' | 'jump' | 'zoom' | 'spin';

/** What the key picture on the card shows. */
export type KeyPicture = 'right' | 'left' | 'space' | 'shift' | 'space-twice';

export interface Lesson {
  id: LessonId;
  key: KeyPicture;
  text: string;
}

export const LESSONS_IN_ORDER: Lesson[] = [
  { id: 'right', key: 'right', text: 'Press the right arrow to run!' },
  { id: 'left', key: 'left', text: 'Now the left arrow, to run back!' },
  { id: 'jump', key: 'space', text: 'Press the space bar to jump! Boing!' },
  { id: 'zoom', key: 'shift', text: 'Press Shift to zoom super fast!' },
  // Only for a hero who can do it (Islay's Star Spin); skipped for Logan.
  { id: 'spin', key: 'space-twice', text: 'Jump, then press space again up in the air to spin!' },
];

/** Said once every lesson is done. */
export const LESSONS_DONE_TEXT = 'Brilliant! Now off you go!';

/** The recorded clip for a lesson ("keys-right"), or for the well-done line. */
export const lessonClip = (id: LessonId | 'done'): string => `keys-${id}`;

/** Every lesson line to record (scripts/make-voices.ts), all said by the storyteller. */
export function lessonLines(): { key: string; speaker: 'narrator'; text: string }[] {
  return [
    ...LESSONS_IN_ORDER.map((l) => ({ key: lessonClip(l.id), speaker: 'narrator' as const, text: l.text })),
    { key: lessonClip('done'), speaker: 'narrator', text: LESSONS_DONE_TEXT },
  ];
}
