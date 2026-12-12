# Crystaldeep BP Encounter visual audit

12 December 2026 · Baseline eb84e16 · [Visual standards](../../VISUAL_STANDARDS.md)

The left column shows the baseline and the right column shows the final Chromium captures. Rows show the mine entrance, cart at its upper stop, vault entrance, reservoir exit and Colossus wind-up.

![Before and after in the four Crystaldeep rooms](bp-comparison.webp)

## Scale and aiming

Measured opaque artwork in the 640 × 360 combat view, excluding staff, effects, shadows and atlas margins. Rounding can vary by one pixel. The fixed character conversion follows Frostveil and the Crystaldeep lesson silhouettes. Stormreach provided the reference for staging lifts inside painted shafts.

| Sprite | Before, width × height | After | Height in wizards |
| --- | --- | --- | --- |
| Idle wizard | 70 × 105 | 58 × 95 | 1.00 |
| Terra, growth 3 | — | 108 × 98 | 1.03 |
| Warden | 95 × 86 | 135 × 121 | 1.27 |
| Shardwing | 79 × 54 | 125 × 84 | 0.88 |
| Prowler | 96 × 58 | 166 × 100 | 1.05 |
| Sentinel | 48 × 50 | 92 × 94 | 0.99 |
| Colossus | 176 × 182 | 216 × 223 | 2.35 |

Checked staff 22 in both directions against all five species. The beam follows the scaled staff and aims 58, 45, 48, 58 and 112 units above the respective enemy anchors in table order. The first right-facing Warden cast activated the nearby lever as designed. Repeated with power on to verify the hit. Checked melee, the default staff and summons at growth 1, 3 and 5. Flying shadows stay on the supporting ledge, health bars use body height and attackers hold their facing during the action.

## Room checks

| Room | Regular guards | Fixed ledges | Findings and verified changes |
| --- | ---: | ---: | --- |
| Shimmerstone Mines | 4 | 7 | The cart hung below the floor. Its wheels now meet the ground and the rider stands on the load. A second pass shortened travel so the cart edge ends at x 507 beside the rock at 506, both at height 92. Separated engine, lever and cart. The shaft lift meets the exit level at 128. |
| Amethyst Vault | 5 | 9 | Separated the Sentinel from the plate. Clipped the bridge underlay around the moving section to maintain the continuous floor without doubling the deck. Checked gate retraction, lift at 194 and the lower portal shelf. |
| Sunken Reservoir | 6 | 15 | Spaced pump, lever and spring. Moved the winch above the rider and separated the exit from the cable. Checked gallery stop at 445.5, upper balcony at 791.1, return to zero and camera tracking. |
| Obsidian Abyss | 5 + boss | 7 | Moved the forge away from the deck, matched the deck to height 142 and checked the moving bridge. The boss approach retains elevation and tracks the wizard. Checked throw, quake, falling shards, raised fists, defeat, fade and victory. Removed the redundant in-world boss bar. |

All three portal guards start off-centre. Checked opening frames, the step into each portal during fade and arrival in the next room. The final arena ends in victory. No exit door is required there.

## Verification and limits

- Used Playwright Chromium before and after. An embedded test parent supplied a free developer loadout. Checked all four rooms with normal rendering at 390 × 844 and 1180 × 820 using developer skip.
- In separate browser runs, stepped the renderer at 60 Hz and selected encounters in memory. Reviewed idle, attack and defeat frames for all 21 enemies, ordinary jumps and landings, spring compression and launch, player defeat, and five travel samples per carrier. Compared collision lines with the panoramas. Dropped the wizard eight units above the centre of each fixed ledge and checked grounded height after 14 ticks.
- Activated both levers and the plate, cleared enemies by shortcut and held right from 58 units before each exit. Confirmed room changes. Used scripted poses, frozen enemies and forced damage for repeatable comparisons. This does not establish the difficulty of an uninterrupted run. Enemies can still cross in front of machinery during pursuit. Physical iOS devices and every equipment combination remain untested.
- Recheck with `node --test dragonbound/tests/*.test.mjs` (102 passed), `python tools/check-frostveil.py --out /tmp/frost` and `python tools/visual-audit.py crystaldeep-bp 0 --action dragon --out /tmp/crystal` with Chromium configured. Deployment syntax and manifest checks passed. Browser stepping hooks were temporary.
- Source review confirmed unchanged health, damage, cooldowns, movement speeds, rewards, progression and lesson files. Repositioning guards, springs and carrier endpoints changes spacing and may affect when the player meets a guard.
