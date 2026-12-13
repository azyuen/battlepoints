# Dragonbound visual standards

Approved proportions · Frostveil `cb49751` · 12 December 2026

Use the same mode, costume, dragon, camera and pose for comparisons. **One wizard height (W)** means the visible idle body from hair to boots, including the cape. Exclude the staff, book, glow and shadow. Divide each subject's visible height by W. Compare width too, especially for wings, weapons and bosses. Keep the reference realms intact.

## Cross-realm character benchmark

Use **Frostveil at `cb49751`** for proportions in all future realm audits. Stormreach remains a reference for composition, platform placement and machinery. Its previous BP character sizes are historical observations. The approved default idle wizard is **58 × 95 BP world units** or **22.7 × 38 lesson units** after excluding transparent padding.

| Frostveil BP reference | Visible width × height | Height in W |
|---|---:|---:|
| Wizard | 58 × 95 | 1.00 |
| Terra summon, growth 3 | 108 × 98 | 1.03 |
| Ice crawler (cog) | 90 × 99 | 1.04 |
| Wraith | 93 × 112 | 1.18 |
| Ice soldier (sentinel) | 133 × 121 | 1.27 |
| Bellkeeper | 186 × 223 | 2.35 |

Match enemies by role and visual weight. Allow for wings, posture and distinctive boss silhouettes. Frostveil's 0.84 multiplier applies to its original basic enemy artwork and shadows only. Measure each realm independently before adjusting it. Preserve Frostveil's approved jump, walking speed, attack timing, reach, camera and collision geometry. Keep the Bellkeeper's image smoothing enabled.

Use the lesson body's x and y factors (1.08 and 1.22) and the dragon's native drawing scale (1). One logical lesson unit corresponds to 2.5 BP world units for character art. Treat this as a fixed conversion, independent of background dimensions, canvas resolution and camera zoom. The two modes keep separate staging and shadows. Measure the wizard from the same boot anchor and carry the drawing transform through to the staff tip and dragon mouth. Preserve world-space targets.

## Stormreach BP calibration

Stormreach now uses the approved party scale. At default settings the idle wizard measures 58 × 95 and summoned Terra measures 108 × 98. Keep the lesson renderer and its hand-placed machinery as the composition reference.

| BP sprite | Measured idle width × height | Height in W |
|---|---:|---:|
| Drone | 113 × 100 | 1.05 |
| Wraith | 107 × 112 | 1.18 |
| Griffin | 143 × 121 | 1.27 |
| Tempest | 231 × 180 | 1.89 |

The griffin's ground anchor is row 351 of the 418-unit frame in idle and attack, 349 in defeat. Judge contact at the talons. Imported Frostveil enemies keep the Frostveil adjustment. Tempest retains its broad silhouette and smoothing. Its idle bounding box covers about the same area as the taller Bellkeeper's. Check the entire boss after walking closer.

## Repeat a capture

From the repository root, with Python 3.10+ in a development environment, run the following. Set `CHROMIUM` to an existing executable to skip the browser install.

```sh
python -m pip install playwright
python -m playwright install chromium
python tools/visual-audit.py snowfall-village 0 --out /tmp/dial
python tools/visual-audit.py windhaven-village 0 --progress .485 --out /tmp/contact
python tools/visual-audit.py glacier-caverns 6 --progress .65 --out /tmp/lever
python tools/visual-audit.py frost-bp 1 --out /tmp/glacier
python tools/visual-audit.py storm-bp 0 --staff 22 --action staff --out /tmp/tracking
python tools/visual-audit.py storm-bp 3 --boss --delay 3000 --walk 1100 --out /tmp/tempest
```

The Python runner serves local files through Playwright request interception in a disposable context. It injects [measurement code](tools/visual-audit.js) and patches renderer responses in memory only. No server, account, save file, live BP or game debug switch is required. Neither script is imported by the game. If a source marker changes, review the hook before updating it.

- Lesson keys come from [scenes](dragonbound-3-preview/panorama.mjs). Steps and BP rooms are zero-based. Progress 0 samples idle. Values above 0 through 1 draw a single success frame directly. This bypasses questions, story captions and real-time scheduling.
- BP uses the standalone [combat page](phaser-demo/walking.html). Other keys are `elderwood-bp`, `crystaldeep-bp`, `dunewatch-bp`, `emberfall-bp` and `voidlands-bp`. Later rooms use the room reset path. For reference bosses only, `--boss` skips other enemies and lets the intro play. Delay and rightward walk use wall-clock milliseconds. Movement, AI and lift phase can vary. Use `--action dragon` to inspect a summon.
- Choose a distinct output directory each time. Compare **clean.png** with **overlay.png**. Magenta outlines individual image draws, cyan marks wizard feet, yellow the base floor, green nominal collision spans, red the intended target or estimated physical contact, white a sampled beam origin. Green can cover yellow. A missing target means no aim was available. Check the actual art against the cross.
- **metrics.json** records logical coordinates from top left, positive y down. Boxes are [left, top, width, height]. Each HTML image draw is replayed alone with its crop and transform, counting alpha ≥32/255. This removes transparent padding and ignores scene fades, occlusion and vector effects. Cached canvas art, masks and composite assemblies need visual review. Edge-clipped boxes give lower bounds. Measure again with the whole sprite in view.

## Check the approved proportions

After installing the capture dependencies above, run `python tools/check-frostveil.py --out /tmp/frostveil-check`. This developer-only check compares the default lesson, summon, basic enemies and boss against the table. It allows 3 BP units or 0.7 lesson units per dimension for animation and raster variation. Inspect failed samples for different poses or camera clipping before changing any art.

## Historical Chromium captures at `b70a423`

These pre-approval measurements document the original comparison. Use the approved table above for new BP work.

Default sample uses costume, gender, staff and book index 0, Terra growth 3. Dimensions below are rounded logical units. These are examples for comparable roles, not universal limits. A new creature can have a different silhouette.

| Lesson sample | Visible width × height | Height / W |
|---|---:|---:|
| Idle wizard in both villages | 22.7 × 38 | 1.00 |
| Snowfall step 0 dial / output | 46 × 43.7 / 26.7 × 27.7 | 1.15 / 0.73 |
| Snowfall 2 cog / 4 sentinel | 33.3 × 36.7 / 50.7 × 46.3 | 0.97 / 1.22 |
| Snowfall 7 arch at 75% | 94.3 × 92.7 | 2.44 |
| Windhaven 0 lever / fan housing | 36.3 × 32.7 / 57.7 × 47.7 | 0.86 / 1.25 |
| Windhaven 5 griffin | 59 × 50.3 | 1.32 |
| Windhaven 7 closed door | 74.7 × 77 | 2.03 |

Snowfall step 0 Terra heights for growth 1–5 were **23, 31.7, 39, 51, 56** or **0.61, 0.83, 1.03, 1.34, 1.47 W**. At growth 5 the visible width was 73.7. Compare each species independently.

| BP sample | Visible width × height | Height / W, using 105 |
|---|---:|---:|
| Idle wizard | 70 × 105–106 | 1.00–1.01 |
| Glacier cog / wraith | 107 × 118 / 111 × 133 | 1.12 / 1.27 |
| Frozen Clocktower sentinel | 157 × 144 | 1.37 |
| Skywalk drone / Sky Tower griffin | 91 × 80 / 166 × 142 | 0.76 / 1.35 |
| Skywalk summoned Terra | 114 × 103 | 0.98 |
| Bellkeeper / Tempest after approaching | 186 × 223 / 231 × 180 | 2.12 / 1.71 |

**Frame observations**

- Both villages placed the wizard at (50,118). Boot pixels ended at y≈117.7. The griffin extended down to 120. The floor is a contact reference. Inspect toes, cloak and shadow separately.
- At 48.5% success, both village step 0 beams started near (105.1,93.1) at Terra's mouth. The dial hit (152,99) and the regulator hit (151,95). In a Skywalk staff 22 sample the tracking beam ran from (231.6,213.0) to (301.8,237.4). The latter endpoint moves with the enemy.
- Reviewed clean or marked frames across BP rooms 0–3 of both realms, including Glacier ice shelves, Observatory lift and Sky Tower step. The Glacier first shelf projected to y=222 and Observatory left ledge to y=92 at entry. Some enemies overlapped during arrival. Both bosses extended past the right edge in post-intro samples before walking closer. These are existing observations, not alignment goals.
- Stormreach BP in a test iframe with a simulated parent loadout showed a 390 × 219.4 CSS px canvas at 390 × 844 and a 782 × 439.9 canvas beside the log at 1280 × 800. Expanded 844 × 390 showed side bars and overlaid controls. The standalone unexpanded demo at that landscape size extended below the viewport. Check the embedded layout separately.

These samples do not verify continuous playback, every collision, all loadouts, real iOS devices or the full lesson UI. The rules below describe source behaviour unless marked as audit guidance.

## Lesson conventions from source

[Panorama](dragonbound-3-preview/panorama.mjs) draws a 256 × 140 scene at 3× backing resolution, 2× on the legacy iPad path. The wizard occupies about 27% of scene height. Use the actual crop's floor F. The crop aims for y=118, clamps to the image and pans horizontally by clamped step / 7 of available travel. Engine stages share camera 7. The floor inputs below use a 724-high reference plane.

| Room order | Frostveil | Stormreach |
|---|---:|---:|
| 1 | 570 | 431/512 × 724 |
| 2 | 600 | 628 |
| 3 | 535 | 1450/1536 × 724 |
| 4 | 535 | 445/512 × 724 |

- [Party rendering](dragonbound/effects.mjs) translates by (16,F−114) for ordinary shots and scales by 0.4. The wizard's local (85,285) becomes (50,F). Separate wizard scales are 1.08 and 1.22. The 100-square walk frame anchors at y=100×226/256. Never align by the transparent cell bottom.
- Dragon nominal squares are 60, 82, 112, 158, 190 before party scaling. Growth 1–3 draw in front, left edge at local x=124. Growth 4–5 draw behind, right edge at 236. Shadow radii are 0.36 × size and max(4, 0.045 × size). Draw scenery, enemy or mechanism, then the party layer with staff behind the wizard. Keep book effects inside the party fade.
- Enemies face the party at x=183. [Frost frames](dragonbound/tower-enemies.mjs) use per-pose body centres and ground anchors. Aim above F by 21, 25, 27 or 47 for cog, wraith, sentinel or bell, adding the same hover as the body. [Storm art](dragonbound/stormreach-art.mjs) uses widths 54 for flyers and 72 for the griffin. Flyers rise 12 ±2. Griffin base and shadow use F+4. Shared enemy shadow radii are 19 × 4.
- [Frost machinery](dragonbound/frost-mechanisms.mjs) places dial input at x=152, aim F−19. Portal centre is (183,F−48). Engine controls run left to right at 125, 150, 176, 207 and 235. Stage starts are x=34, 125 and 141. The plate walk finishes at 125, with a 12-unit arc over the climb and an 18→14 rise as the cap sinks. Lever walk ends nine units before the control. Its arm rotates −0.68→0.70 radians around a fixed pivot. Core aim is (207,F−23).
- Windhaven regulator targets the lever at (151,F−23). Fan and housing share x=204 with fan base F−3.8. Keep the axle centred through both rotor frames. The portal receiver takes the hit at x=151 and the doorway opens at 205. Other Storm mechanisms use x=124, 132 or 145 for specific inputs. Follow the active part through the sequence.
- Staff motes feed the dragon. Breath travels from the species and growth mouth offset to the input over spell phase 2.05→3, fading by 3.38. Standard phase is 6.2 × progress. Power starts at 3. Physical plates and levers bypass casting. Their walks run from 6% to 60% and 6% to 55% respectively, then power rises through 96% or 95%.
- Success durations are 2.9 s ordinarily, 2.6 s for physical controls, 3.8 s for engine core, 4.6 s for selected chains and 7.6 s for portals. Reduced motion uses 0.9 s. Normal portal phase uses elapsed ms / 490. Dragon fades at 39–48%, wizard walks at 43–96% to x=183 or 205 and party fades at 91–99%.

## BP conventions from source

[Combat renderer and physics](phaser-demo/walking.html) use 640 × 360. First entry starts at world x=154, subsequent resets at 65 facing right. Subtract camera x from world x. Vertical contact is floorY() − support height. Draw the wizard at floorY() − jump.

- The outer combat transform uses 1.35 with facing applied to x. Frostveil and Stormreach compensate inside this transform to achieve the approved wizard and dragon scales. Walk columns cycle 0,1,2,1 every 23 distance units within the gender group. Airborne uses column 2. Mirror each pose at its stance centre and boot baseline in the 256 px cell. The summon uses a local scale of 1/1.35 in both calibrated realms. Draw growth stages 1–3 in front of the wizard and 4–5 behind. Keep the guardian and its shadow at its own world position when the player moves.
- Enemy outer scales for cog, wraith, sentinel and boss are 3.2, 3.0, 3.1 and 2.7. Frost inner factors are .165, .17, .21 and .205. Storm widths before outer scale are 52, 51, 56 and 88. Recheck idle, attack and hit crops separately. Before the Frostveil adjustment, enemy shadow x radii are 65, 65, 80 and 120 at support +2. Platform player shadow uses 45 × 10 at support +3 and fades over 70 units above support.
- Glacier art uses 1774 × 887 scaled by .75 with base 581.25. Shelf (210…392,703) becomes x=157.5…294.0 and height=54. Tower coordinates use 1774/1728 × .75, forcing ground height zero. Check the painted walking edge along the entire span. Descending landings allow 9 units beyond each end and choose the highest crossed support.
- Storm Observatory base is 622. Lifts centre at x=424 and 1112, half-width 57, heights 62…338 in opposite phases. Sky Tower base is 1245, built surfaces scale by 1.5 from y=830 and lift x=565…630 travels 215…642. Docks base is 615. Lift, step and standard platform sprites start 9, 8 and 12 units above collision respectively. Ignore decorative trim when assessing contact. Lift travel uses a cosine at .42 rad/s. Verify both stops, shaft centre and rider movement.
- Camera x clamps world−220 between 0 and levelEnd−575. Boss approach follows world−150, waits .35 s and moves over .95 s towards boss x−380, bounded below by 65. Activation is at 1.65 s. Vertical follow clamps base−jump−245 to map bounds in tall rooms. Keep camera subtraction identical for art, collision and aim.
- [Staff anchor](dragonbound/effects.mjs) uses the centroid of pixels above alpha 100 in the first 65 rows from the painted top of a 200 × 280 sample. Apply the staff’s measured horizontal grip offset, y offset −32, .98 scale, rotation and facing. Staff tilt reaches 30° at .12 s and returns by .48 s. Tracking beams extend over .12–.24 s and fade by .46 s. Aim heights above support are 65, 75, 75 and 125 by enemy kind. Check projectile staves separately. Dragon breath extends over .48–.72 s and fades by 1.12 s.
- [Lesson CSS](dragonbound/style.css) uses contained scenery in the scene frame. Embedded landscape BP at ≥800 CSS px uses two columns. Expanded landscape contains the 16:9 image. For contain, multiply logical coordinates by min(box width / scene width, box height / scene height) and add centred margins. Inspect captions and controls after scaling.

## Audit checklist for each new realm

1. [ ] Record commit, realm, mode, room, step, loadout, viewport, motion setting and capture command. Save reference and candidate clean frames plus overlays in separate directories.
2. [ ] Compare W, visible width and height ratios, shadows and facing. Check smallest and largest dragons, foreground order, enemy silhouettes and boss before and after approach.
3. [ ] Inspect feet, shadow centre and contact line at spawn, idle, takeoff, apex and landing. Walk both directions. Test each ledge at left, middle and right, from above and below, including moving platforms and camera extremes.
4. [ ] Sample idle, wind-up, impact, transfer, fully active and final frames. Check staff or mouth origin, target, pivot, rotation, receiver, wire direction and output. Confirm no snap, lingering sprite or premature reset on the following step.
5. [ ] Play through transitions at normal speed and reduced motion. Test phone portrait, expanded phone landscape, tablet and desktop in the game. Check touch targets, story text, HUD, camera bounds, letterboxing and resize during play.
6. [ ] As review triggers, investigate unexpected changes above 10% in comparable height ratios or contact drift above 2 lesson units / 5 BP units. These are suggested tolerances, not engine constants. Record intentional exceptions and distinguish measured, visually observed, source-only and untested findings.
7. [ ] Reproduce each issue before editing. Change only the candidate realm where possible. Rerun matching captures and `node --test dragonbound/tests/*.test.mjs`. Confirm normal play has no overlays and review the diff for unintended reference changes.
