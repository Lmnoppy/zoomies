import { BADDIES, LEVEL } from '../config/tuning';
import { deepen, joinSections, parseLevel, TUNNEL_DEPTH, withTunnel } from './parseLevel';

/**
 * L04 Dougie's Hill: Dougie the Dino's 4 eggs rolled down the hill. Catch them (they roll away when
 * you come close, slower than you run, and stop to wait). Notes: docs/levels/L04-dougies-hill.md.
 * Legend as before, plus v water and + a diamond under water, B the water bubble. L = an egg (on the ground so it can roll), W = where Dougie waits, F = Dougie's nest.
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
  // The loch: a wobbly bridge with a gap. Splash in and you pop straight back out, or pick up the
  // water bubble first and swim down for the diamonds on the bottom (card 020).
  [
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '        * * *      * * *      ',
    '                              ',
    '                              ',
    '   B                          ',
    '#####~~~~~~~~~vvv~~~~~~~~#####',
    '#####vvvvvvvvvvvvvvvvvvvv#####',
    '#####vvvvvvvvvvvvvvvvvvvv#####',
    '#####v+v+v+vvvvvvv+v+v+vv#####',
    '#####vv+vv+vv+vv+vv+vv+vv#####',
    '##############################',
    '##############################',
  ],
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
