import { BADDIES, LEVEL } from '../config/tuning';
import { deepen, ground, joinSections, parseLevel, TUNNEL_DEPTH, withPool, withTunnel } from './parseLevel';

/**
 * Stage 3, level 2 (card 033): Crystal Caves: five lanterns, with skeletons lobbing bones between the rocks.
 * Legend and rules: parseLevel.ts. Notes: docs/levels/S3-stage-three.md. The stage 2 version is S2L02.
 */
const SECTIONS: string[][] = [
  // Meet Wisp
  ground([
    '  S   W     * * * * * * * * * ',
  ]),
  // Rocks to hide behind, a skeleton between
  ground([
    '       * *           * *      ',
    '      ####          ####      ',
    '      ####          ####      ',
    '  * * ####    k     ####  * * ',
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
    '     O                        ',
    '           z         k    * * ',
  ]),
  // A crystal wall, then a lantern on a rock with a wolf beyond
  ground([
    '       * *                    ',
    '                              ',
    '               L              ',
    '             #####            ',
    '             #####            ',
    ' * * *  C    #####     w    * ',
  ]),
  // Splash pools with a skeleton and a sword between them
  withPool(ground([
    '     * *             * *      ',
    '    *   *           *   *     ',
    '             s                ',
    ' *           k            * * ',
  ]), [4, 5], [19, 5]),
  // Bounce up to a high lantern shelf, a Grabber and a zombie below
  ground([
    '       * * L *                ',
    '      =========               ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '   ^      * g *  * *   z    * ',
  ]),
  // Speedway through the glowing crystals, a secret tunnel underneath (opens after a first finish)
  withTunnel(ground([
    '         * * * * * *          ',
    '                              ',
    '                              ',
    '*****     w        k     *****',
  ]), 'm'),
  // Cave steps, a skeleton guarding the lantern on top, a wolf at the bottom
  ground([
    '            L    k            ',
    '          ##########          ',
    '       * *##########          ',
    '     ###############          ',
    '  * *#################        ',
    '  ####################        ',
    '  ####################   w  * ',
  ]),
  // Three crystal walls, the last lantern between them, and a magic sword
  ground([
    '         X                    ',
    '                              ',
    '                              ',
    '* *  C    k    C * L *  C * * ',
  ]),
  // Last run: a skeleton, a zombie and a shelf above
  ground([
    '          * * * * *           ',
    '         ===========          ',
    '                              ',
    ' * *     k           z    * * ',
  ]),
  // Wisp's home door
  ground([
    '     * * *                    ',
    '  * *     * *     F           ',
  ]),
];

const map = joinSections(deepen(SECTIONS, TUNNEL_DEPTH), LEVEL.rows + TUNNEL_DEPTH);

export const S3L02 = { map, data: parseLevel(map, LEVEL.tile, BADDIES.patrolTiles) };
