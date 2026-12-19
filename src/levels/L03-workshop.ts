import { BADDIES, LEVEL } from '../config/tuning';
import { joinSections, parseLevel } from './parseLevel';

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
  // Speedway past Big Bruno
  [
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
  ],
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

const map = joinSections(SECTIONS, LEVEL.rows);

export const L03 = { map, data: parseLevel(map, LEVEL.tile, BADDIES.patrolTiles) };
