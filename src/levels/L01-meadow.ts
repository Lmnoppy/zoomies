import { BADDIES, LEVEL } from '../config/tuning';
import { joinSections, parseLevel } from './parseLevel';

/**
 * L01 Black Hole Meadow. Design notes, beat chart and legend: docs/levels/L01-black-hole-meadow.md.
 * Each section is 30 tiles wide; sections are padded with sky at the top to LEVEL.rows rows.
 * Legend: # solid, = one-way platform, * diamond, C crystal wall, ^ bounce pad, S start, F finish.
 */
const SECTIONS: string[][] = [
  // Start: run (diamond trail)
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
    '  S    * * * * * * * * * * * *',
    '##############################',
    '##############################',
  ],
  // Teach jump: little blocks, diamond arcs
  [
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '     ***          ***         ',
    '    *   *        *   *        ',
    '   *     *      *     *    ** ',
    '                         ##   ',
    ' *  ### g *  * ####   * ####  ',
    '##############################',
    '##############################',
  ],
  // Practise: one-way platforms up, bounce pad
  [
    '                              ',
    '                              ',
    '                     * * *    ',
    '                    ======    ',
    '                              ',
    '             * * *            ',
    '            ======            ',
    '                              ',
    '     * * *      O         s   ',
    '    ======     ^      * * * * ',
    '##############################',
    '##############################',
  ],
  // Speedway: dash!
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
    '***************w**************',
    '##############################',
    '##############################',
  ],
  // Twist: crystal wall, diamond arc shows the spin
  [
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '           * * *              ',
    '          *     *             ',
    '         *       *            ',
    '                              ',
    '                              ',
    '   * *      C      * * * * *  ',
    '##############################',
    '##############################',
  ],
  // Bounce pad to a high diamond shelf
  [
    '                              ',
    '   * * * * * *                ',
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
  // Hills: raised steps
  [
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '           * * *              ',
    '          #######   * * *     ',
    '    * *   #######  #######    ',
    '   ###### #######  #######  * ',
    '   ###### #######  #######  w ',
    '##############################',
    '##############################',
  ],
  // Two crystal walls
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
    ' * * *   C   * * *   C  * * * ',
    '##############################',
    '##############################',
  ],
  // Last speedway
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
    '*  *  *  *  *  *  *  *w *  *  ',
    '##############################',
    '##############################',
  ],
  // Party: finish flag
  [
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '     * * *                    ',
    '  * *     * *    F            ',
    '##############################',
    '##############################',
  ],
];

const map = joinSections(SECTIONS, LEVEL.rows);

export const L01 = { map, data: parseLevel(map, LEVEL.tile, BADDIES.patrolTiles) };
