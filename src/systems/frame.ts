/** The longest step (seconds) a scene ever takes in one frame, so a hiccup (tab switch) can't make timers jump. */
const LONGEST_FRAME = 1 / 20;

/** Phaser's frame time in ms → seconds, capped. */
export const frameSeconds = (deltaMs: number): number => Math.min(deltaMs / 1000, LONGEST_FRAME);
