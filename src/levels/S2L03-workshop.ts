import { BADDIES, LEVEL } from '../config/tuning';
import { deepen, ground, joinSections, parseLevel, TUNNEL_DEPTH, withPool, withTunnel } from './parseLevel';

/**
 * Stage 2, level 3 (card 028): Big Morag's Workshop, trickier: 4 tools, longer bridges, and Captain Grumbleguts takes five bops.
 * Legend and rules: parseLevel.ts. Notes: docs/levels/S2-stage-two.md. The stage 1 version is L03.
 * Each section shows only the rows above the ground that it uses; `ground()` adds the rest.
 */
const SECTIONS: string[][] = [
  // Meet Morag
  ground([
    '  S    W     * * * * * * * *  ',
  ]),
  // First tool two platforms up, two baddies below
  ground([
    '              * * L           ',
    '             ==========       ',
    '                              ',
    '     * * *                    ',
    '    =======                   ',
    '                              ',
    '          w          k    * * ',
  ]),
  // A long wobbly bridge between two towers, the tool in the middle
  ground([
    '              L               ',
    '                              ',
    '       * * *     * * *        ',
    '  ####~~~~~~~~~~~~~~~~~####   ',
    '  ####                 ####   ',
    '  ####                 ####   ',
    '* ####    w       k    #### * ',
  ]),
  // Big Bruno with two pots on, a secret tunnel underneath (opens after a first finish)
  withTunnel(ground([
    '            * * * *           ',
    '                              ',
    '       O                      ',
    '                              ',
    '* * * * *      b    * * * * * ',
  ]), 'm'),
  // Broken bridges over the water: hop along, or splash and pop back out
  withPool(ground([
    '              * *             ',
    '       * *   ~~~~~   * *      ',
    '      ~~~~~         ~~~~~     ',
    '* *                       * * ',
  ]), [5, 21]),
  // Steps up to the third tool, and a sword
  ground([
    '           L                  ',
    '         ######    s          ',
    '    * *  ######               ',
    '   ##### ######  #####        ',
    '   ##### ######  #####   z    ',
  ]),
  // Up two swaying bridges to the last tool
  ground([
    '                    * L *     ',
    '                   ~~~~~~~~   ',
    '                              ',
    '          * * * *             ',
    '         ~~~~~~~~~            ',
    '                              ',
    '   * * *                      ',
    '  ======                      ',
    '                              ',
    '            w         k       ',
  ]),
  // Crystal walls and a Grabber
  ground([
    '     * *                      ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    ' * *  C  * *  g  * *   C * *  ',
  ]),
  // Captain Grumbleguts guards his sack: five bops this time
  ground([
    '      * * *        * * *      ',
    '   O                          ',
    ' * *          G               ',
  ]),
  // Morag's workshop
  ground([
    '    * * *                     ',
    '  * *     * *     F           ',
  ]),
];

const map = joinSections(deepen(SECTIONS, TUNNEL_DEPTH), LEVEL.rows + TUNNEL_DEPTH);

export const S2L03 = { map, data: parseLevel(map, LEVEL.tile, BADDIES.patrolTiles) };
