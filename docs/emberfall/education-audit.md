# Emberfall educational scenes

13 December 2026 · Baseline `8659af1` · [Project standards](../../VISUAL_STANDARDS.md)

[Before and after](education-comparison.webp) shows the original on the left and the revision on the right. Rows show the dispatch lift, pouring station, synchronous pistons, drone beam, Forgewarden and Foundry exit. The same playback fractions can show different phases because exits now include travel. [Phone comparison](education-phone.webp) shows the boss caption and the full question panel. Question seeds vary.

## Browser observations

In Chromium 133, captured all four introductions and 28 encounter scenes, including three Forgewarden cycles. Replayed the same canvas at idle and 20.7%, 32%, 49%, 61%, 72%, 84%, 94% and completion before and after changes. Inspected close-ups of the deck, chains, stream, piston travel and beam receivers. The first revision still balanced cargo on the rear rail and left a gap over the ladle. Lowered the cargo 11 units, lowered the overhead support and checked contact again. Rechecked the steam release after moving its start closer to the furnace.

| Room | Ashen Village | Molten Foundry | Inferno Crucible | Heart of the Volcano |
|---|---|---|---|---|
| 1 | Tally weight rests on plate and depresses it | Billet clears linked rollers | Dial drives gear and rising deck | Register and plate stay grounded |
| 2 | Crawler faces left and fades with shadow | Striker keeps its foot anchor | Crawler drum uses the same stance | Striker punch clears party |
| 3 | Parcel travels beyond right edge | Press closes over billet and releases before dispatch | Both rams return before lift rises | Dial fires kiln |
| 4 | Kiln glows inside opening | Suspended ladle pours into mould and retracts | Cargo rises with supported lift | Lift reaches raised stop |
| 5 | Drone beam tracks hover and defeat drops | Hammer arc stays inside frame | Relay shot leaves drone toward party | Golem retains heavy silhouette |
| 6 | Ingot stays on tray throughout travel | Output platform rises on piston | Casting clears press on belt | Line runs without opening an early exit |
| 7 | Wheel opens shutter and clears the walk | Line finishes and fades into portal | Interlock opens before crossing | Strike, eruption, final collapse and passage |

### Scale and contacts

Measured the isolated idle frames at alpha ≥32 using the audit draw hook, including the cleaned boss canvas. Units are in the 256 × 140 lesson view. W is the 38-unit wizard body. The character scale is independent of scene height. Frostveil supplies the size benchmark and Stormreach the staging reference.

| Sprite | Earlier height | Revised visible width × height | Height / W |
|---|---:|---:|---:|
| Wizard | 38 | 22.7 × 38 | 1.00 |
| Terra, growth 3 | 39 | 43.3 × 39 | 1.03 |
| Crawler | 27.7 | 56.3 × 37.3 | 0.98 |
| Drone | 29.7 | 35.7 × 38.3 | 1.01 |
| Striker | 38.3 | 52.3 × 44.3 | 1.17 |
| Hammer including smoke | 50.7 | 44 × 51 | 1.34 |
| Forgewarden | 74.3 | 79 × 88 | 2.32 |

Kept the existing crops, boot line near 118 (118.55 in Foundry), party positions and left-facing artwork. The staff charges the dragon. Its mouth emits the attack. The old fixed machine point missed controls. At contact in the village, the dial, billet, lift gear and wheel now receive the beam at (151,99), (153,95.9), (155,101) and (148,104). The drone target follows the body. All 30 sampled beam ends agreed with the requested canvas points within 0.01 unit. Visual review checked the points against the art separately.

### Repeat checks and limits

1. Run the app with a disposable save. Use 390 × 844 portrait and 1180 × 820 landscape. Wait for the painted intro before beginning. Check the caption, answer panel and party at each camera stop.
2. Submit correct answers through each set. Check contact at 49% for ordinary successes and 20.7% for exits. For example, run `python tools/visual-audit.py ashen-village 5 --progress .72 --out /tmp/dispatch` with CHROMIUM set to a browser executable.
3. Check release, endpoint, outgoing fade and next room. Watch both interim seals return to idle. Verify the final crossing ends at the reward chest. Run `node --test dragonbound/tests/*.test.mjs` and `python tools/check-frostveil.py --out /tmp/reference`.

Full-page automation used temporary local hooks to seed runs, submit model answers, advance questions and seek animations in both layouts. Repeated all 28 successes on the normal animation clock, alternating layouts by dungeon, plus all three seals in both layouts. Checked growth 1 and 5 in selected scenes. Physical iOS devices, every loadout, random question variant and wrong-answer path were outside this visual pass. Landscape retains the shared letterboxing. Source inspection confirms the lesson lifts are animated scenery with no player collision simulation. BP physics, artwork, question generation and rewards are unchanged.
