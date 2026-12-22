# 021: Friend stories, read aloud

**Status:** Built, waiting for playtest. Asked for by the developer: "a story for each of the levels where
the friends tell a story and what they need help with ... Wisp will be a Scottish ghost voice". Serves B8, B5.

## How it plays
- Before each level the game pauses and the level's friend appears, big, and tells a short story in 4 or 5
  pages: hello, what happened, what was lost, and then they **ask for help by the player's name**.
  Level 1 has no friend, so a storyteller introduces Logan, Islay and the sneaky Grabbers.
- Each page is **read aloud** in the friend's own voice. These were first the Mac's built-in voices;
  since card 023 they are recorded clips that ship with the game (no Mac voices needed).
- Pages turn by themselves when the friend finishes speaking. Space (or →) turns now, ← goes back, and the
  last page waits for Space to start. Esc skips the story.
- The first time each player plays a level they hear the whole story; after that, only the ask, so replays
  start quickly.
- Settings has a new **Story voices** switch (on by default). With it off, pages turn after a reading pause.

## Code
Stories: `src/config/stories.ts` (tested: every level has one, short sentences, ends with a question using the
name). Voices: `Voice.ts` and the clips in `public/voices` (card 023). Screen: `src/scenes/StoryScene.ts`, launched over the
paused `LevelScene`. Seen stories are saved per player in `extras.storiesSeen`.

## Toddler Check
G1: nothing to fail, Esc skips. G2: one key to go on. G5: the pictures tell the story without reading.
G7: slow, gentle motion only. Text is for grown-ups reading along.
