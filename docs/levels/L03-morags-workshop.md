# Big Morag's Workshop

- **Theme:** workshop (mountains, warm sand)
- **Quest:** 4 tools. Map and legend: `src/levels/L03-*.ts`. Feature card 007.
- **Beats:** Meet Morag → tool on a platform (wolf below) → wobbly bridge between towers (tool above the middle) → speedway past Big Bruno (shield first) → steps to a tool and a sword → high platform up to a second bridge (tool on top) → run home → Morag's workshop.
- **Checks:** the map tests in `src/levels/parseLevel.test.ts` run on this level (no pits, reachability, placements).

**Lower route:** the speedway past Big Bruno has a secret tunnel underneath (feature card 015), open after the level has been
finished once. The code in `src/levels/` is the source for the layout.

**Boss:** Captain Grumbleguts guards his sack of nicked diamonds just before Morag's workshop: three bops and he gives up (feature card 019).
