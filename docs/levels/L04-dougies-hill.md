# Dougie's Hill

- **Theme:** hills (the loch glints at the end)
- **Quest:** 4 eggs (they roll). Map and legend: `src/levels/L04-*.ts`. Feature card 007.
- **Beats:** Meet Dougie → egg rolls across the meadow → little hills and a wolf → egg on the long slope → bounce pad and magnet → egg and a sleepy zombie → speedway egg → the loch (water bubble, swim for the diamonds on the bottom, card 020) → Dougie's nest.
- **Checks:** the map tests in `src/levels/parseLevel.test.ts` run on this level (no pits, reachability, placements).

**Lower route:** the speedway with the fourth egg has a secret burrow underneath (feature card 015; it opens after the level has been finished once):
drop down either hole for extra diamonds and a shield bubble; a bounce pad at each end springs you back
up. The code in `src/levels/L04-hills.ts` is the source for the layout.
