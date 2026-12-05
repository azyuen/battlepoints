# Dragonbound — The Seven Realms

A standalone, phone-first HTML adventure inside Battle Points. Explore the Realm Atlas, choose a dragon, and recover the time dragon in the Frozen Clock Tower. Finishing the tower opens the Tide Observatory. The remaining six realms are sealed.

## Play and deploy

From a checkout of the development branch, serve the repository root:

```sh
git switch feature/dragonbound-chronosia
python3 -m http.server 8000
```

Open `http://localhost:8000/dragonbound/`. No build step, account, API key, external asset, or package install is needed. For a phone on the same local network, use the computer's LAN address and port. The existing GitHub Pages workflow uploads the repository root on pushes to main. After merging this branch and a successful Pages deployment, open `https://azyuen.github.io/battlepoints/dragonbound/`. The existing checklist stays at its original URL.

## Player guide

Tap Chronosia or Enter dungeon. The journal retains the facts discovered so far. Mistakes have no health or inventory cost. Tap the clock controls or drag a hand; arrow keys step minutes and Page Up/Down step hours. Afternoon and evening encounters accept 12-hour answers or explicit 24-hour times. Units appear beside the controls. All challenges are untimed.

Pause returns to the atlas. Resume expedition restores the encounter, settings and clues. Player Profile (top right) exports/imports a versioned JSON backup. Parent dashboard at the foot of the page shows subskill evidence, records play time, and accepts learning priorities for watchmaker commissions. Records stay in the current browser. Progress is shared among the three selectable companions.

### Rewards

Every clear gives 120 XP, 30 coins and 3 crystals. The first clear gives a Minute Wyrm egg and lantern, evolves the starter into a Drake and unlocks Time echo. Time echo demonstrates a clock's motion and counts as a hint. The egg hatches at 240 XP. Ancient form appears at 360 XP. The first four clears unlock successive relics. Major chest tiers progress from Rare to Epic, Legendary and Mythical. Common and Uncommon are reserved for smaller future caches. All rewards are deterministic.

## Architecture

| File | Responsibility |
| --- | --- |
| index.html, style.css, crest.svg | Application shell, responsive layout and locally drawn insignia |
| app.mjs | Screen navigation, encounter controller, planner, journal, teaching flow and parent dashboard |
| art.mjs | Seeded pixel atlas, dragon sprites, animated dungeon scenes and effects |
| clock.mjs | Reusable clock display, hand dragging, keyboard controls and instructional drawing |
| math.mjs | Clock arithmetic, route costs, bell schedules and exhaustive tower plan evaluation |
| content.mjs | Skill and realm catalogues, field definitions, validation and tower encounters |
| observatory.mjs | Second dungeon, sailing schedule and fuel constraints |
| practice.mjs | Short transfer tasks and parent-prioritised commissions |
| state.mjs | Save validation, independent educational evidence, mastery thresholds and reward ledger |
| tests/math.test.mjs | Dependency-free regression tests |

Each dungeon supplies seven encounter records and a finale: narrative, controls, skill IDs, hint, demonstration, scene and journal facts. An encounter can provide a custom validator for a composite construction. Record-based content can reuse the clock, measuring rail, choices and numeric controls.

## Verification

Run `node --test dragonbound/tests/*.test.mjs` from the repository root. The suite checks every minute on a 24-hour clock, time parsing, generated task answers, unit handling, both dungeon solutions, learning thresholds, invalid imports and replay-safe rewards.

Tower authoring invariant: both lifts depart at 3:05 pm and at 15-minute intervals afterwards. Charging takes 24 stationary minutes. With a two-minute rescue and the 3:45 pm deadline, six of the twelve order/lift/route combinations arrive in time. One is earliest at 3:41 pm. The other five are recognised as safe and the player is invited to improve them.

Observatory invariant: the 18 L tank rules out Deep. The 23:58 Spire launch uses 18 L, reaches the buoy at 00:10 on Monday 4 May, and beats Reed by two minutes. Both early fuel-feasible routes reach the light before its 00:15 shutdown.

These are informal learning estimates. A correct answer following a hint or retry is recorded separately from independent evidence. Mastery requires at least seven independent successes, evidence in two contexts, and at least 85% first-attempt accuracy. Device testing and playtesting with a child remain important for timing and pacing.

For the browser regression, serve the repository on a fresh localhost port and open `/dragonbound/tests/browser.html`. Leave the tab visible until it reports PASS. It plays both dungeons, tests a 390 px layout, drags the clock hand, restores a backup, tests guided practice and opens the original checklist. The runner refuses an existing Dragonbound save.
