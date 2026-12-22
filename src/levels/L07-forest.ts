import { BADDIES, LEVEL } from '../config/tuning';
import { deepen, joinSections, parseLevel, TUNNEL_DEPTH, withTunnel } from './parseLevel';

/**
 * L07 Clover's Meadow (card 025): a sunny meadow by the forest, ridden on Thistle the unicorn. Clover the
 * rabbit's 4 baby bunnies are playing hide and seek in the bushes (L: only their wee ears peek out).
 * Find them all and bring them home to Clover's burrow. Notes: docs/levels/L07-clovers-meadow.md.
 */
const SECTIONS: string[][] = [
  // Meet Clover and hop on Thistle
  [
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '              * * * * *       ',
    '                              ',
    '                              ',
    '  S      W    * * * * * * * * ',
    '##############################',
    '##############################',
  ],
  // Gallop and jump: first baby in a bush on the ground
  [
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '     ***          ***         ',
    '    *   *        *   *        ',
    '   *     *      *     *       ',
    '                              ',
    ' *  ###     *  * ###   L  * * ',
    '##############################',
    '##############################',
  ],
  // Up the platforms: second baby on the top one
  [
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                    L         ',
    '               * * ======     ',
    '              =====           ',
    '         * *                  ',
    '        =====       * * * *   ',
    '   * *               w        ',
    '##############################',
    '##############################',
  ],
  // Speedway past a wolf; a secret tunnel underneath with a sword (opens after a first finish)
  withTunnel([
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '          * * * * *           ',
    '                              ',
    '* * * * * * *   w   * * * * * ',
    '##############################',
    '##############################',
  ], 's'),
  // A crystal wall and a shield bubble
  [
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '           * * *              ',
    '          *     *             ',
    '         *       *            ',
    '                              ',
    '    O                         ',
    '   * *      C      * * * * *  ',
    '##############################',
    '##############################',
  ],
  // Bounce pad up to a high shelf: third baby up there
  [
    '                              ',
    '   * * * L * *                ',
    '  ============                ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    ' ^     * * * * * *   ^   * *  ',
    '##############################',
    '##############################',
  ],
  // Hills to jump up (every hill sits on the ground: nothing to get stuck under)
  [
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '           * * *              ',
    '          #######   * * *     ',
    '    * *   #######  #######    ',
    '   ###### #######  #######    ',
    '   ###### #######  #######  * ',
    '##############################',
    '##############################',
  ],
  // Fourth baby between two blocks
  [
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '      * * *         * * *     ',
    '                              ',
    '     #####           #####    ',
    ' * * #####    L      ##### * *',
    '##############################',
    '##############################',
  ],
  // Last gallop, with a sneaky Grabber after the diamonds
  [
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '         * * * * * *          ',
    '        ============          ',
    '                              ',
    '*  *  *  *  * g*  *  *  *  *  ',
    '##############################',
    '##############################',
  ],
  // Clover's burrow
  [
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '      * * * * *               ',
    '                              ',
    '    * * *                     ',
    '  * *          F              ',
    '##############################',
    '##############################',
  ],
];

const map = joinSections(deepen(SECTIONS, TUNNEL_DEPTH), LEVEL.rows + TUNNEL_DEPTH);

export const L07 = { map, data: parseLevel(map, LEVEL.tile, BADDIES.patrolTiles) };
