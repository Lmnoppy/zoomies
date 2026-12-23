import { BADDIES, LEVEL } from '../config/tuning';
import { deepen, joinSections, parseLevel, TUNNEL_DEPTH, withTunnel } from './parseLevel';

/**
 * L08 The Snowy Mountains (card 027), the last level of stage 1: a big hairy yeti is throwing snowballs at
 * the friends from levels 2 to 7, who hide behind snow walls (H). Dodge the snowballs, shelter with the
 * friends, get up close and ninja kick him (Y). Notes: docs/levels/L08-snowy-mountains.md.
 */
const SECTIONS: string[][] = [
  // A calm start, then Wisp behind the first wall
  [
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '          * * * * *           ',
    '                              ',
    '                              ',
    '  S     * * * * * * *  H    * ',
    '##############################',
    '##############################',
  ],
  // Snowy steps to hop over
  [
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '      ***           ***       ',
    '     *   *         *   *      ',
    '    *     *       *     *     ',
    '                              ',
    ' *    ###    * *    ###    *  ',
    '##############################',
    '##############################',
  ],
  // Morag, with platforms above
  [
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                     * * *    ',
    '                    =======   ',
    '              * * *           ',
    '             =======          ',
    '                              ',
    '  * * H     * * * * * * * *   ',
    '##############################',
    '##############################',
  ],
  // Speedway past a wolf; an ice tunnel underneath with a sword (opens after a first finish)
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
  // A shield bubble (it pops instead of you getting bumped), then Dougie
  [
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                    * * * *   ',
    '                              ',
    '    O                         ',
    '   * *   * *  H     * * * *   ',
    '##############################',
    '##############################',
  ],
  // Up and over the snowy hills (every hill sits on the ground)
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
  // Ember, then a bounce pad up to a high shelf
  [
    '                              ',
    '                 * * * * *    ',
    '                ===========   ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '  * * H    * *  ^  * * * * *  ',
    '##############################',
    '##############################',
  ],
  // Zog, and a sneaky Grabber after the diamonds
  [
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '             * * * * * *      ',
    '            =============     ',
    '                              ',
    '*  * H   *   * *  * g*  *  *  ',
    '##############################',
    '##############################',
  ],
  // Nearly there: Clover behind the last wall. The yeti rolls his snowballs along here
  [
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                  * * * * *   ',
    '                              ',
    '                              ',
    '  * * * * * * * * * H     * * ',
    '##############################',
    '##############################',
  ],
  // The yeti! Then the flag, with room for everyone
  [
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '           Y              F   ',
    '##############################',
    '##############################',
  ],
];

const map = joinSections(deepen(SECTIONS, TUNNEL_DEPTH), LEVEL.rows + TUNNEL_DEPTH);

export const L08 = { map, data: parseLevel(map, LEVEL.tile, BADDIES.patrolTiles) };
