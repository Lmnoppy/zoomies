import { BADDIES, LEVEL } from '../config/tuning';
import { deepen, ground, joinSections, parseLevel, TUNNEL_DEPTH, withPool, withTunnel } from './parseLevel';

/**
 * Stage 2, level 7 (card 028): Clover's Meadow, trickier: the 4 baby bunnies have found better hiding places. Ride Thistle over streams and hills.
 * Legend and rules: parseLevel.ts. Notes: docs/levels/S2-stage-two.md. The stage 1 version is L07.
 * Each section shows only the rows above the ground that it uses; `ground()` adds the rest.
 */
const SECTIONS: string[][] = [
  // Meet Clover and hop on Thistle
  ground([
    '              * * * * *       ',
    '                              ',
    '                              ',
    '  S      W    * * * * * * * * ',
  ]),
  // Gallop over the blocks: a baby on the last one
  ground([
    '                 L            ',
    '          ***   ####          ',
    '    ***   ###   ####          ',
    '    ###   ###   ####    w     ',
  ]),
  // Two streams to jump: fall in and you pop straight back out
  withPool(ground([
    '       **         * *         ',
    '      *  *       *   *        ',
    '                              ',
    ' * *        * *         * * * ',
  ]), [6, 4], [17, 5]),
  // Up the platforms: second baby on the top one
  ground([
    '                   * L        ',
    '                  ========    ',
    '                              ',
    '            * * *             ',
    '           ======             ',
    '                              ',
    '     * * *                    ',
    '    ======                    ',
    '                              ',
    '         w          z     * * ',
  ]),
  // Speedway past two wolves, a secret tunnel underneath with a sword (opens after a first finish)
  withTunnel(ground([
    '        * * * * * * *         ',
    '                              ',
    '                              ',
    '* * * *   w         w   * * * ',
  ]), 's'),
  // A crystal wall, a shield bubble, and a hill
  ground([
    '          * *                 ',
    '                              ',
    '                 * * *        ',
    '                 #####        ',
    '   O             #####        ',
    '     * *   C     #####   * *  ',
  ]),
  // Bounce up to a high shelf: third baby up there, a Grabber below
  ground([
    '    * * * L *                 ',
    '   ============               ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    ' ^      * * *   g   * * * *   ',
  ]),
  // Big hills with a wolf on top
  ground([
    '          * * * *             ',
    '                              ',
    '                              ',
    '              w               ',
    '         #########   * * *    ',
    '  * * *  #########  ######    ',
    '  #####  #########  ######    ',
    '  #####  #########  ######  * ',
  ]),
  // Fourth baby between two tall blocks
  ground([
    '       * *          * *       ',
    '      #####        #####      ',
    '      #####        #####      ',
    '      #####        #####      ',
    ' * *  #####   L    #####  * * ',
  ]),
  // Last gallop: a Grabber, a skeleton and a crystal wall
  ground([
    '   * * * * *                  ',
    '  ==========                  ',
    '                              ',
    '   * *  g   * *  C     k    * ',
  ]),
  // Clover's burrow
  ground([
    '      * * * * *               ',
    '                              ',
    '    * * *                     ',
    '  * *          F              ',
  ]),
];

const map = joinSections(deepen(SECTIONS, TUNNEL_DEPTH), LEVEL.rows + TUNNEL_DEPTH);

export const S2L07 = { map, data: parseLevel(map, LEVEL.tile, BADDIES.patrolTiles) };
