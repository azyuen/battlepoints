# Dunewatch BP Encounter visual audit

12 December 2026 · Baseline aadd23d · [Visual standards](../../VISUAL_STANDARDS.md)

Left shows the baseline and right shows the revised Chromium captures. Rows show the Oasis approach, Temple exit lift, Observatory upper stop, Sanctum approach and Sandwarden vortex.

![Dunewatch BP before and after](bp-comparison.webp)

## Visible proportions

Measured the atlas crops at alpha 32 or above in the 640 × 360 combat viewport. Excluded the staff, beam, effects and shadows. The wizard matches Frostveil. Dunewatch uses 2.5 BP units per lesson unit of body art, independent of panorama height. A moving or subpixel-positioned sprite can vary by a pixel.

| Sprite | Baseline width × height | Final width × height | Height in wizards |
| --- | --- | --- | --- |
| Wizard | 70 × 105 | 58 × 95 | 1.00 |
| Terra growth 3 | — | 109 × 99 | 1.04 |
| Dune Scorpion | 60 × 49 | 117 × 93 | 0.98 |
| Gilded Scarab | 71 × 42 | 137 × 80 | 0.84 |
| Sandstone Golem | 93 × 69 | 165 × 121 | 1.27 |
| Sunspire Sentinel | 61 × 60 | 104 × 103 | 1.08 |
| Sandwarden | 176 × 160 | 242 × 220 | 2.32 |

The old generic beam endpoint passed above the small scorpion. Checked staff 22 in both directions against all five species, including a moving hover anchor. The new target heights above each anchor are 32.5, 35, 65, 52.5 and 117.5 respectively. Also checked a default staff cast, melee and summons at growth 1, 3 and 5. The scarab shadow stays on the supporting ledge. Attackers hold their facing during wind-up and follow-through.

## Room record

Compared the painted tops with collision lines in the world view and inspected actual landings in the gameplay camera. Used Stormreach as the reference for machinery, level stops and door clearance.

| Stage | Guards | Fixed ledges | Observed problems and verified changes |
| --- | ---: | ---: | --- |
| Oasis of Fortune | 4 | 6 | Invisible air ledges now carry stonework across the collision spans. Separated the gauge and ferry. Ferry docks beside the rock at height 90. Lift travels beside the shelf to 105.75. Trimmed the empty foreground wall. |
| Temple of Chance | 5 | 14 | Aligned the landing spans to the painted tiers, depressed the active plate and separated the wheel from the plate. The lift previously ran through the door. It now stops at height 200 with its right edge at 1129 and the portal centred at 1200. Separated the overlapping scorpion and Sentinel spawns. |
| Sunspire Observatory | 6 | 8 | Centred the lift in the shaft, checked the gallery pause at 334 and the top at 664. The ferry used to start inside the right balcony. It now travels across the gap and clears the passing lift. The exit sits beyond the armillary sphere. |
| Sanctum of the Sands | 6 + boss | 8 | Separated the lens and spring, seated the bridge beside the painted tier and restored headroom for the upper golem and health bar. The boss approach keeps the starting elevation and follows the wizard to the arena. The larger plume obscured the hazards on the first pass. Rechecked sunbolts, twin vortices and three low-health sunfall rings and falling shards with foreground rendering. Checked collapse, fade and victory. |

## Verification

- Used Playwright Chromium with a temporary parent supplying a developer loadout. Captured every room in the embedded game at 390 × 844 and 1180 × 820 before and after. Used developer skip for room selection.
- Used temporary in-browser frame stepping to inspect all 22 placements in idle, attack and defeat, plus arrival fades, jump and landing, spring compression and release, player defeat, boss approach and attack phases. Reviewed the mechanism before and after activation, and each carrier at five travel samples. Additional tests exercised full cycles.
- Dropped the wizard eight units above each fixed ledge midpoint and asserted grounded height. All 36 passed. Activated the two levers and pressure plate, cleared enemies by shortcut, sampled each portal opening, and held right from 54 units before the door. Checked fade, room change and arrival for all three exits. The last room ends in victory.
- Repeat with `node --test dragonbound/tests/*.test.mjs` (107 passed), `python tools/check-frostveil.py --out /tmp/frost` and `python tools/visual-audit.py dunewatch-bp 0 --action dragon --out /tmp/terra` with Chromium configured. Reference checks, deployment syntax checks and manifest parsing passed.

## Limits

Browser views do not cover physical iOS hardware. Scripted poses, frozen enemies, accelerated carrier sampling and forced damage allowed repeatable comparisons. This was not an uninterrupted difficulty test. The stair artwork is represented by discrete landing surfaces. Midpoint checks do not measure every edge. Pursuing guards can still cross machinery. Source review confirmed unchanged damage, health, attack timing, movement speeds, progression and rewards. Adjusted spawn and docking positions can change approach distances. No educational files or artwork changed.
