import { BADDIES, LEVEL } from '../config/tuning';
import { deepen, ground, joinSections, parseLevel, TUNNEL_DEPTH, withPool, withTunnel } from './parseLevel';

/**
 * Stage 3, level 1 (card 033): Black Hole Meadow: the baddies are cross now and hit back, so this one gives plenty of room to learn the "!".
 * Legend and rules: parseLevel.ts. Notes: docs/levels/S3-stage-three.md. The stage 2 version is S2L01.
 */
const SECTIONS: string[][] = [
  // Start: run
  ground([
    '  S     * * * * * * * * * * * ',
  ]),
  // One wolf with room to learn: it stops, "!", then pounces. A shield first
  ground([
    '            * * * * *         ',
    '                              ',
    '                              ',
    '     O                        ',
    ' * * * *          w      * * *',
  ]),
  // Blocks to hide behind, a skeleton lobbing bones between them
  ground([
    '       * * *         * * *    ',
    '       #####         #####    ',
    '       #####         #####    ',
    ' * *   #####    k    #####  * ',
  ]),
  // Splash pools with a wolf in the middle
  withPool(ground([
    '    * *             * *       ',
    '   *   *           *   *      ',
    '                              ',
    ' *         * w *         * * *',
  ]), [3, 4], [18, 5]),
  // Climb the platforms, a zombie and a skeleton below
  ground([
    '                    * * *     ',
    '                   =======    ',
    '                              ',
    '            * * *             ',
    '           ======             ',
    '                              ',
    '     * * *                    ',
    '    ======                    ',
    '                          s   ',
    '  * *      z         k        ',
  ]),
  // Speedway past two baddies, a secret tunnel underneath (opens after a first finish)
  withTunnel(ground([
    '          * * * * *           ',
    '                              ',
    '                              ',
    '* * * *    w       z  * * * * ',
  ]), 'm'),
  // Big Bruno and his dust waves: hop over them, or zoom right through him
  ground([
    '             * * * *          ',
    '                              ',
    '      O                       ',
    '                              ',
    ' * * *           b      * * * ',
  ]),
  // A crystal wall, a hill with a wolf on top, and another crystal wall
  ground([
    '               * * *          ',
    '                              ',
    '        * *                   ',
    '                w             ',
    '             ########         ',
    '             ########         ',
    ' * * *   C   ########    C  * ',
  ]),
  // Bounce up to the high shelf, two Grabbers down below
  ground([
    '    * * * * * *               ',
    '   ============               ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    ' ^    * * g * *  * * g * *    ',
  ]),
  // Big hills, a skeleton on the tallest
  ground([
    '           * * *              ',
    '                              ',
    '                              ',
    '              k               ',
    '          #########   * * *   ',
    '    * * * #########  ######   ',
    '   ###### #########  ######   ',
    '   ###### #########  ######  *',
  ]),
  // Two crystal walls with a zombie between
  ground([
    ' * * *  C * *   z   * * C * * ',
  ]),
  // Last speedway: a wolf and a skeleton, a shelf above to go over them
  ground([
    '         * * * * * *          ',
    '        ============          ',
    '                              ',
    '* * *     w          k   * * *',
  ]),
  // Party: finish flag
  ground([
    '     * * *                    ',
    '  * *     * *    F            ',
  ]),
];

const map = joinSections(deepen(SECTIONS, TUNNEL_DEPTH), LEVEL.rows + TUNNEL_DEPTH);

export const S3L01 = { map, data: parseLevel(map, LEVEL.tile, BADDIES.patrolTiles) };
