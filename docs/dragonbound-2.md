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
