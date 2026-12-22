import { LESSONS } from '../config/tuning';
import { LESSONS_IN_ORDER, type Lesson } from '../config/lessons';

/** What the hero did this frame (from HeroMotor's output). */
export interface LessonInput {
  vx: number;
  jumped: boolean;
  dashStarted: boolean;
  airJumped: boolean;
  /** Can the hero being played right now spin in the air? (Swap heroes and this changes.) */
  canSpin: boolean;
}

/** What changed this frame, for the scene to draw and say. */
export interface LessonEvent {
  /** Show this lesson's card and say it. */
  show?: Lesson;
  /** Say the current lesson again (still not done after a while). */
  nudge?: Lesson;
  /** This lesson was just done: tick and cheer. */
  done?: Lesson;
  /** Every lesson done: say well done and put the card away. */
  finished?: boolean;
}

/**
 * The key lessons as a small state machine (card 026), plain TS so it's tested with Vitest (E4).
 * Waiting → showing a lesson → cheering → next lesson … → finished. The game never waits for it:
 * the hero can run about the whole time, and a lesson is done the moment its key is used.
 * Java analogy: an iterator over the lessons with a tiny state enum and timers.
 */
export class KeyLessons {
  private index = -1;
  private wait: number = LESSONS.startAfter;
  private cheering = false;
  private ran = 0;
  private shownFor = 0;
  private nudges = 0;
  private over = false;

  get current(): Lesson | undefined {
    return this.cheering || this.index < 0 ? undefined : LESSONS_IN_ORDER[this.index];
  }

  get finished(): boolean {
    return this.over;
  }

  step(input: LessonInput, dt: number): LessonEvent {
    if (this.over) return {};
    if (this.wait > 0) {
      this.wait -= dt;
      if (this.wait > 0) return {};
      return this.next(input);
    }
    const lesson = LESSONS_IN_ORDER[this.index];
    if (lesson.id === 'spin' && !input.canSpin) return this.next(input);
    if (this.isDone(lesson, input, dt)) {
      this.cheering = true;
      this.wait = LESSONS.cheerFor;
      return { done: lesson };
    }
    this.shownFor += dt;
    if (this.shownFor >= LESSONS.nudgeAfter && this.nudges < LESSONS.nudges) {
      this.shownFor = 0;
      this.nudges++;
      return { nudge: lesson };
    }
    return {};
  }

  /** Move on to the next lesson that suits this hero, or finish. */
  private next(input: LessonInput): LessonEvent {
    this.cheering = false;
    this.ran = 0;
    this.shownFor = 0;
    this.nudges = 0;
    do this.index++;
    while (this.index < LESSONS_IN_ORDER.length && LESSONS_IN_ORDER[this.index].id === 'spin' && !input.canSpin);
    if (this.index >= LESSONS_IN_ORDER.length) {
      this.over = true;
      return { finished: true };
    }
    return { show: LESSONS_IN_ORDER[this.index] };
  }

  private isDone(lesson: Lesson, input: LessonInput, dt: number): boolean {
    switch (lesson.id) {
      case 'right':
      case 'left': {
        const going = lesson.id === 'right' ? input.vx > 1 : input.vx < -1;
        this.ran = going ? this.ran + dt : 0;
        return this.ran >= LESSONS.runFor;
      }
      case 'jump':
        return input.jumped;
      case 'zoom':
        return input.dashStarted;
      case 'spin':
        return input.airJumped;
    }
  }
}
