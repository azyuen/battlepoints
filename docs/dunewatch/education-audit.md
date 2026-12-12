# Dunewatch educational visual audit

12 December 2026 · Baseline c1ad6a6 · [Visual standards](../../VISUAL_STANDARDS.md)

Left is the baseline and right is the revised Chromium render. Rows show the scorpion strike, ferry landing, hourglass lift, observatory exit, vortex and final departure.

![Dunewatch animation comparisons](education-comparison.webp)

## Visible artwork

Measured at alpha 32 or above in the 256 × 140 lesson view, excluding the staff, floor shadow and transparent gutters. One wizard (W) is 38 units high. The party already matched Frostveil. Used the Stormreach convention of staging equipment around the party and aiming at each device's active part. Kept one scale per enemy across all poses.

| Idle sprite | Old height | Revised width × height | Height / W |
| --- | ---: | ---: | ---: |
| Wizard | 38 | 22.7 × 38 | 1.00 |
| Terra, growth 3 | 39 | 43.3 × 39 | 1.03 |
| Scorpion | 29.3 | 46.7 × 37 | 0.97 |
| Scarab | 24.3 | 55 × 32.3 | 0.85 |
| Golem | 43 | 65.7 × 48.3 | 1.27 |
| Sentinel | 38 | 41.3 × 41 | 1.08 |
| Sandwarden | 74.3 | 97.3 × 87.7 | 2.31 |

The extra horizontal flip turned the strikes away from the wizard. Removed it in lesson scenes, set contact shadows by footprint and kept the scarab's shadow on the floor while tracking its body. The caption on the first seal covered the guardian's crown in portrait. It now precedes the question below or beside the scene.

![First seal on mobile before and after](sandwarden-mobile.webp)

## Encounter record

Each cell describes the visual interaction checked at rest, on success and at its endpoint. Confirmed the subsequent room or chest using the app. Equipment had shared a single target 17 units above the floor, and secondary devices often changed without a visible handoff.

| Room | Oasis of Fortune | Temple of Chance |
| --- | --- | --- |
| 1 | Signal lands on dish and fires wind outlet. Fixed housing drift when the gust extends. | Wheel charges the door. It opens without moving the wizard out of the first room. |
| 2 | Scorpion strikes left, then drops and fades. | Sentinel's core takes the hit and rubble fades on the paving. |
| 3 | Wheel powers a supported lift with 19 units of rise. | Second dial follows the first and both bases stay grounded. |
| 4 | Beam hits the balance pivot before the plate lights. | Die leaves the plate, touches the gauge and returns to the plate. |
| 5 | Scarab hovers and the impact follows its changing altitude. | Golem faces the party and extends its fist. |
| 6 | Gauge fills and the allotment carrier moves right. | Sand drains as the supported lift rises 27 units. |
| 7 | Lever clears before boarding. The wizard lands at x 174 and rides to x 222 with boots 16 units above ground. | Balance activates the arch and clears the walk to x 205. |

| Room | Sunspire Observatory | Sanctum of the Sands |
| --- | --- | --- |
| 1 | Recorder display feeds the gauge. | Gauge activates the sample carrier. |
| 2 | Hover and wing clearance checked against the painted circle. | Sentinel grounded, beam centred on core. |
| 3 | Signal reaches the wind housing before the gust. | Scales activate the plate. |
| 4 | Lens charges the recorder display. | Wheel opens an intermediate gate. No exit walk. |
| 5 | Golem strike and fall clear of the arch. | Scorpion claws face left and remain clear of the party. |
| 6 | Recorder feeds the gauge on the right-hand crop. | Forecast passes from dish to dial to register without opening the final exit. |
| 7 | Forecast array clears before the portal crossing. | Bolt, vortex and descending shot. Guardian recovers twice and collapses only on the last seal. Portal appears after defeat. |

## Reproduction and limits

- Chromium 133 via Playwright. Captured all four introductions and 28 room setups, including the three Sandwarden cycles. Compared before and after at 0%, 20.4%, 32%, 49%, 61%, 72%, 84%, 94% and 100%. Re-rendered the wind outlet and die after a second contact pass.
- In the actual app, used temporary fresh-run and correct-answer shortcuts with seed 12345. Checked portrait 390 × 844 and landscape 1180 × 820, including the story, diagrams, scene fade and destination. A separate run let the normal playback clock advance without animation skips. No browser hooks ship in the game.
- The staff charges the dragon. Breath originates at its mouth. All 30 sampled full-length beam endpoints agreed with the scene target within 0.01 units. Checked growth 1, 3 and 5 with Terra and the default staff. The glow obscures the contact point at maximum intensity, so compare the adjacent frames too.
- Run `CHROMIUM=/path/to/chrome python tools/visual-audit.py oasis-of-fortune 6 --progress 1 --out /tmp/ferry`. The player marker should be at (222, 102) over the deck. For contact use 0.49 on ordinary rooms and 0.207 on departures. Use the app for the final seal. Run `node --test dragonbound/tests/*.test.mjs` and `python tools/check-frostveil.py --out /tmp/frost` with Chromium configured. All 104 tests, reference checks and deployment syntax and manifest checks passed.
- From source, normal rooms use four seconds and departures use 7.2 seconds. Educational traversal is scripted. Painted upper ledges are scenery and there is no free-movement collision solver in this mode. BP routes, question generation, assessment, progression, rewards and artwork files are unchanged.
- These are Chromium viewports. Physical iOS hardware, every equipment combination, incorrect-answer retries and every adaptive variant were outside the visual sample.
