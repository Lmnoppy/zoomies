# Credits (playbook A1)

Everything in Zoomies is drawn or synthesised in code (heroes, music, sound effects), except the pieces below. The game's
licence and these pieces' licences are in `LICENSE` at the top of the project.

## Game engine
Phaser 4.3.0 (https://phaser.io), MIT License, Copyright (c) 2026 Richard Davey, Phaser Studio Inc.
Full text: `LICENSES/Phaser-MIT.md`.

## Friend pictures
`public/art/*.svg`: made for this game from the storyboard (no outside sources).

## Story voices (`public/voices/*.m4a`, card 023)
Recorded with [Piper](https://github.com/OHF-Voice/piper1-gpl), an offline text-to-speech tool, by
`scripts/make-voices.ts`. Piper itself is not part of the game.

- **Alba** (Wisp, Big Morag, Ember, Clover and the storyteller): Piper voice `en_GB-alba-medium`, trained on a
  Scottish English speech dataset from the University of Edinburgh
  (https://datashare.ed.ac.uk/handle/10283/3270), licensed CC BY 4.0
  (https://creativecommons.org/licenses/by/4.0/).
- **Northern English male** (Dougie, Zog, and the big baddies: Captain Grumbleguts, Big Bruno and the yeti): Piper voice `en_GB-northern_english_male-medium`, trained on
  https://www.openslr.org/83/, licensed CC BY-SA 4.0
  (https://creativecommons.org/licenses/by-sa/4.0/). These clips are shared under the same licence.

Each clip's speed and pitch is changed in the game (`VOICE_STYLE` in `src/config/voiceStyle.ts`).
