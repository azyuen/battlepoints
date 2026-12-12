# Voidlands BP Encounter visual audit

13 December 2026 · Baseline `1fbcf58` · [Visual standards](../../VISUAL_STANDARDS.md)

[Before and after](bp-comparison.webp) shows the baseline at left. Rows show the Market punch, Library portal, Crossing and Nexus entrances, Riftkeeper wind-up and collapse. See also the [portrait comparison](bp-phone.webp) and [collision overlays](bp-surfaces.webp). Green lines mark one-way surfaces, cyan marks the player anchor and magenta outlines visible sprite pixels.

## Scale and targeting

Compared the 640 × 360 combat view with Frostveil's silhouette benchmark and Stormreach's lift and platform staging. Replayed individual draws at alpha ≥32. The wizard excludes staff, book and effects. W is the revised 95-unit wizard height. One lesson unit of sprite art corresponds to 2.5 BP units, independent of camera size.

| Idle subject | Earlier visible width × height | Revised | Height / W |
|---|---:|---:|---:|
| Wizard | 70 × 105 | 58 × 95 | 1.00 |
| Terra growth 3, summoned | 113 × 102 | 108 × 98 | 1.03 |
| Dusk Fox | 53 × 48 | 108 × 97 | 1.02 |
| Astral Orb | 43 × 52 | 87 × 105 | 1.11 |
| Rune Golem | 77 × 72 | 130 × 121 | 1.27 |
| Twilight Griffin | 66 × 67 | 116 × 117 | 1.23 |
| Riftkeeper | 170 × 146 | 250 × 215 | 2.26 |

The previous generic aim and health bars did not follow these silhouettes. Tracking targets now sit 42, 54, 62, 58 and 109 units above each respective body anchor, including hover. Checked staff 22 and melee in both directions for every species. The Golem and Griffin attack cells needed a separate flip. Shadows now stay at the supporting surface. Kept existing damage, ranges, health, movement speeds and attack intervals.

## Stage record

| Room | Guards | Surfaces including floor and carriers | Findings and verification |
|---|---:|---:|---|
| Starlight Market | 4 | 5 | Excess foreground, undersized dial and low portal. Reframed the road, fitted the three decks to their landing spans and checked spring release, vertical ride and gate fade. |
| Astral Library | 6 | 13 | Dial overlapped a lamp and the lift passed the exit shelf. Moved the dial clear and aligned the gallery pause at height 502 and upper stop at 1008. Checked the upper-left threshold and transition. |
| Rift Crossing | 6 | 11 | Widened the visible deck edges, joined the lower span and separated overlapping guards along their original ledges. Checked both ferries, the right lift, upper gate and subsequent Nexus spawn. |
| Grand Nexus | 6 + boss | 10 | The right lower brass balcony lacked collision. Matched both lower ledges to row 107 and the upper pair to row 70. Checked three lifts, approach, claw waves, nova, timed rifts, collapse and burst. Hazard effects now render in front of the combatants. The boss ends in victory rather than a fourth gate. |

## Verification and limits

- Used Chromium 133 with temporary Playwright hooks, a disposable encounter parent and 60 Hz frame stepping. Captured the embedded controls and game at 390 × 844 and 1180 × 820. Compared all 22 placements in idle, attack and defeat with isolated poses. Checked actual spawns, jumps, landings, summons, portal fades and player defeat. Triggered boss patterns by shortening the wait before each attack.
- Compared collision lines against the painted maps. Dropped the wizard from 15 units above each surface midpoint and checked the grounded flag and rendered feet after 20 frames. Checked all eight carriers at three phases each. These samples do not exhaust every edge or overlapping platform path.
- Reproduce a starting overlay with `python tools/visual-audit.py voidlands-bp 0 --staff 22 --action staff --out /tmp/market`. Repeat indices 0–3, inspect clean and overlay images, then use developer stage skip for normal play. Run `node --test dragonbound/tests/*.test.mjs` and `python tools/check-frostveil.py --out /tmp/reference` with CHROMIUM set.
- The fixed viewport shows part of the upper Crossing Golem and Nexus flyers from ground level. They come fully into view on ascent. Preserved upper guard heights and jump physics. No physical iOS testing or uninterrupted difficulty playthrough. Artwork, lessons, progression, fees and rewards were outside the edits.
