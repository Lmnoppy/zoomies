import { LEVEL } from '../config/tuning';
import { joinSections, parseLevel } from './parseLevel';

/**
 * L02 Crystal Caves: Wisp's lantern quest. Notes and beat chart: docs/levels/L02-crystal-caves.md.
 * Legend as L01, plus L lantern and W where Wisp waits. F is Wisp's door (opens with all 5 lanterns).
 */
const SECTIONS: string[][] = [
  // Meet Wisp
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
    '  S   W    * * * * * * * * *  ',
    '##############################',
    '##############################',
  ],
  // First lantern up on easy platforms
  [
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                  L           ',
    '               ========       ',
    '                              ',
    '        * * *                 ',
    '       =======                ',
    '  * *              * * * * *  ',
    '##############################',
    '##############################',
  ],
  // Crystal wall, lantern just after
  [
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '         * * *                ',
    '        *     *               ',
    '       *       *              ',
    '                              ',
    '  * *      C       L    * * * ',
    '##############################',
    '##############################',
  ],
  // Bounce pad to a high lantern shelf
  [
    '                              ',
    '           * L *              ',
    '         =========            ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '  * * *  ^          * * * * * ',
    '##############################',
    '##############################',
  ],
  // Speedway through the glowing crystals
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
    '******************************',
    '##############################',
    '##############################',
  ],
  // Cave steps, lantern on top
  [
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                  L           ',
    '              ##########      ',
    '         * *  ##########      ',
    '        ##### ##########  * * ',
    '   * *  ##### ##########      ',
    '  ##### ##### ##########      ',
    '##############################',
    '##############################',
  ],
  // Two walls, last lantern between them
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
    ' * * *   C    * L *    C  * * ',
    '##############################',
    '##############################',
  ],
  // Wisp's home door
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
    '  * *     * *     F           ',
    '##############################',
    '##############################',
  ],
];

const map = joinSections(SECTIONS, LEVEL.rows);

export const L02 = { map, data: parseLevel(map, LEVEL.tile) };
