import { BADDIES, LEVEL } from '../config/tuning';
import { deepen, joinSections, parseLevel } from './parseLevel';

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
    '        * * *         O       ',
    '       =======                ',
    '  * *        z     * * * * *  ',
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
    '         *   *                ',
    '        *     *               ',
    '       *       *              ',
    '                              ',
    '  * *      C   k   L    * * * ',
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
    '                  s     m     ',
    '                              ',
    '  * * *  ^          * * * * * ',
    '##############################',
    '##############################',
  ],
  // Speedway through the glowing crystals, with a secret tunnel underneath: drop down a hole for a
  // row of extra diamonds, and a mushroom at each end bounces you back up (so you can go either way).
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
    '**********k***********z*******',
    '##    ##################    ##',
    '##    ##################    ##',
    '##                          ##',
    '##  * * * * * * * * * * *   ##',
    '## ^ * * * * * * * * * *  ^ ##',
    '##############################',
    '##############################',
  ],
  // Cave steps, lantern on top
  [
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                  L   s       ',
    '              ##########      ',
    '         * *  ##########      ',
    '        ################  * * ',
    '   * *  ##################    ',
    '  ##### ##################z   ',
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
    '    X                         ',
    '                              ',
    ' * * *   C    * L * k  C  * * ',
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

/** Rows of rock under the ground, for the secret tunnel (the camera dips down to show it). */
const DEEP = 5;
const map = joinSections(deepen(SECTIONS, DEEP), LEVEL.rows + DEEP);

export const L02 = { map, data: parseLevel(map, LEVEL.tile, BADDIES.patrolTiles) };
