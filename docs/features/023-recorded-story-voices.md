# 023: Recorded story voices

**Status:** Built 2026-12-22, 27 clips (688 kB) recorded, waiting for the developer to listen to the samples.
Asked for by the developer: "can you generate your own voice sounds? i dont want to rely on mac
local voice". Serves B5, B8.

## How it plays
- Every story page is a small recorded clip in `public/voices/` (about 30 clips, 1–2 MB in all), played with
  Web Audio. No Mac or browser voices are used, so it sounds the same on any computer.
- **Names aren't spoken** (a recording can't know them): on the ask pages the friend says **"wee lad"** to
  Logan and **"wee lass"** to Islay, and the kid's name still shows on screen. Islay is said "Eye-la".
- Voices: **Alba**, a real Scottish (Edinburgh) voice, for Wisp, Big Morag, Ember and the storyteller, and a
  deeper northern English man's voice for sleepy Dougie. Each friend gets their own speed and pitch
  (`VOICE_STYLE` in `Voice.ts`), and Wisp a light ghostly echo (turned down after the first listen).
- A missing clip is just quiet: the page turns after a reading pause. Settings › Story voices still switches them off.

## Making the clips (grown-ups only)
1. Tools live outside the game in `../zoomies-voice-tools`: a Python venv with `piper-tts`, and the two
   voice models in `voices/`.
2. `node scripts/make-voices.ts` records every line (or `node scripts/make-voices.ts L02` for one level)
   and squeezes each into a small `.m4a` with macOS's `afconvert`.
3. Re-run it after changing a story in `src/config/stories.ts`. The list of lines is `voiceLines()` (tested).

## Licences
Piper is GPL but is only used to make the clips, never shipped. Alba is CC BY 4.0; the male voice is
CC BY-SA 4.0. Both are credited in `assets/CREDITS.md` (A1) and listed in `LICENSE`, which also covers the
game itself (non-commercial: PolyForm Noncommercial for code, CC BY-NC 4.0 for art, stories and sounds)
and Phaser (MIT).

## Toddler Check
G5: voices carry the story for kids who can't read. G7: calm voices, no sudden loud sounds; the echo is soft.
