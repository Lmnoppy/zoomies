import { BADDIES, LEVEL } from '../config/tuning';
import { deepen, ground, joinSections, parseLevel, TUNNEL_DEPTH, withPool, withTunnel } from './parseLevel';

/**
 * Stage 3, level 3 (card 033): Big Morag's Workshop: long wobbly bridges, two Big Brunos, and the Captain with his banana skins.
 * Legend and rules: parseLevel.ts. Notes: docs/levels/S3-stage-three.md. The stage 2 version is S2L03.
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
    '     O                        ',
    '          w          k    * * ',
  ]),
  // A long wobbly bridge between two towers, the tool in the middle and three baddies underneath
  ground([
    '              L               ',
    '                              ',
    '       * * *     * * *        ',
    '  ####~~~~~~~~~~~~~~~~~####   ',
    '  ####                 ####   ',
    '  ####                 ####   ',
    '* ####   w     z   k   #### * ',
  ]),
  // Big Bruno in three pots, a secret tunnel underneath (opens after a first finish)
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
  // Steps up to the third tool past a wolf, and a sword
  ground([
    '           L                  ',
    '         ######    s          ',
    '    * *  ######               ',
    '   ##### ######   ####        ',
    '   ##### ######   ####    w   ',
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
    '            k         z       ',
  ]),
  // Big Bruno again, with a block to hide behind
  ground([
    '     * * *                    ',
    '     #####                    ',
    '     #####                    ',
    ' *   #####         b     * * *',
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
  // Captain Grumbleguts guards his sack: six bops, and mind the banana skins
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

export const S3L03 = { map, data: parseLevel(map, LEVEL.tile, BADDIES.patrolTiles) };
