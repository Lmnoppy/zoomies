import { BADDIES, LEVEL } from '../config/tuning';
import { joinSections, parseLevel } from './parseLevel';

/**
 * L05 Ember's Volcano (last level): Ember the little fire dragon has a cold. Find 3 warm honey drinks
 * and bring them to her; near her home she sneezes soft fire puffs (jump them, dash through them, or
 * let a shield pop). With her drinks she is all better and becomes a friend. Notes: docs/levels/L05-embers-volcano.md.
 */
const SECTIONS: string[][] = [
  // Meet Ember (sniffly)
  [
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '            * * * * *         ',
    '                              ',
    '                              ',
    '  S    W     * * * * * * * * *',
    '##############################',
    '##############################',
  ],
  // First drink up high, a skeleton below
  [
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '           L                  ',
    '         ========             ',
    '                              ',
    '   * * *                      ',
    '  =======                     ',
    '                  k      * *  ',
    '##############################',
    '##############################',
  ],
  // Warm rocks and a sleepy zombie
  [
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '    * * *                     ',
    '    #####           * * *     ',
    '    #####           #####     ',
    '    #####    z  * * #####  * *',
    '##############################',
    '##############################',
  ],
  // Big Bruno and a shield
  [
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '   O                          ',
    '                              ',
    '* * * *     b     * * * * * * ',
    '##############################',
    '##############################',
  ],
  // Second drink: bounce up
  [
    '                              ',
    '                              ',
    '     * L * *                  ',
    '    =========                 ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '   ^        * * * * * * * * * ',
    '##############################',
    '##############################',
  ],
  // Third drink between the rocks, magic sword
  [
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '  * *                   * *   ',
    '  ####      X           ####  ',
    '  ####                  ####  ',
    '  ####  k     L  * * * *####  ',
    '##############################',
    '##############################',
  ],
  // Shield before Ember's sneezes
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
    '* * * * * * * * * * * * * * * ',
    '##############################',
    '##############################',
  ],
  // Ember's home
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

const map = joinSections(SECTIONS, LEVEL.rows);

export const L05 = { map, data: parseLevel(map, LEVEL.tile, BADDIES.patrolTiles) };
