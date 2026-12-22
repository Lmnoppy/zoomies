# 022: Heroes named Logan and Islay

**Status:** Done 2026-12-22. The developer renamed both heroes (the girl was briefly called Isa first). Serves B5.

- The boy is **Logan** and the girl is **Islay**, everywhere: on screen, in the stories (spoken too), in the
  code (hero ids `logan` and `islay`), tests and docs. Looks, colours and abilities are unchanged
  (Logan: Thunder Dash; Islay: Star Spin and Float).
- **Saved players keep everything.** A save with an older hero id loads as Logan or Islay with the same
  scores, diamonds, treats, hats and tunnels (`oldHero()` in `Players.ts`, tested).
- The dev testing link is `&hero=islay`; older links for the girl still work.
- The voices say Islay as "Eye-la" (silent s, like the island). To change it, edit `SAY_AS` in `src/config/stories.ts`.
- The old names were also removed from the repo's history at the developer's request (2026-12-22).
