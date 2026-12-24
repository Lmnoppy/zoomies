import { BADDIES, LEVEL } from '../config/tuning';
import { deepen, ground, joinSections, parseLevel, TUNNEL_DEPTH, withTunnel } from './parseLevel';

/**
 * Stage 3, level 5 (card 033): Ember's Volcano: warm rocks to hide behind, and Big Bruno twice.
 * Legend and rules: parseLevel.ts. Notes: docs/levels/S3-stage-three.md. The stage 2 version is S2L05.
 */
const SECTIONS: string[][] = [
  // Meet Ember (sniffly again)
  ground([
    '            * * * * *         ',
    '                              ',
    '                              ',
    '  S    W     * * * * * * * *  ',
  ]),
  // First drink two platforms up, two baddies below
  ground([
    '               L * *          ',
    '            ========          ',
    '                              ',
    '    * * *                     ',
    '   =======                    ',
    '                              ',
    '         k          w     * * ',
  ]),
  // Three warm rocks to climb and hide behind, baddies between
  ground([
    '             * * *            ',
    '   * * *     ######           ',
    '   #####     ######     * *   ',
    '   #####     ######     ####  ',
    '   #####  k  ######  z  ####  ',
  ]),
  // Big Bruno in three pots, a secret tunnel underneath (opens after a first finish)
  withTunnel(ground([
    '            * * * *           ',
    '                              ',
    '       O                      ',
    '                              ',
    '* * * *        b    * * * * * ',
  ]), 'm'),
  // Second drink: bounce up, a Grabber and a skeleton below
  ground([
    '      * L * *                 ',
    '     ==========               ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '   ^     * g * * *    k   * * ',
  ]),
  // Crystal walls with a cross wolf between
  ground([
    '     * *                      ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    ' * *  C  * *  w  * * C  * * * ',
  ]),
  // Third drink between the rocks, and the magic sword
  ground([
    '  * *                   * *   ',
    '  ####                  ####  ',
    '  ####       X          ####  ',
    '  ####                  ####  ',
    '  ####   z       L  * * ####  ',
  ]),
  // Three platforms up to the last drink, two wolves below
  ground([
    '                    L         ',
    '                 =======      ',
    '                              ',
    '           * * *              ',
    '          ======              ',
    '                              ',
    '    * * *                     ',
    '   ======                     ',
    '                              ',
    '           w         w    * * ',
  ]),
  // Big Bruno again, and a sword
  ground([
    '             * * * *          ',
    '                              ',
    '                              ',
    '        s                     ',
    ' * * *          b      * * *  ',
  ]),
  // Last skeleton and zombie, a shelf above to go over them
  ground([
    '         * * * * * *          ',
    '        =============         ',
    '                              ',
    ' * *     k          z   * * * ',
  ]),
  // A shield and the fire bubble before Ember's sneezes
  ground([
    '    O             * *         ',
    '                  ####        ',
    '* * * * * * R     ####  * * * ',
  ]),
  // Ember's home
  ground([
    '      * * * * *               ',
    '                              ',
    '    * * *                     ',
    '  * *          F              ',
  ]),
];

const map = joinSections(deepen(SECTIONS, TUNNEL_DEPTH), LEVEL.rows + TUNNEL_DEPTH);

export const S3L05 = { map, data: parseLevel(map, LEVEL.tile, BADDIES.patrolTiles) };
