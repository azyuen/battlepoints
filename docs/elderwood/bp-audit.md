# Elderwood BP visual audit

12 December 2026 · Baseline `41f3ecf` · [Reference standards](../../VISUAL_STANDARDS.md)

## Rendered comparisons

Original on the left, revised on the right. Rows show the tracking staff against a stump, the Thorn Boar, the upper canopy exit, the Labyrinth lift at its top stop and the end of Thornak’s approach. The circular shield in the lift samples is the freeze effect used to isolate equipment motion.

![Five pairs of Elderwood combat frames](bp-comparison.webp)

### Visible proportions

Chromium canvas samples in 640 × 360 world units. These are the visible idle bounds of individual draws after excluding transparent pixels. Minor differences between poses and raster positions are expected. The approved Frostveil wizard supplies the 95-unit reference, with Stormreach as the reference for support and machinery contact.

| Subject | Width × height | Height in wizards |
|---|---:|---:|
| Wizard | 58 × 95 | 1.00 |
| Terra, growth 3 | 107 × 96 | 1.01 |
| Stump Golem | 100 × 98 | 1.03 |
| Thorn Boar | 130 × 100 | 1.05 |
| Forest Owl | 142 × 82 | 0.86 |
| Fairy Moth | 114 × 79 | 0.83 |
| Elder Golem | 160 × 121 | 1.27 |
| Thornak | 183 × 224 | 2.36 |

The prior wizard was 70 × 105 and the stump only 54 × 54. Elderwood now uses the approved party transform. Flying creatures retain wide silhouettes, with their shadows on their supporting ledges. Health bars clear the resized art. Attack facing follows the committed direction through a dash. The large boss HUD replaces the duplicate small bar.

## Stage-by-stage checks

| Stage | Findings and changes | Browser checks |
|---|---|---|
| Forgotten Temple | Repositioned high collision lines onto painted stone. Counterweight pedestal remains upright while its plank tilts. Wall descent is elapsed-time based. | Compared both sides of the initial encounters, spring compression and release, lift and moving span positions, plate, open portal, fade and Worldroot arrival. |
| Worldroot Sanctuary | Adjusted five balcony tops and reseated springs. Separated the entry plate art from the adjacent pad. Added a rail under the suspended spring. Matched the portal to its balcony at height 802.5. | Checked the windmill, spring launches and both shuttle paths. From separate boarding setups the rider reached (397,414) and (536,823) without slipping. With guards cleared, rightward input from the upper stop carried the wizard through the portal into the Labyrinth. |
| Emerald Labyrinth | Separated the lift, plate and golem. Shifted the moving span clear of the painted step. Previously the retracted bridge had an invisible landing point and stretched as it opened. Its collision now grows with the revealed rail. | Activated the lever with Cast. Rode the lift at x 420 to height 180. Walked right and landed at height 159 inside the plate trigger. Verified the second wall and bridge, portal and next stage. |
| Throne of the Elder Guardian | Re-seated the side shelves and central throne. Replaced the height snap with an approach arc and retained the normal horizontal follow offset. Removed the unused closed door behind the guardian. | Inspected approach from the right, boss arrival, slam, log, whip, collapse and victory. The existing victory flow awards the chest directly. |

## Effects and verification method

- Compared before and after in Playwright with Chromium 133, using the production combat renderer and temporary browser-only hooks. Inspected all 20 spawn slots including the dormant boss. Compared full painting overlays with equipment idle and powered, then sampled rider, attack, transition and endpoint frames. The hooks are absent from the shipped game.
- Tested staff 22 from both directions, melee, ordinary and heavy bolts, and dragon growth 1, 3 and 5. Tracking uses the rotated staff tip and species-specific target heights. An unobstructed rightward cast on the stump ran from (226,182) to (319,213). Fixed bolts now blend from the orb onto their original path during the first 75 units of travel. Damage, projectile physics, attack ranges and timings were left intact.
- Ran the embedded combat page with a temporary parent supplying a developer loadout, using the stage skip control in 390 × 844 portrait and 1180 × 820 landscape. Separately sampled standalone combat. For repeatable single frames use `python tools/visual-audit.py elderwood-bp 0 --staff 22 --action staff --out /tmp/elder-staff` and inspect the overlay and metrics. Change the room index from 0 through 3. Use the active Chromium executable via the CHROMIUM environment variable.
- Regression checks include the Node suite, the Pages syntax and manifest checks, and the existing Frostveil silhouette comparison. The new tests cover timed wall motion, the retracting rail and canopy support coordinates.

## Limits

Developer positioning, frozen opponents, clearing guards and a forced finishing hit isolated the scenes. These checks do not establish the difficulty of an uninterrupted unaided run. Chromium viewport tests do not cover physical iOS hardware. Passing enemies can temporarily obscure switches. Worldroot still powers its plate on arrival because the starting position is within its existing trigger. Balance collision is sampled at the wizard's horizontal position, so a full-width horizontal debug line represents the local contact height on a tilted plank.
