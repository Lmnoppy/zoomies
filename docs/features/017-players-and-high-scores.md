# 017: Players, hero abilities, high scores and map progress

**Status:** Built, waiting for playtest. Asked for by the user on 2026-12-19. Serves B2, B4, B9, B10.

## How it plays
1. **Title** → any key → **Who's playing?** One card per player on this Mac (their hero and name),
   a **+** card for a new player, and a **🏆** card for high scores. ←/→ choose, Space/Enter go.
   Up to 8 players. This isn't a real login: there's no password, just a picker.
2. **New player:** type the kid's name (a grown-up can help) and press Enter. Letters, spaces, - and ' only,
   up to 10. The first letter becomes a capital.
3. **Pick a hero:** the player's name is at the top, and each hero card shows the hero's name and abilities
   (a big icon each, then the name and key for grown-ups). The choice is saved to the player.
4. **Map:** every finished level gets a green tick, a pill with the most diamonds found (e.g. 120/164)
   and a % with a bar. Finishing is 50%, and the rest fills up with diamonds. Every diamond, the secret
   tunnel's included, makes 100% and turns the pill gold. Levels with an open tunnel keep their badge.
5. **High scores (🏆):** everyone on this Mac, best first, with medals for the top three. Each row shows
   the best whole-game score ★, the most diamonds found (added up over levels) and levels finished ✓.
6. **Settings (hold S on the title):** Music, Sound and **Players**. On Players, ←/→ choose a player and
   Delete or Backspace asks "Delete Finn? Y / N". Only Y deletes; any other key keeps them.

The hero renaming from card 012 is replaced by the kid's own name (heroes keep their own names).

## Data (saved on this Mac)
- `zoomies.players.v1`: `{ players: Player[], current }`. Each Player has id, name, hero, levels
  (`done`, `bestGems`, `bestScore`, `bestTime` per level id), best and `extras`. Code: `src/systems/Players.ts`,
  plain TS with tests.
- `zoomies.settings.v1`: music and sound only, shared by everyone on the Mac.
- Built to grow. A new hero needs a `HeroId` in tuning.ts plus a list in `src/config/abilities.ts`, and the
  cards draw whatever is listed. Saved players with an unknown hero fall back to Logan. New per-player
  facts can go in `extras` without breaking old saves.
- Each player has their own secret tunnels: a tunnel opens when that player has finished the level.

## Toddler Check
G2: arrows and Space/Enter everywhere; typing a name is for a grown-up to help with. G5: pictures,
ticks, bars and medals, and the words are for grown-ups. G8: delete is behind hold S plus a Y confirm, and
Esc needs a hold. G1: nothing is ever taken away from a player except by a grown-up's delete.
