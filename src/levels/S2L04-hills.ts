import { BADDIES, LEVEL } from '../config/tuning';
import { deepen, ground, joinSections, parseLevel, TUNNEL_DEPTH, withPool, withTunnel } from './parseLevel';

/**
 * Stage 2, level 4 (card 028): Dougie's Hill, trickier: the 4 eggs roll faster and further, and the bridge over the loch has more gaps.
 * Legend and rules: parseLevel.ts. Notes: docs/levels/S2-stage-two.md. The stage 1 version is L04.
 * Each section shows only the rows above the ground that it uses; `ground()` adds the rest.
 */
const SECTIONS: string[][] = [
  // Meet Dougie at the top of the hill
  ground([
    '            * * * * *         ',
    '                              ',
    '                              ',
    '  S    W     * * * * * * * *  ',
  ]),
  // First egg rolls along the meadow
  ground([
    '          * * * * *           ',
    '         ===========          ',
    '                              ',
    ' * *    L               * * * ',
  ]),
  // Three hills with baddies between
  ground([
    '  * * *     * * *     * * *   ',
    '  #####     #####     #####   ',
    '  #####     #####     #####   ',
    '  #####  w  #####  k  ##### * ',
  ]),
  // Second egg, then a splash pool
  withPool(ground([
    '                     * *      ',
    '                    *   *     ',
    '                              ',
    '*  L  * * * *             * * ',
  ]), [20, 5]),
  // Bounce up to the shelf with a magnet, a Grabber below
  ground([
    '     * * * * * *              ',
    '    ==============            ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                    m         ',
    '  ^     * * * g       * * * * ',
  ]),
  // Third egg, a zombie and a wolf
  ground([
    '                  * * *       ',
    '                 =======      ',
    '                              ',
    '          * * *               ',
    '         =======              ',
    '                              ',
    '   L       z         w    * * ',
  ]),
  // Up and over: a crystal wall and a big hill with a wolf on top
  ground([
    '               * * *          ',
    '                              ',
    '     * *                      ',
    '                  w           ',
    '              ########        ',
    '              ########        ',
    '           ##############     ',
    ' * *  C    ############## * * ',
  ]),
  // Speedway with the fourth egg, over a secret burrow (opens after a first finish)
  withTunnel(ground([
    '         * * * * * *          ',
    '                              ',
    '                              ',
    '* * * *   L         k   * * * ',
  ]), 'O'),
  // The loch
  [
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '        * * *      * * *      ',
    '                              ',
    '   B                          ',
    '#####~~~~vvvv~~~~vvvv~~~~#####',
    '#####vvvvvvvvvvvvvvvvvvvv#####',
    '#####vvvvvvvvvvvvvvvvvvvv#####',
    '#####v+v+v+vv+v+vv+v+v+vv#####',
    '#####vv+vv+vv+vv+vv+vv+vv#####',
    '##############################',
    '##############################',
  ],
  // Dougie's nest by the loch
  ground([
    '    * * *                     ',
    '  * *     * *     F  * * * *  ',
  ]),
];

const map = joinSections(deepen(SECTIONS, TUNNEL_DEPTH), LEVEL.rows + TUNNEL_DEPTH);

export const S2L04 = { map, data: parseLevel(map, LEVEL.tile, BADDIES.patrolTiles) };
