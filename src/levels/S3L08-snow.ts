import { BADDIES, LEVEL } from '../config/tuning';
import { deepen, ground, joinSections, parseLevel, TUNNEL_DEPTH, withTunnel } from './parseLevel';

/**
 * Stage 3, level 8 (card 033): The Snowy Mountains: the crossest yeti yet: three ninja kicks, sliding back each time.
 * Legend and rules: parseLevel.ts. Notes: docs/levels/S3-stage-three.md. The stage 2 version is S2L08.
 */
const SECTIONS: string[][] = [
  // A calm start, then Wisp behind the first wall
  ground([
    '          * * * * *           ',
    '                              ',
    '                              ',
    '  S     * * * * * *    H    * ',
  ]),
  // Taller snowy steps, a wolf and a skeleton between
  ground([
    '         * *                  ',
    '   * *   ####          * *    ',
    '   ####  ####          ####   ',
    '   ####  ####    w     #### * ',
  ]),
  // Morag, with platforms above and a zombie past them
  ground([
    '                * * *         ',
    '               =======        ',
    '                              ',
    '           * *                ',
    '          =====               ',
    '                              ',
    '  * H     * * * *    z   * *  ',
  ]),
  // Speedway past two baddies, an ice tunnel underneath with a sword (opens after a first finish)
  withTunnel(ground([
    '        * * * * * * *         ',
    '                              ',
    '                              ',
    '* * * *   k         w   * * * ',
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
    '          #########  * * *    ',
    '    * *   ######### ######    ',
    '   #####  ######### ######    ',
    '   #####  ######### ######  * ',
  ]),
  // Ember, then a bounce pad up to a high shelf, a Grabber below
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
    '  * * H    * *  ^    * g * *  ',
  ]),
  // Big Bruno in the snow, with a block to hide behind
  ground([
    '      * * *                   ',
    '      #####                   ',
    '   O  #####                   ',
    ' * *  #####         b     * * ',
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
  // The yeti! Each kick but the last sends him sliding back along the snow
  ground([
    '           Y                  ',
  ]),
  // Catch him up, and again
  ground([
    '  * * * * * * * * * * * * * * ',
  ]),
  // The flag, with room for everyone
  ground([
    '          F                   ',
  ]),
];

const map = joinSections(deepen(SECTIONS, TUNNEL_DEPTH), LEVEL.rows + TUNNEL_DEPTH);

export const S3L08 = { map, data: parseLevel(map, LEVEL.tile, BADDIES.patrolTiles) };
