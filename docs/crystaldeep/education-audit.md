# Crystaldeep educational visual audit

12 December 2026 · Baseline `6373218` · [Visual standards](../../VISUAL_STANDARDS.md)

## Evidence

Playwright and Chromium 133 rendered all four introductions, 28 rooms and the Colossus’s three seal interactions. The before and after app runs submitted 94 correct answers each and reached four reward chests. Most questions charge a rune toward a set. The mechanism plays when the set clears. The first two boss answers also play intermediate attacks.

**Original at left, revision at right.** Rows show Cable drum, Crystal cutter, Inlay press, Expansion joint, Pump regulator, Floodgate and the idle Colossus. The first three pairs are at 72% elapsed, the floodgate at 84%. The timing of the exit changed to allow entry.

![Seven pairs of Crystaldeep browser renders](education-comparison.webp)

The third seal now clears the guardian before the portal appears. The story paragraph sits below the scene, leaving space above the raised fists. The camera also separates the guardian from the large crystal in the background.

![Obsidian Abyss on a portrait phone viewport](colossus-mobile.webp)

## Measured visible sizes

The Frostveil wizard is the reference. Values are individual idle draws in the 256 × 140 lesson frame after transparent pixels are excluded. Measurements include wings and exclude separate shadows, glow, staff and book. Fractional differences reflect three-times canvas sampling.

| Sprite | Width × height | Wizard heights |
|---|---:|---:|
| Wizard | 22.67 × 38 | 1.00 |
| Terra, growth 3 | 43.33 × 39 | 1.03 |
| Geode Warden | 53.67 × 48 | 1.26 |
| Amethyst Prowler | 66.33 × 40.33 | 1.06 |
| Prism Sentinel | 37 × 37.67 | 0.99 |
| Shardwing | 50 × 34 | 0.89 |
| Obsidian Colossus | 86 × 89.33 | 2.35 |

The wizard and dragon retained their shared scale. The enemies face left. Flying targets follow the body while their shadows remain on the floor. The wizard charges the dragon through the staff. The existing effect emits the beam from the dragon’s mouth. On the cutter, Terra’s measured beam ran from (105.38, 93.11) to the dial at (145, 99). Against the hovering Shardwing the endpoint reached (183, 79.03) at 48% elapsed.

## Checks by encounter

| Room | Shimmerstone Mines | Amethyst Vault |
|---|---|---|
| 1 | Surveyor’s bench · dial turns before ore advances and comes to rest on the bench | Vault frame · slab retracts between fixed supports and stops drawing at the sill |
| 2 | Ore conveyor · gauge clears the rollers and three sections carry ore completely offscreen | Amethyst Prowler · paws and shadow on the near bank during the lunge |
| 3 | Cable drum · reel pays out to the hitch and wheels follow rails through the edge | Split gallery · opposing bridge sections emerge from the two banks and meet over the water |
| 4 | Ore balance · load settles before the cart leaves | Inlay press · controls sit on the completed bridge and the press feet on the far bank |
| 5 | Geode Warden · fist extends left while feet stay planted | Prism Sentinel · corrected party position, hover and aim over the far shelf |
| 6 | Crystal cutter · supported piston contacts the ore, cuts and retracts | Expansion joint · the raised half lowers with its support until the sections align |
| 7 | Mine exit lock · receiver powers the door and clears the crossing | Vault seal · ground follows the far ledge through portal entry |

| Room | Sunken Reservoir | Obsidian Abyss |
|---|---|---|
| 1 | Sight glass · rotating needle and liquid confined inside brass bands | Survey beacon · energy travels from the beacon to the ore |
| 2 | Shardwing cistern · wing clearance, moving impact, grounded shadow | Geode checkpoint · left-facing strike clears the party |
| 3 | Storage chamber · flow reaches the tank before the fill completes | Cooling jacket · manifold feeds the core and coolant vessel |
| 4 | Pump regulator · driven wheel and fill stop below the upper band | Obsidian press · engine drives a supported press, ore stays compressed |
| 5 | Prism spillway · hovering guardian and shadow fade together | Prowler crossing · lunge and defeat remain on the lava-side walkway |
| 6 | Return valve · reverse wheel, return outlet and net rise | Emergency bypass · backup pump engages and the tank drains |
| 7 | Floodgate · wall sinks at the sill, exposing the active portal | Obsidian Colossus · slam, throw, slam, recovery after seals one and two, collapse and exit on three |

## Repeat the audit

1. Run `node --test dragonbound/tests/*.test.mjs`. The Crystaldeep checks cover measurement answers, progression, rewards, exit gating and the Vault gap.
2. Use `python tools/visual-audit.py shimmerstone-mines 5 --progress .48 --out /tmp/cutter` with Playwright and CHROMIUM configured. Compare the overlay to the clean frame. Substitute the other dungeon keys and zero-based room indices. Use the app to verify the three boss cycles and final flag.
3. For the paired renders, use growth-three Terra with staff, costume, gender and book at index 0. Sample 0%, 20.4%, 32%, 49%, 61%, 72%, 84%, 94% and 100%. Include early contact on exits and ordinary contact near 49%. Check the final state before the scene fade.
4. Run fresh lessons at 390 × 844 and 1180 × 820. Check story clearance, activation, endpoint, fade and destination. Verify that the dragon fades before the wizard crosses and the wizard disappears inside the portal. Spot-check the smallest and largest dragons.

## Scope and limits

The app checks used temporary local shortcuts for fresh runs and correct drafts. A separate pass let the production playback clock advance every room without seeking or skipping. Portrait and landscape were Chromium viewports. No physical iOS hardware was tested. The checks cover a successful route, representative equipment and one seeded question sequence. They do not cover every loadout, retry or adaptive review.

The following values are implementation settings. Regular playback lasts 4 seconds, exits 7.2 seconds and reduced motion 0.9 seconds. The wizard starts at x 50 and crosses to x 205. The Vault uses a three-unit adjustment on the far bank. Educational movement is scripted, with no player-controlled collision solver. BP geometry, artwork files, assessment logic and rewards were left unchanged.
