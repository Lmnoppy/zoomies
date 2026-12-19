# L02 Crystal Caves

**Theme:** soft lavender caves under the meadow, full of glowing crystals. Wisp lives here.
**Friend's quest:** find Wisp's 5 lanterns, then go home through Wisp's door (feature card 004).
**Brief items:** B8, B9, B10, G1, G4, G6.

## Beat chart (about 2 minutes)
| # | Beat | What happens |
|---|---|---|
| 1 | Meet Wisp | Wisp shows the picture bubble: 5 lanterns and a house |
| 2 | Teach | First lantern up two easy one-way platforms |
| 3 | Practise | Crystal wall (smash or spin), lantern right after |
| 4 | Bounce | Bounce pad up to a high shelf with a lantern |
| 5 | Zoom | Speedway with 30 diamonds |
| 6 | Climb | Cave steps, lantern on the top |
| 7 | Twist | Two crystal walls, last lantern between them |
| 8 | Home | Wisp's door opens (5 lanterns) → party |

## Lower route
The speedway has a secret tunnel underneath (feature card 015; it opens after the level has been finished once): drop down either hole for a row of extra
diamonds; a bounce pad at each end springs you back up. The map is 5 rows deeper than the screen; the
camera glides down to show the tunnel. The layout below shows the level before the tunnel was added: the
code in `src/levels/` is the source.

## Rules checked by tests
Ground under every column (no pits); exactly 5 lanterns; every lantern and diamond reachable by both
heroes with a plain jump or a bounce pad; walls and pads stand on ground.

## Legend
As L01, plus `L` lantern and `W` where Wisp waits. `F` is Wisp's door (locked until all 5 lanterns).

## Layout (8 sections × 30 tiles = 9600 px)
### 1. Meet Wisp
```
                              
                              
                              
                              
                              
                              
                              
                              
                              
  S   W    * * * * * * * * *  
##############################
##############################
```

### 2. First lantern up on easy platforms
```
                              
                              
                              
                              
                  L           
               ========       
                              
        * * *                 
       =======                
  * *              * * * * *  
##############################
##############################
```

### 3. Crystal wall, lantern just after
```
                              
                              
                              
                              
                              
         *   *                
        *     *               
       *       *              
                              
  * *      C       L    * * * 
##############################
##############################
```

### 4. Bounce pad to a high lantern shelf
```
                              
           * L *              
         =========            
                              
                              
                              
                              
                              
                              
  * * *  ^          * * * * * 
##############################
##############################
```

### 5. Speedway through the glowing crystals
```
                              
                              
                              
                              
                              
                              
                              
                              
                              
******************************
##############################
##############################
```

### 6. Cave steps, lantern on top
```
                              
                              
                              
                              
                  L           
              ##########      
         * *  ##########      
        ##### ##########  * * 
   * *  ##### ##########      
  ##### ##### ##########      
##############################
##############################
```

### 7. Two walls, last lantern between them
```
                              
                              
                              
                              
                              
                              
                              
                              
                              
 * * *   C    * L *    C  * * 
##############################
##############################
```

### 8. Wisp's home door
```
                              
                              
                              
                              
                              
                              
                              
                              
     * * *                    
  * *     * *     F           
##############################
##############################
```
