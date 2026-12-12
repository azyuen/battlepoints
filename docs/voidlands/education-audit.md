# Voidlands educational visual audit

13 December 2026 · Baseline `838ad95` · [Reference standards](../../VISUAL_STANDARDS.md)

[Scene comparisons](education-comparison.webp) show before on the left and after on the right. Rows cover relay contact, balanced platforms, Library coil, Griffin attack, Crossing exit and Riftkeeper. [Phone comparison](education-phone.webp) shows the discovery text moved below the boss. Question seeds vary. The exit samples use the same fraction of different length sequences.

## Observations and corrections

| Room | Starlight Market | Astral Library | Rift Crossing | Grand Nexus |
|---|---|---|---|---|
| 1 | Light travels between dial centres | Lift cargo remains seated | Counterweights reach equal height | Lift clears the caption |
| 2 | Larger fox anchored at paws | Orb tracks hover through contact | Fox faces party on bridge | Golem punches left |
| 3 | Beam hits lower weight | Both pans clear the central shell | Second dial charges on arrival | Opposing pans converge |
| 4 | Lift rises with its load | Relay clears painted lamp | Ferry carries star past right edge | Orb shot continues painted trail |
| 5 | Golem attack faces wizard | Griffin attack faces wizard | Griffin lands and fades on deck | Ferry and cargo leave together |
| 6 | Coil transfers star to opening shell | Coil separated from lamp | Planks rise in order above continuous span | Planks start above floor |
| 7 | Dial clears before passage | Gate fits top shelf | Wizard steps up to portal | Three seals, collapse, descent and exit |

The original generic aim point missed dial centres and moving enemies. The staff charges the dragon and its mouth emits the attack. In Market lesson units, the first relay now receives at (150,89), the low weight at (150,84) and lift cargo at (155,88). Measured all 30 beam endpoints within 0.01 unit of their supplied targets and inspected the artwork separately. Kept the wizard, dragon, shelf crops and horizontal camera stops. Added contact shadows, closed gaps between repeated bridge tiles and adjusted the exit path for the seven-unit step and sunken Nexus floor. The first revision still had reversed attack poses and a low Crossing gate. Re-rendered those corrections and both Orb encounters after adjusting projectile direction.

## Silhouettes

Isolated idle sprite draws in the 256 × 140 view with alpha ≥32. W is the visible wizard height, independent of scene resolution. Frostveil supplies proportions and Stormreach the staging reference.

| Sprite | Earlier height | Revised width × height | Height / W |
|---|---:|---:|---:|
| Wizard | 38 | 22.67 × 38 | 1.00 |
| Growth 3 Terra | 39 | 43.33 × 39 | 1.03 |
| Fox | 31.33 | 43.33 × 39 | 1.03 |
| Orb | 34.33 | 35 × 42 | 1.11 |
| Golem | 45.33 | 52 × 48.67 | 1.28 |
| Griffin | 42.67 | 46 × 47 | 1.24 |
| Riftkeeper | 73 | 100 × 86.33 | 2.27 |

## Verification and limits

- Chromium 133 with temporary local Playwright hooks. Seeded each dungeon, submitted model answers and advanced the question sets. Captured introductions, idle, success, endpoint, outgoing fade and following scene or chest at 390 × 844 and 1180 × 820. Landscape retains the shared letterboxing.
- Sampled production canvas playback at 0, 20.7, 32, 49, 62, 74, 89 and 100 percent for each room and all three seal cycles. For example run `python tools/visual-audit.py starlight-market 2 --progress .74 --out /tmp/scales` with CHROMIUM set. Check the payload against the deck and both final heights. For gates inspect 20.7% contact and 89% entry.
- Repeated all four exits and the two interim boss answers at normal speed. Confirmed the first two hits leave the guardian standing and only the final hit reveals the exit. Each completion reached its chest.
- Source inspection confirms these are scripted platforms without free movement or collision physics. No BP collision changes. Physical iOS devices, every loadout, random question variant and failure path were outside this pass.
- Run `node --test dragonbound/tests/*.test.mjs` and `python tools/check-frostveil.py --out /tmp/reference`. The exit test guards against early crossings.
