# 022: Heroes renamed to Logan and Islay

**Status:** Done 2026-12-22. Asked for by the developer: "change Logan to Logan and Islay to isa", then "i ment islay" (so Islay → Isa → Islay, the same evening). Serves B5.

- The boy is now **Logan** and the girl is **Islay**, everywhere: on screen, in the stories (spoken too),
  in the code (hero ids `logan` and `islay`), tests and docs. Looks, colours and abilities are unchanged
  (Logan: Thunder Dash; Islay: Star Spin and Float).
- **Saved players keep everything.** A save with the old hero ids (`logan`, `islay`, or `isa` from the short-lived first rename) loads as Logan or
  Islay with the same scores, diamonds, treats, hats and tunnels (`OLD_HERO_IDS` in `Players.ts`, tested).
- The dev testing link accepts `&hero=islay` (and the old `&hero=islay` still works).
- The voices say Islay as "Eye-la" (silent s, like the island). To change it, edit `SAY_AS` in `src/config/stories.ts`.
- The project folder is still called `logan-islay-zoom` (renaming it would break the running sessions and
  the dev setup); the game itself is called Zoomies.
