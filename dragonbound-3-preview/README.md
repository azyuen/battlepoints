# Dragonbound 3.0 — The Guardian Trials
This is a design/navigation preview, not a production game replacement. The main game and its save format remain unchanged. The world data is the canonical proposed level catalogue: seven realms, four sequential adventures per realm, one optional Guardian Trial. Each level has a stable ID, focus, curriculum topics, environment journey, puzzle and enemy concepts, asset reuse plan and prerequisite. Topics are proposed skill coverage, not a claim of formal Australian Curriculum alignment or implemented question banks.

## Rules
- Environment, encounter sequence, maths question bank and combat presentation should be independent modules. Do not hard-code art selection to mathematical skill or repurpose legacy dungeon IDs for different skills.
- Retain current adaptive mastery: foundational 4/5, intermediate 2/3, advanced single question. Preserve independent assessment and assistance tracking. No speed requirement for maths. Ordinary adventures remain educationally gated; combat trials optional.
- Each level has roughly seven varied encounters plus a final maths challenge and reward; vary the route, backdrop and object mix. Artwork belongs to the realm, not the topic. Use shared art families with distinct locations.
- Move Frozen Clock Tower art to Frostveil, Tide Observatory art to Stormreach and Brass Foundry art to Emberfall. Reuse existing sprites, animations, and generators separately. Sunken Citadel concept moves to Stormreach; geometry content to Crystaldeep. Chronosia needs a new warm clockwork style.
- Guardian entry after all four levels, with a one-time proposed 250 BP portal fee per difficulty. Multi-part maths riddle followed by a skill-based, multi-phase battle. Failed attempts do not consume extra BP. Combat timing accessibility settings; no educational gate based on reflexes. Equipment choice should matter through elemental strengths, defence, rune effects, dragon species abilities and phase-specific counters. Prefer bounded bonuses and neutral alternatives so gear cannot permanently block progress.
- Proposed economy: 100 BP per level plus mastery bonuses, 15 BP for duplicate loot, 250/500/1000 entry costs for guardian difficulties; figures not balanced. Current state has distinct xp/coins/crystals; decide explicit BP balance and ledger migration before integration; never silently repurpose lifetime XP.
- Existing profiles retain owned equipment, dragons, history, XP, and skill records. Legacy dungeon completion is not automatically equivalent to a new level; award credit only based on demonstrated matching skills, with migration fixtures and export/rollback. In-flight runs must remain resumable or be explicitly preserved. Preview deliberately does not touch storage.
- Dev mode remains separate from genuine learning records.

## Delivery sequence
1. Review world blueprint and navigation preview (this commit).
2. Build stable skill registry with existing skill ID compatibility and new topic generators, then separate environment catalogue from encounter definitions. Unit tests for gates, question uniqueness, skill tracking, asset resolution, save migration.
3. Implement real realm maps and first complete Chronosia level on a development branch. Keep production save key unchanged until migration is tested; use separate playtest state. Check mobile layout and offline behavior.
4. Complete Chronosia's other three levels and guardian riddle; produce final realm art assets after visual direction is agreed.
5. Introduce elemental catalogue for all existing costumes/staffs/books/dragons. Keep staff and rune as support for dragon attack; add defence, unique passives and clear comparison UI.
6. Prototype Guardian battle in separate lab: telegraphed turns, attack release timing, shield/dodge, rune ability, energy/ultimate, phase transitions. Reduced-motion and adjustable timing, no reflex-only unlocks.
7. Connect BP ledger, portal unlock, retries, rewards, and first Eternal Timekeeper fight. Add duplicate reward and save/reload idempotence tests.
8. Expand other six realms, reuse approved art, add question banks, balance and playtest. Production cutover only after end-to-end QA and migration checks.

## Preview
The independent page uses temporary in-memory state. Simulate level completions to verify sequence and portal spending; refresh resets. Other realms can be inspected at any time. This is not a playable mathematics or combat implementation.

## Frostveil first playable slice
Frostveil now teaches time and scheduling (four sequential levels, eight mastery encounters each). Chronosia is provisionally reassigned fractions/decimals/percentages; other realms remain previews. Frostveil uses the existing clock instrument and cinema renderer, with tower artwork and temporary legacy orchard/glacier/crown scenery for the other three levels. New sprite art needed for those three levels; final Guardian combat, long-term save migration and adaptive diagnostics not implemented. Preview state is in-memory. The time generator supports difficulty as a parameter; the UI currently uses level 1 for all sets. BP is local to the preview.

## Single-panorama Frostveil artwork
Upload `snowfall-panorama.webp`, `glacier-panorama.webp`, `tower-panorama.webp`, `citadel-panorama.webp` to `dragonbound/assets/` without replacing the v2 artwork. Each is expected to be 2172 × 724. The preview renderer pans horizontally across each panorama in eight overlapping views, aligning the original party's ground anchor with a measured floor position. Reuses tower props and enemies as temporary shared Frostveil overlays; does not generate the procedural legacy scenery when the panorama loads. Missing assets fall back to the previous cinema. This is an art playtest, not final enemy/prop placement; source art still contains some static decorative mechanisms. The v2 game is unchanged.

## v2 mathematics integration
Frostveil now directly imports the existing v2 time question bank (`encounters`, `adaptive`, `bosses`), shared answer validation, mastery thresholds, and skill observation. It retains additional Frostveil-specific questions where v2 does not cover the exact topic (weekday, leap years, duration, etc.). The original tower rescue plan, lift/route options and validator are restored as the final tower challenge. Adaptive records are isolated in preview memory; the production profile is not read or modified. The four new panorama assets were confirmed in the repository before this update.
