# ECHOES OF THE UNKNOWN

A cinematic 2D exploration platformer built with **Phaser 3**, **Vite** and JavaScript. Explore mysterious environments, solve environmental puzzles and discover secrets in worlds generated from a seed.

## Current build

The project foundation is in place, with a playable first environment: **Level 01 — The Forgotten Forest**.

- Side-scrolling movement and jumping
- Camera follow and platform collisions
- Deterministic seed-based environment variation
- Three Echo Shards and an ancient gate objective
- Ten-level journey plan
- Browser-first build for GitHub Pages

## Controls

| Action | Keys |
|---|---|
| Move | A / D or Left / Right |
| Jump | W, Up or Space |
| Restart level | R |

## World seeds

Enter a seed on the title screen. The same seed recreates the same generated forest layout. A different seed changes the arrangement of the environment's generated features.

## The ten worlds

1. The Forgotten Forest — Find three Echo Shards and awaken the ancient gate.
2. Beneath the Earth — Restore the underground lift.
3. The Silent City — Recover the city's memory and unlock its tower.
4. Frozen Horizons — Restart the frozen beacon.
5. The Lost Expanse — Locate the missing signal source.
6. The Living Marsh — Reveal the hidden passage.
7. Above the Clouds — Reactivate the sky bridge.
8. The Machine Below — Restore the ancient machine.
9. Beyond the Storm — Recover the storm fragment.
10. The Last Echo — Discover the truth behind the First Echo.

## Run locally

```bash
npm install
npm run dev
```

Create a production build with:

```bash
npm run build
```

## Deploy

The included GitHub Actions workflow builds the project and deploys it to GitHub Pages whenever code is pushed to `main`. In the repository, open **Settings → Pages** and select **GitHub Actions** as the build and deployment source.

## Inspiration and originality

The project aims for an atmospheric, cinematic exploration experience. Its characters, world, story, environments, puzzles, code and visual assets are original and are not copied from other games.