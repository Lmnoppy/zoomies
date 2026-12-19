import { BADDIES, LEVEL } from '../config/tuning';
import { deepen, joinSections, parseLevel, TUNNEL_DEPTH, withTunnel } from './parseLevel';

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
  // Speedway: dash! Secret tunnel underneath (opens after the level is finished once).
  withTunnel([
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
  ]),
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

const map = joinSections(deepen(SECTIONS, TUNNEL_DEPTH), LEVEL.rows + TUNNEL_DEPTH);

export const L01 = { map, data: parseLevel(map, LEVEL.tile, BADDIES.patrolTiles) };
