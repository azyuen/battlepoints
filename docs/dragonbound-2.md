# Dragonbound 2.0 development record

Base b5c680d, branch dragonbound-v2-preview. Production deploys only from main. Approval is required before merge.

## Phase A · Audit and baseline
41/41 Node regressions pass. Production is a static ES module application. app.mjs owns navigation, controls and optimistic local storage writes. mastery, encounters and adaptive/reasoning/fractions own question generation and assessment. state.claim consumes the run and settles its ledger. combat owns five-action casts, combat-view owns input, cinema and combat-art paint separate canvases. Chronos bypasses its authored finale on entry to combat. Frostveil has a finale but no subsequent combat. The legacy root worker unregisters itself.

The Effects Lab embeds its renderer and controls in one document. Its wizard atlas is 1003×1568 with non-integer column boundaries and individual grips. Staffs occupy a 480×640 sheet. Rune sheets are 1280×640. Three starter sheets are 1000×200 and eight other sheets are 2172×724 with species-specific cuts. Preserve those calculations.

## Implementation order
B extract shared graphics and catalogue. C add isolated versioned save and ownership. D add egg selection, equipment and dragon growth. E settle chests once per run. F connect environmental casting. G put existing final assessment before equipment-based combat. H verify mobile and desktop, migrations, release and preview. Each milestone adds its result below.
B · Extracted the Lab renderer and atlas catalogue into shared modules used by the Lab and game. Syntax and 41 regressions pass.
C · Schema 2 validates owned and equipped items, tracks XP per species and imports v1 into a separate slot. 43 tests pass.
D · Added starter selection, gender, animated hatching, sprite equipment/dragon collection, gated workshop and persistent independent growth. 43 regressions pass.
E · Completion settles dragon XP, loot and history together. Each fifth clear guarantees a remaining egg. Same-tier duplicates prefer undiscovered gear, then convert to 15 Battle Points. 43 tests pass.
F · Dungeon canvases composite the Lab party at triple resolution. Existing dungeon machinery and terrain react to one dragon cast. Environmental impacts suppress target seals and damage text. 43 regressions pass.
G · Finales now act as mandatory Mastery Gates. All 12 guardians support five-action casting, including fractional number lines in Frostveil. Successful actions add power; a miss still channels energy. Early starter attacks deal 24–60 against 80 HP. 45 tests pass.

## Phase H · Verification and release

The browser regression now plays every passage, all twelve Mastery Gates and all twelve guardians through the production interface. It checks single submission, developer evidence isolation, clock controls, quit/resume, locked feedback on refresh, chest history, export/import and phone overflow at 390px. All 45 Node tests pass. Additional Chromium runs at 390×844 (touch, reduced motion), 1000×820 and 1220×800 checked the sanctuary, rune removal, equipment locking, developer simulation, migration with an unchanged v1 slot and offline resume after initial cache installation.

Screenshot inspection uncovered clipped heads and neighbouring sprites in some of the eight large dragon sheets. Their alpha silhouettes now supply per-species clipping boundaries and measured mouth offsets for each stage. All eleven species have five frames. The Hydra-labelled sheet visually depicts a single-headed blue dragon and the Abyss-labelled sheet depicts a red multi-headed dragon. The preview respects the uploaded filenames. The apprentice uses costume cell zero (Rogue in the Lab). No separate egg, chest or apprentice costume art was supplied; the first two use CSS artwork.

### Data and balancing
Schema 2 copies v1 learner fields and run state. Inventory stores owned IDs, equipped IDs, gender, eggs and a species-to-XP map; growth derives from XP. Existing in-progress boss battles are grandfathered through the gate. Victory saves dragon XP and its receipt before chest opening. Chest settlement, history and equipment share one profile write. The legacy slot is read-only. A preview hosted on its own origin accepts the production JSON export through Player Profile. Battle Points correspond to profile XP; dragon XP is separate. Staff/rarity and loot balance live in catalogue.mjs and rpg.mjs. Base power interpolates between thresholds. Five correct actions with the starter staff deal 60; zero deal 24. No new combat timers are used for an onboarded player.

### Release checklist
- [x] Branch isolation, migration and learner evidence regressions.
- [x] Desktop/mobile Chromium, offline resume, 12 dungeon victories, single-claim receipts.
- [x] Imports, exports, egg/stage ownership and restricted developer tools.
- [ ] Physical iPhone Home Screen and VoiceOver playtest; performance and first offline download on a slow connection (about 21 MB of source atlases).
- [ ] Review guardian pacing and egg frequency with Ethan. Review the two species filenames above.
- [ ] Obtain owner approval before production merge.

### Deployment and rollback
Preview uses a separate private origin. For production, review the branch against current main, rerun Node and rendered regression on a fresh origin, export a v1 profile and verify the migration, then merge only after approval. The existing Pages workflow stamps the release and publishes the root. Check the Home Screen launch, available-update button, legacy evidence, a chest and an offline reload. To roll back, revert the merge and redeploy the previous release. Preserve both storage keys and export any preview-era learning first; the old application reads v1 and cannot interpret v2 progress.

## Private preview handoff
[Play Dragonbound 2.0](https://dragonbound-seven-realms-playtest.maifun.chatgpt.site/). A fresh player can hatch immediately. To try existing educational records, export the production profile, then use Player Profile → Import save in the preview. The preview runs in its own origin.

[Draft pull request](https://github.com/azyuen/battlepoints/pull/1). The deployed build passed an additional browser update test: Chromium installed a second worker, surfaced the reload control, switched versions and preserved the serialized profile byte for byte.
