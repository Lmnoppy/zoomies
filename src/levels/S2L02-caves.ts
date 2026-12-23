import { BADDIES, LEVEL } from '../config/tuning';
import { deepen, ground, joinSections, parseLevel, TUNNEL_DEPTH, withPool, withTunnel } from './parseLevel';

/**
 * Stage 2, level 2 (card 028): Crystal Caves, trickier: Wisp's 5 lanterns have rolled into harder places.
 * Legend and rules: parseLevel.ts. Notes: docs/levels/S2-stage-two.md. The stage 1 version is L02.
 * Each section shows only the rows above the ground that it uses; `ground()` adds the rest.
 */
const SECTIONS: string[][] = [
  // Meet Wisp
  ground([
    '  S   W     * * * * * * * * * ',
  ]),
  // Three platforms up to the first lantern, two baddies below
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
    '           k         z    * * ',
  ]),
  // A crystal wall, then a lantern on a rock
  ground([
    '       * *                    ',
    '                              ',
    '               L              ',
    '             #####            ',
    '             #####            ',
    ' * * *  C    #####    k    * *',
  ]),
  // Splash pools with a sword between them
  withPool(ground([
    '       * *         * *        ',
    '      *   *       *   *       ',
    '              s               ',
    ' * *                     * *  ',
  ]), [6, 5], [18, 5]),
  // Bounce up to a high lantern shelf, a Grabber below
  ground([
    '       * * L *                ',
    '      =========               ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                            O ',
    '   ^       * * *  g  * * *    ',
  ]),
  // Speedway through the glowing crystals, a secret tunnel underneath (opens after a first finish)
  withTunnel(ground([
    '         * * * * * *          ',
    '                              ',
    '                              ',
    '*****     k        z    ******',
  ]), 'm'),
  // Cave steps, a skeleton guarding the lantern on top
  ground([
    '            L    k            ',
    '           #########          ',
    '       * * #########          ',
    '      ############## * *      ',
    '  * * ###################     ',
    '  #######################     ',
    '  ####################### * * ',
  ]),
  // Three crystal walls, the last lantern between them, and a magic sword
  ground([
    '         X                    ',
    '                              ',
    '* *  C    k    C * L *  C * * ',
  ]),
  // Last run: two skeletons in a row
  ground([
    '          * * * * *           ',
    '         ===========          ',
    '                              ',
    ' * *    k           k    * * *',
  ]),
  // Wisp's home door
  ground([
    '     * * *                    ',
    '  * *     * *     F           ',
  ]),
];

const map = joinSections(deepen(SECTIONS, TUNNEL_DEPTH), LEVEL.rows + TUNNEL_DEPTH);

export const S2L02 = { map, data: parseLevel(map, LEVEL.tile, BADDIES.patrolTiles) };
