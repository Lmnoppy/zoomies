# 026: Key lessons at the start of level 1

**Status:** Built 2026-12-22, waiting for the developer to try it before it's pushed. Asked for by the developer: "a
tutorial to the first level that teaches them what space bar does, what left and right does". Serves B2, G2, G4, G5.

## What it does
After the level 1 story, a card at the top of the screen shows **one key at a time**, big, pressing itself down
slowly so a toddler sees which key it is. The storyteller says what it does (recorded in the same Scottish voice
as the level 1 story), and the words are on the card for a grown-up:

1. → "Press the right arrow to run!" (done after a short run, so a tap doesn't count)
2. ← "Now the left arrow, to run back!"
3. Space ↑ "Press the space bar to jump! Boing!"
4. Shift ⚡ "Press Shift to zoom super fast!" (Logan's Thunder Dash; it also smashes crystal walls)
5. Space ★×2 "Jump, then press space again up in the air to spin!" (Islay only; skipped for Logan)
6. "Brilliant! Now off you go!"

Each one is finished by just doing it: a green tick pops on, a happy jingle plays, and the next key comes. If a
key isn't pressed, the card bounces and the line is said again after 12 s (twice at most).

## Toddler Rules
- **Never blocks or fails (G1, G8):** the game runs the whole time; the hero can run, jump and grab diamonds while
  a card is up, and pressing the wrong key does nothing bad. Kids who already know the keys clear each card in a
  moment.
- **Pictures, not words (G5):** key pictures and the voice carry it; the words are for grown-ups.
- **Gentle (G7):** one slow press per second on the card, a soft pop in and float away.

## When it shows
- In level 1 only, for each player **until they've done the lessons once**. Players saved before this change see
  them once on their next go at level 1.
- **Settings → Key lessons:** FIRST GO (default) or EVERY GO, to bring them back for a new wee one.
- Esc and the story work as before. Swapping heroes mid-lessons is fine (the spin lesson follows the hero).

## Code
`src/config/lessons.ts` (the lines), `src/systems/KeyLessons.ts` (a small state machine, tested in
`KeyLessons.test.ts`), `src/entities/KeyCard.ts` (the card), wired in `LevelScene` (`onLesson`). Timings are
`LESSONS` in `tuning.ts`. Voices: `node scripts/make-voices.ts keys`. The "learned" flag is
`player.extras.keyLessons`; the setting is `settings().lessons`.
