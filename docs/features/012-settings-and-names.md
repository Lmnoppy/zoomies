# 012: Settings and the heroes' names

**Status:** Built. Name rows replaced by players (card 017): kids now type their own name, and the heroes keep theirs. Serves B2, B4 (G7 calm senses: sound can be turned off).

## How it plays
- On the title screen, **hold S** for about a second (a ring fills round the little gear in the corner).
  A quick tap of S still starts the game like any other key (G2), and mashing never opens it (G8).
- Rows: Music on/off, Sound on/off, Logan's name, Islay's name, Back.
  ↑/↓ choose a row; ←/→, Space or Enter switch on/off; on a name row just type (Backspace rubs out,
  up to 10 letters). Enter/Esc or Back saves and returns to the title.
- Names show on the hero cards on the Pick screen. A blank name goes back to the hero's own name and
  the first letter is made a capital (finn → Finn).
- Everything is saved in the browser on this Mac (`localStorage`, key `zoomies.settings.v1`), along with
  the best score.

## Code
`src/systems/Settings.ts` (plain TS, tested: load/save never throw, names cleaned to letters, spaces,
`-` and `'`), `src/scenes/SettingsScene.ts`. `Music.refresh()` and `Sfx.refresh()` fade the volume to 0
or back.

## Toddler Check
G2: tapping S still starts. G5: icons and colours (green ON, pink OFF); the words are for grown-ups.
G8: a hold is needed to get in.
