import { BADDIES, LEVEL } from '../config/tuning';
import { deepen, joinSections, parseLevel, TUNNEL_DEPTH, withTunnel } from './parseLevel';

/**
 * L04 Dougie's Hill: Dougie the Dino's 4 eggs rolled down the hill. Catch them (they roll away when
 * you come close, slower than you run, and stop to wait). Notes: docs/levels/L04-dougies-hill.md.
 * Legend as before. L = an egg (on the ground so it can roll), W = where Dougie waits, F = Dougie's nest.
 */
const SECTIONS: string[][] = [
  // Meet Dougie at the top of the hill
  [
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '            * * * * *         ',
    '                              ',
    '                              ',
    '  S    W     * * * * * * * * *',
    '##############################',
    '##############################',
  ],
  // First egg rolls along the meadow
  [
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '         * * * * *            ',
    '        ===========           ',
    '                              ',
    ' * *      L                * *',
    '##############################',
    '##############################',
  ],
  // Little hills and a wolf
  [
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '   * * *        * * *         ',
    '   #####        #####         ',
    '   #####  w     #####   * * * ',
    '##############################',
    '##############################',
  ],
  // Second egg on the long slope
  [
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '              * * * *         ',
    '             =========        ',
    '                              ',
    '                              ',
    ' * * *     L                  ',
    '##############################',
    '##############################',
  ],
  // Bounce pad and a magnet
  [
    '                              ',
    '                              ',
    '    * * * * * *               ',
    '   ==============             ',
    '                              ',
    '                              ',
    '                              ',
    '                    m         ',
    '                              ',
    '  ^           * * * * * * * * ',
    '##############################',
    '##############################',
  ],
  // Third egg, a sleepy zombie
  [
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '          * * * *             ',
    '         =========            ',
    '                              ',
    '   L  * * * * *   z   * * * * ',
    '##############################',
    '##############################',
  ],
  // Speedway with the fourth egg, over a secret burrow: drop down either hole for extra diamonds
  // and a shield bubble; a mushroom at each end bounces you back up. Opens after a first finish.
  withTunnel([
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '* * * * * *   L   * * * * * * ',
    '##############################',
    '##############################',
  ], 'O'),
  // Dougie's nest by the loch
  [
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '    * * *                     ',
    '  * *     * *     F  * * * *  ',
    '##############################',
    '##############################',
  ],
];

const map = joinSections(deepen(SECTIONS, TUNNEL_DEPTH), LEVEL.rows + TUNNEL_DEPTH);

export const L04 = { map, data: parseLevel(map, LEVEL.tile, BADDIES.patrolTiles) };
