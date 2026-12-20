import { BADDIES, LEVEL } from '../config/tuning';
import { deepen, joinSections, parseLevel, TUNNEL_DEPTH, withTunnel } from './parseLevel';

/**
 * L03 Big Morag's Workshop: find Morag's 4 lost tools and bring them home. Notes: docs/levels/L03-morags-workshop.md.
 * Legend as L01/L02, plus ~ wobbly rope bridge, b Big Bruno the orc. L = a tool, W = where Morag waits, F = the workshop.
 */
const SECTIONS: string[][] = [
  // Meet Morag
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
    '  S    W     * * * * * * * * *',
    '##############################',
    '##############################',
  ],
  // First tool up on a platform, a wolf below
  [
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '              L               ',
    '           ==========         ',
    '      * * *                   ',
    '     =======                  ',
    '  * *               w  * * *  ',
    '##############################',
    '##############################',
  ],
  // Wobbly bridge between two towers, tool in the middle
  [
    '                              ',
    '                              ',
    '                              ',
    '             L                ',
    '                              ',
    '       * * *    * * *         ',
    '  ####~~~~~~~~~~~~~~~~####    ',
    '  ####                ####    ',
    '  ####                ####    ',
    '* ####    w           #### * *',
    '##############################',
    '##############################',
  ],
  // Speedway past Big Bruno, secret tunnel with a diamond magnet underneath (opens after a first finish)
  withTunnel([
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '    O                         ',
    '                              ',
    '* * * * * *   b    * * * * * *',
    '##############################',
    '##############################',
  ], 'm'),
  // Steps up to the third tool, and a sword
  [
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '           * L *              ',
    '           #####              ',
    '    * * *  #####    s         ',
    '    #####  #####              ',
    '    #####  #####  * * * * * * ',
    '##############################',
    '##############################',
  ],
  // High bridge: platform, then up to the swaying planks
  [
    '                              ',
    '                              ',
    '            * L * *           ',
    '          ~~~~~~~~~~~~        ',
    '                              ',
    '   * * *                      ',
    '   ======                     ',
    '                              ',
    '                              ',
    '              w       * * * * ',
    '##############################',
    '##############################',
  ],
  // Last run home
  [
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '        * * * * *             ',
    '       ===========            ',
    '                              ',
    '*  *  * g*  *  *  *  *  *  *  ',
    '##############################',
    '##############################',
  ],
  // Captain Grumbleguts guards his sack of nicked diamonds: bop him three times (card 019).
  [
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '      * * *       * * *       ',
    '                              ',
    '  * *         G               ',
    '##############################',
    '##############################',
  ],
  // Morag's workshop
  [
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '    * * *                     ',
    '  * *     * *     F           ',
    '##############################',
    '##############################',
  ],
];

const map = joinSections(deepen(SECTIONS, TUNNEL_DEPTH), LEVEL.rows + TUNNEL_DEPTH);

export const L03 = { map, data: parseLevel(map, LEVEL.tile, BADDIES.patrolTiles) };
