import { BADDIES, LEVEL } from '../config/tuning';
import { deepen, ground, joinSections, parseLevel, TUNNEL_DEPTH, withPool, withTunnel } from './parseLevel';

/**
 * Stage 2, level 1 (card 028): Black Hole Meadow, trickier: the baddies have pinched Morag's cooking pots to wear as helmets.
 * Legend and rules: parseLevel.ts. Notes: docs/levels/S2-stage-two.md. The stage 1 version is L01.
 * Each section shows only the rows above the ground that it uses; `ground()` adds the rest.
 */
const SECTIONS: string[][] = [
  // Start: run
  ground([
    '  S     * * * * * * * * * * * ',
  ]),
  // Meet a wolf in a cooking pot, with room to work it out: bop, clang, bop again
  ground([
    '             * * * *          ',
    '                              ',
    '                              ',
    '        O                     ',
    ' * * * *        w      * * *  ',
  ]),
  // Steps up and down, then a sleepy zombie
  ground([
    '              ***             ',
    '         ***  ###             ',
    '    ***  ###  ###   ***       ',
    '    ###  ###  ###   ###   z   ',
  ]),
  // Splash pools: jump over, or fall in and pop straight back out
  withPool(ground([
    '         *          **        ',
    '        * *        *  *       ',
    '                              ',
    ' * * *        * *       * * * ',
  ]), [8, 3], [19, 4]),
  // Climb the platforms, a skeleton below
  ground([
    '                   * * *      ',
    '                  =======     ',
    '                              ',
    '            * * *             ',
    '           ======             ',
    '                              ',
    '     * * *                    ',
    '    ======                    ',
    '                          s   ',
    '  * *         k               ',
  ]),
  // Speedway past two baddies, a secret tunnel underneath (opens after a first finish)
  withTunnel(ground([
    '          * * * * *           ',
    '                              ',
    '                              ',
    '* * * *    w      k   * * * * ',
  ]), 'm'),
  // A crystal wall, a hill, and another crystal wall
  ground([
    '        * *                   ',
    '                              ',
    '                              ',
    '              * * *           ',
    '              #####           ',
    ' * * *   C    #####     C * * ',
  ]),
  // Bounce up to the high shelf, a Grabber down below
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
    ' ^    * * * * g  * * * * *    ',
  ]),
  // Big hills with a wolf on top
  ground([
    '           * * *              ',
    '                              ',
    '                              ',
    '              w               ',
    '          ########   * * *    ',
    '    * * * ########  ######    ',
    '   ###### ########  ######    ',
    '   ###### ########  ######  * ',
  ]),
  // Two crystal walls with a zombie between
  ground([
    ' * * *  C * *  z  * * C * * * ',
  ]),
  // Last speedway: a wolf and a skeleton
  ground([
    '         * * * * * *          ',
    '        ============          ',
    '                              ',
    '* * *    w          k   * * * ',
  ]),
  // Party: finish flag
  ground([
    '     * * *                    ',
    '  * *     * *    F            ',
  ]),
];

const map = joinSections(deepen(SECTIONS, TUNNEL_DEPTH), LEVEL.rows + TUNNEL_DEPTH);

export const S2L01 = { map, data: parseLevel(map, LEVEL.tile, BADDIES.patrolTiles) };
