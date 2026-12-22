# L01 Black Hole Meadow

**Theme:** a bright grassy meadow on Tìr nan Reul, the big swirl of An Cuairteag Mhòr in the sky.
**Friend's quest:** none yet (Wisp's lantern quest arrives in M5). This level teaches running, jumping,
dashing and the hero specials, and is full of diamonds. After the story, the key lessons (card 026) show
one key at a time at the top of the screen while the hero plays.
**Brief items:** B6 (speedways), B10 (diamonds), B12/B13 (backdrop), G1 (no pits), G4 (trails), G6 (party).

## Beat chart (about 2 minutes for a toddler who explores and swaps heroes)
| # | Beat | What happens | Nice thing every ~10 s |
|---|---|---|---|
| 1 | Start | Flat run, diamond trail to the right | Ding-ding-ding rising scale |
| 2 | Teach jump | Little blocks with diamond arcs over them | Diamonds in the air |
| 3 | Practise | One-way platforms going up (jump up through them), first bounce pad | Bounce pad boing |
| 4 | Speedway | Long flat with a solid line of diamonds: dash! | 30 diamonds in a row |
| 5 | Twist | First crystal wall, diamond arc shows Islay's spin path | Smash or spin |
| 6 | Bounce | Bounce pad up to a high diamond shelf | Big boing, shelf of diamonds |
| 7 | Hills | Raised ground steps, diamonds over the tops | Hop hop hop |
| 8 | Twist again | Two crystal walls | Smash, smash |
| 9 | Last speedway | Dash to the end, a platform bonus row | Diamonds |
| 10 | Party | Finish flag: confetti, jingle, diamond tally, 3 stars always | The party |

## Measured reach (platformer skill, `jump_tuner.py`, 40 px tiles, 120 Hz)
Full jump about 4 tiles (165 px), airtime 0.9 s, gap reach about 7 tiles at run speed. Every jump on
the main path is 3 tiles (120 px) or less. There are **no gaps at all**: the ground runs the full
width (G1). Crystal walls are 5.5 tiles tall (needs Thunder Dash or Star Spin). The high shelf in
section 6 is reached by the bounce pad only (optional bonus).

## Legend
| Char | Meaning |
|---|---|
| `#` | Ground / solid block (merged into large shapes so the hero never snags on tile seams) |
| `=` | One-way platform: jump up through it from below, land on top |
| `*` | Diamond |
| `C` | Crystal wall standing on the tile below it |
| `^` | Bounce pad |
| `S` | Start |
| `F` | Finish flag (party) |

## Layout
Each section is 30 tiles (1200 px) wide; the map is 300 × 18 tiles (12000 × 720 px). Only the bottom
12 rows are drawn; the top 6 are sky. The source of truth is `src/levels/L01-meadow.ts`.

### 1. Start: run
```
                              
                              
                              
                              
                              
                              
                              
                              
                              
  S    * * * * * * * * * * * *
##############################
##############################
```

### 2. Teach: jump
```
                              
                              
                              
                              
                              
     ***          ***         
    *   *        *   *        
   *     *      *     *    ** 
                         ##   
 *  ###   *  * ####   * ####  
##############################
##############################
```

### 3. Practise: up we go
```
                              
                              
                     * * *    
                    ======    
                              
             * * *            
            ======            
                              
     * * *                    
    ======     ^      * * * * 
##############################
##############################
```

### 4. Speedway
```
                              
                              
                              
                              
                              
                              
                              
                              
                              
******************************
##############################
##############################
```

### 5. Twist: crystal wall
```
                              
                              
                              
                              
           * * *              
          *     *             
         *       *            
                              
                              
   * *      C      * * * * *  
##############################
##############################
```

### 6. Bounce!
```
                              
   * * * * * *                
  ============                
                              
                              
                              
                              
                              
                              
 ^     * * * * * *   ^   * *  
##############################
##############################
```

### 7. Hills
```
                              
                              
                              
                              
                              
           * * *              
          #######   * * *     
    * *   #######  #######    
   ###### #######  #######  * 
   ###### #######  #######    
##############################
##############################
```

### 8. Two crystal walls
```
                              
                              
                              
                              
                              
                              
                              
                              
                              
 * * *   C   * * *   C  * * * 
##############################
##############################
```

### 9. Last speedway
```
                              
                              
                              
                              
                              
                              
         * * * * * *          
        ============          
                              
*  *  *  *  *  *  *  *  *  *  
##############################
##############################
```

### 10. Party
```
                              
                              
                              
                              
                              
                              
                              
                              
     * * *                    
  * *     * *    F            
##############################
##############################
```

**Lower route:** the speedway has a secret tunnel underneath (feature card 015), open after the level has been
finished once. The code in `src/levels/` is the source for the layout.
