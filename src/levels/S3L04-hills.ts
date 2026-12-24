import { BADDIES, LEVEL } from '../config/tuning';
import { deepen, ground, joinSections, parseLevel, TUNNEL_DEPTH, withPool, withTunnel } from './parseLevel';

/**
 * Stage 3, level 4 (card 033): Dougie's Hill: quicker eggs, pillow-throwing zombies, and the loch.
 * Legend and rules: parseLevel.ts. Notes: docs/levels/S3-stage-three.md. The stage 2 version is S2L04.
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
    ' * *   L                * * * ',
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
    '                      * *     ',
    '                     *   *    ',
    '                              ',
    '* L * * * * *              * *',
  ]), [21, 5]),
  // Bounce up to the shelf with a magnet, a Grabber and a zombie below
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
    '  ^     * * g * *    z   * * *',
  ]),
  // Third egg past a wolf and a skeleton
  ground([
    '                  * * *       ',
    '                 =======      ',
    '                              ',
    '          * * *               ',
    '         =======              ',
    '                              ',
    '   L       w         k    * * ',
  ]),
  // Up and over: a crystal wall and a big hill with a zombie on top
  ground([
    '               * * *          ',
    '                              ',
    '     * *                      ',
    '                  z           ',
    '              ########        ',
    '              ########        ',
    '           ##############     ',
    ' * *  C    ############## * * ',
  ]),
  // Big Bruno on the green, a block to hide behind
  ground([
    '      * * *                   ',
    '      #####                   ',
    '   O  #####                   ',
    ' * *  #####         b     * * ',
  ]),
  // Speedway with the fourth egg, over a secret burrow (opens after a first finish)
  withTunnel(ground([
    '         * * * * * *          ',
    '                              ',
    '                              ',
    '* * * *  L         w    * * * ',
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
    '#####~~~vvvv~~~vvvv~~~vvv#####',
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

export const S3L04 = { map, data: parseLevel(map, LEVEL.tile, BADDIES.patrolTiles) };
