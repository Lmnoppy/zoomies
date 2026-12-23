import { BADDIES, LEVEL } from '../config/tuning';
import { deepen, ground, joinSections, parseLevel, TUNNEL_DEPTH, withTunnel } from './parseLevel';

/**
 * Stage 2, level 5 (card 028): Ember's Volcano, trickier: 4 warm drinks, two Big Brunos, and more sneezes.
 * Legend and rules: parseLevel.ts. Notes: docs/levels/S2-stage-two.md. The stage 1 version is L05.
 * Each section shows only the rows above the ground that it uses; `ground()` adds the rest.
 */
const SECTIONS: string[][] = [
  // Meet Ember (sniffly again)
  ground([
    '            * * * * *         ',
    '                              ',
    '                              ',
    '  S    W     * * * * * * * *  ',
  ]),
  // First drink two platforms up, two skeletons below
  ground([
    '               L * *          ',
    '            ========          ',
    '                              ',
    '    * * *                     ',
    '   =======                    ',
    '                              ',
    '         k          k     * * ',
  ]),
  // Three warm rocks to climb, baddies between
  ground([
    '             * * *            ',
    '   * * *     ######           ',
    '   #####     ######     * *   ',
    '   #####     ######     ####  ',
    '   #####  z  ######  k  ####  ',
  ]),
  // Big Bruno with two pots on, a secret tunnel underneath (opens after a first finish)
  withTunnel(ground([
    '            * * * *           ',
    '                              ',
    '       O                      ',
    '                              ',
    '* * * *        b    * * * * * ',
  ]), 'm'),
  // Second drink: bounce up, a Grabber below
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
    '   ^     * * *  g   * * * * * ',
  ]),
  // Crystal walls with a sleepy zombie between
  ground([
    '     * *                      ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    ' * *  C  * * z   * * C  * * * ',
  ]),
  // Third drink between the rocks, and the magic sword
  ground([
    '  * *                   * *   ',
    '  ####                  ####  ',
    '  ####       X          ####  ',
    '  ####                  ####  ',
    '  ####   k       L  * * ####  ',
  ]),
  // Three platforms up to the last drink, a wolf below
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
    '              w         * * * ',
  ]),
  // Big Bruno again, and a sword
  ground([
    '             * * * *          ',
    '                              ',
    '                              ',
    '        s                     ',
    ' * * *          b      * * *  ',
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

export const S2L05 = { map, data: parseLevel(map, LEVEL.tile, BADDIES.patrolTiles) };
