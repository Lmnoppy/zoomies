import { BADDIES, LEVEL } from '../config/tuning';
import { deepen, ground, joinSections, parseLevel, TUNNEL_DEPTH, withPool, withTunnel } from './parseLevel';

/**
 * Stage 3, level 7 (card 033): Clover's Meadow on Thistle: pouncing wolves, streams and high shelves.
 * Legend and rules: parseLevel.ts. Notes: docs/levels/S3-stage-three.md. The stage 2 version is S2L07.
 */
const SECTIONS: string[][] = [
  // Meet Clover and hop on Thistle
  ground([
    '              * * * * *       ',
    '                              ',
    '                              ',
    '  S      W    * * * * * * * * ',
  ]),
  // Gallop over the blocks: a baby on the last one, a wolf beyond
  ground([
    '                 L            ',
    '          ***   ####          ',
    '    ***   ###   ####          ',
    '    ###   ###   ####     w    ',
  ]),
  // Two streams to jump with a skeleton between
  withPool(ground([
    '      * *            * *      ',
    '     *   *          *   *     ',
    '                              ',
    ' *           k            * * ',
  ]), [5, 5], [19, 5]),
  // Up the platforms: second baby on the top one, two baddies below
  ground([
    '                   * L        ',
    '                  ========    ',
    '                              ',
    '            * * *             ',
    '           ======             ',
    '                              ',
    '     * * *                    ',
    '    ======                    ',
    '      O                       ',
    '         w          z     * * ',
  ]),
  // Speedway past two wolves, a secret tunnel underneath with a sword (opens after a first finish)
  withTunnel(ground([
    '        * * * * * * *         ',
    '                              ',
    '                              ',
    '* * * *   w         w   * * * ',
  ]), 's'),
  // Big Bruno in the clearing, with a block to hide behind
  ground([
    '      * * *                   ',
    '      #####                   ',
    '      #####                   ',
    ' * *  #####        b     * * *',
  ]),
  // A crystal wall, a shield bubble, and a hill with a skeleton on top
  ground([
    '          * *                 ',
    '                              ',
    '                    k         ',
    '                 #######      ',
    '   O             #######      ',
    '     * *   C     #######   * *',
  ]),
  // Bounce up to a high shelf: third baby up there, a Grabber and a zombie below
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
    ' ^    * * g * *      z    * * ',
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
  // Last gallop: a Grabber, a crystal wall and a skeleton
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

export const S3L07 = { map, data: parseLevel(map, LEVEL.tile, BADDIES.patrolTiles) };
