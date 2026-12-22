# Zog's Asteroids (level 6, space)

- **Theme:** space, right up close to the big black hole (drawn much bigger), with a faraway belt of tiny rocks
  drifting past behind (parallax) and extra stars. No ground.
- **Ride:** the hero flies a fairground rocket with their head in a glass dome. No gravity, nothing to fall off (G1).
- **Quest:** Zog's 3 star sparks. Map and legend: `src/levels/L06-space.ts` (a small rock, A big rock). Feature card 024.
- **Beats:** meet Zog on his wee rock → first rocks to weave through → a spark up high between two rocks → big rocks
  above and below with a diamond magnet in the lane → a spark down low → the asteroid belt with a shield in a gap →
  a spark inside a ring of rocks (open towards you) → Zog's saucer.
- **Checks:** `src/levels/parseLevel.test.ts` has space checks: no drifting rock ever covers a diamond, spark or
  power-up; the start, Zog and the saucer have room; everything is inside the screen height. The ground-level checks
  (no pits, jump reach, tunnels) don't apply to a flying level.
- **No tunnel:** a flying level has nothing to tunnel under, so there's no secret lower route here.
