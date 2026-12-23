import { BADDIES, LEVEL } from '../config/tuning';
import { deepen, ground, joinSections, parseLevel, TUNNEL_DEPTH, withTunnel } from './parseLevel';

/**
 * Stage 2, level 8 (card 028): The Snowy Mountains, trickier: the yeti is back, throwing faster, and needs two ninja kicks.
 * Legend and rules: parseLevel.ts. Notes: docs/levels/S2-stage-two.md. The stage 1 version is L08.
 * Each section shows only the rows above the ground that it uses; `ground()` adds the rest.
 */
const SECTIONS: string[][] = [
  // A calm start, then Wisp behind the first wall
  ground([
    '          * * * * *           ',
    '                              ',
    '                              ',
    '  S     * * * * * *    H    * ',
  ]),
  // Taller snowy steps, a wolf between
  ground([
    '         * *                  ',
    '   * *   ####        * *      ',
    '   ####  ####        ####     ',
    '   ####  ####   w    ####  *  ',
  ]),
  // Morag, with platforms above
  ground([
    '                    * * *     ',
    '                   =======    ',
    '                              ',
    '             * * *            ',
    '            ======            ',
    '                              ',
    '  * * H     * * * * * * *     ',
  ]),
  // Speedway past two baddies, an ice tunnel underneath with a sword (opens after a first finish)
  withTunnel(ground([
    '        * * * * * * *         ',
    '                              ',
    '                              ',
    '* * * *   w         k   * * * ',
  ]), 's'),
  // A shield bubble, Dougie, then a crystal wall
  ground([
    '                      * *     ',
    '                              ',
    '                              ',
    '                              ',
    '   O                          ',
    '     * *    H   * * *  C * *  ',
  ]),
  // Up and over the big snowy hills, a skeleton on top
  ground([
    '           * * *              ',
    '                              ',
    '                              ',
    '              k               ',
    '          ########   * * *    ',
    '    * *   ########  ######    ',
    '   #####  ########  ######    ',
    '   #####  ########  ######  * ',
  ]),
  // Ember, then a bounce pad up to a high shelf
  ground([
    '               * * * * * *    ',
    '              =============   ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '  * * H    * *  ^   * * * *   ',
  ]),
  // Zog, then a Grabber and a wolf
  ground([
    '              * * * * * *     ',
    '             ============     ',
    '                              ',
    ' * * H        * * * g *    w  ',
  ]),
  // One more crystal wall and a snowy step
  ground([
    '              * *             ',
    '                              ',
    '                              ',
    '      * *                     ',
    '      ####                    ',
    ' * *  ####     C  * * * * *   ',
  ]),
  // Nearly there: Clover behind the last wall. The yeti rolls his snowballs along here
  ground([
    '                    * * * * * ',
    '                              ',
    '                              ',
    '  * * * * * * * *   H     * * ',
  ]),
  // The yeti! The first kick sends him sliding back along the snow
  ground([
    '           Y                  ',
  ]),
  // Catch him up for one more kick, then the flag, with room for everyone
  ground([
    '          F                   ',
  ]),
];

const map = joinSections(deepen(SECTIONS, TUNNEL_DEPTH), LEVEL.rows + TUNNEL_DEPTH);

export const S2L08 = { map, data: parseLevel(map, LEVEL.tile, BADDIES.patrolTiles) };
