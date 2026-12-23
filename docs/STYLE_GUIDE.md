# Style guide (from the storyboard)

The storyboard is the visual source of truth: the Design canvas "Logan & Islay Zoom storyboard"
(https://claude.ai/artifact/QnvBEJVyRiHHyq2HmP8Wyv) and `docs/STORYBOARD.md`. The colours and sizes below
are copied from its **Sky** and **Meadow** frames (1280 × 720, the same size as the game). In code they live
in `src/config/palette.ts`; never retype a hex value in a scene, import it from there.

## The sky
A twilight space sky, deep indigo at the top fading to a purple-pink horizon, with soft white stars,
a ringed purple planet top-left and a small cyan moon. The play area in front stays bright and green.

| Scene | Top | Middle (55%) | Horizon (80%) | Far hills | Middle hills | Near ground | Ground edge |
|---|---|---|---|---|---|---|---|
| Meadow | `#0a0830` | `#2b1a66` | `#8a4a9a` | `#4b3a8c` | `#2a9d8f` | `#4cbf62` | `#8fe388` |
| Castle | `#0a0830` | `#33205e` | `#c0607a` | `#5a5f8a` | `#3e7d6a` | `#4caf6a` | `#86d98a` |
| Caves | `#05041a` | `#151a44` | `#2f4a8a` | `#2b2f5e` | `#23466e` | `#3b4f8a` | `#7ea0f0` |
| Volcano | `#1a0820` | `#4a1830` | `#c0503a` | `#5a2a3a` | `#8a3b2a` | `#6b4a3a` | `#c0804a` |

Worlds the storyboard doesn't draw borrow the nearest scene: **Dougie's Hill** uses Meadow (plus the loch),
**Morag's Workshop** uses Castle (plus snowy mountains in the far-hill colour).

## The black hole (An Cuairteag Mhòr)
Centred at **(880, 220)** on screen. Hole radius **112 px**, pure black `#000`. Thin photon ring at 114 px,
`#fff6d8`, 3 px. Soft lensed ring at 132 px, 30 px wide, `#fff1c1 → #ff9d3d → #ffd27a`. Flat disk
**380 × 44 px** half-size, `#ff7a2e` (clear tips) → `#ff9d3d` → `#fff3c8` (middle) → `#ffb35c`; its lower half
crosses in front of the hole. Warm glow radius 300 px, `#ffb35c` at 35% fading out. No tilt.
It barely scrolls (parallax 0.03) and only shimmers slowly (G7).

## Ground, platforms and details
- Floor: the scene's near-ground colour, with its edge colour as the top strip.
- Raised blocks and floating platforms: rounded, purple body `#6b4aa0` (Meadow; other worlds use their
  darker hill colour) with the bright edge colour on top.
- Flowers: purple `#a05cd6` with dark green stems `#2c7a3a`. Cave crystals: `#7ef0ff`, `#c58cff`, `#ff8ac0`.
- Cave ceiling: `#141436`.

## HUD and type
- Dark see-through pills `rgba(10, 8, 40, 0.72)` with a light 35% white border; gold highlight `#ffd34d`.
- Fredoka-style rounded type (A3), white with a dark outline.

## How this fits the Toddler Rules
G3 says "no darkness": the storyboard's sky is a night sky, but everything you play on, every character and
every pickup stays bright, and nothing is ever hidden in the dark. Keep it that way.

## Snow (level 8, card 027)
The storyboard has no snow scene, so level 8 borrows the caves sky (top, middle, horizon) with pale snow in front: far hills
`#5a5f8a`, middle hills `#9fb0dd`, near snow `#dfe6ff`, edge white; peaks `#3e4a86` and `#5a5f8a` with `#f3edff` caps. The black
hole keeps its size and place. Code: `SKY_FOR.snow` (Backdrop.ts), `THEMES.snow` (tuning.ts).
