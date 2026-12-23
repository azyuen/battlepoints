# Dragonbound — The Seven Realms

A standalone, phone-first HTML adventure inside Battle Points. Explore the Realm Atlas, choose a dragon, and recover the time dragon in the Frozen Clock Tower. Finishing the tower opens the Tide Observatory. Chronos and Frostveil each contain six dungeons.

## Play and deploy

From a checkout of main, serve the repository root:

```sh
python3 -m http.server 8000
```

Open `http://localhost:8000/dragonbound/`. No build step, account, API key, external asset, or package install is needed. For a phone on the same local network, use the computer's LAN address and port. The existing GitHub Pages workflow uploads the repository root on pushes to main. Play at https://azyuen.github.io/battlepoints/. The site root opens Dragonbound.

## Player guide

Choose a realm and dungeon from the Atlas. Seven passages lead to the final chamber. Each Chronos guardian has a telegraphed attack and a spell weakness. Choose a spell, adjust each instrument and seal five runes. The fifth submission launches the attack. A perfect independent spell deals 60 damage and stuns a surviving boss. A normal-mode hint costs one pending boss coin and spends the critical bonus. Hard Mode closes the hint menu and adds retaliation damage for missed runes.

Use the clock’s gold hour hand and long teal minute hand, or adjust one hour or minute at a time. The period selector crosses noon or midnight independently. Hard Mode and the Frozen Second spell offer countdowns once the relevant skill has at least four independent successes and 80% independent accuracy. Timer expiry is recorded separately from maths errors. The Palace has three forms and restores up to 10 player HP between them.

Pause returns to the atlas. Resume expedition restores the encounter, settings and clues. Player Profile (top right) exports/imports a versioned JSON backup. Parent dashboard at the foot of the page shows subskill evidence, records play time, and accepts learning priorities for watchmaker commissions. Records stay in the current browser. Progress is shared among the three selectable companions.

### Rewards

Passage rewards accumulate in the dungeon ledger. A boss victory adds XP and coins based on accuracy, difficulty, breadth of skills and hints. Open the chest to collect once. Defeating the Timekeeper earns a Legendary chest and the permanent Temporal Rift ability. Battle simulations accessed through Developer Mode give no treasure or unlocks. Open Settings and use the Developer Mode panel at the bottom to enter the developer passcode. Access is session-only, works on parent-managed profiles, and does not depend on the character name. Normal parent learning and school-hours combat controls remain in effect.

## Architecture

| File | Responsibility |
| --- | --- |
| index.html, style.css, crest.svg | Application shell, responsive layout and locally drawn insignia |
| app.mjs | Screen navigation, encounter controller, planner, journal, teaching flow and parent dashboard |
| art.mjs | Seeded pixel atlas, dragon sprites, animated dungeon scenes and effects |
| combat.mjs, spells.mjs | Boss turns, phases, seeds, validation, damage and combat evidence |
| combat-view.mjs, instruments.mjs, combat-art.mjs | Combat screen, touch controls, health, telegraphs and spell choreography |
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

For the browser regression, serve the repository on a fresh localhost port and open `/dragonbound/tests/browser.html`. Leave the tab visible until it reports PASS. It plays both dungeons, tests a 390 px layout, drags the clock hand, restores a backup, tests guided practice and opens Dragonbound through the site root. The runner refuses an existing Dragonbound save.

## Version 2 preview

The branch integrates the Effects Lab, twelve Mastery Gates, dragon equipment, XP and collectible treasure. See [the architecture, test results and release checklist](../docs/dragonbound-2.md) for the version 2 playing order, save migration, current balancing and deployment procedure. The earlier combat and reward figures above describe the production v1 baseline.
