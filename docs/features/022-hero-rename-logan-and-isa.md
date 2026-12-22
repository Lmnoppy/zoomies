# 022: Heroes renamed to Logan and Isa

**Status:** Done 2026-12-22. Asked for by the developer: "change Logan to Logan and Islay to isa". Serves B5.

- The boy is now **Logan** and the girl is **Isa**, everywhere: on screen, in the stories (spoken too),
  in the code (hero ids `logan` and `isa`), tests and docs. Looks, colours and abilities are unchanged
  (Logan: Thunder Dash; Isa: Star Spin and Float).
- **Saved players keep everything.** A save with the old hero ids (`logan`, `islay`) loads as Logan or
  Isa with the same scores, diamonds, treats, hats and tunnels (`OLD_HERO_IDS` in `Players.ts`, tested).
- The dev testing link accepts `&hero=isa` (and the old `&hero=islay` still works).
- The voices say Isa as "Eye-za" (the usual Scottish way). To change it, edit `SAY_AS` in `src/config/stories.ts`.
- The project folder is still called `logan-islay-zoom` (renaming it would break the running sessions and
  the dev setup); the game itself is called Zoomies.
