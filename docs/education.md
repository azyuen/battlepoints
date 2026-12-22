# Educational overhaul

## Audit and plan at 7445cc2

1. Reuse the 100 numerical skill IDs in content, the seeded study-maths generators and the independent evidence in state. Keep mastery sets, realm-specific diagrams, clocks, scene callbacks and boss animations. Add a shared event stream, per-skill scheduling and English task adapter. Extract the inline English bank without renumbering saved references.
2. Add continuous sessions to both subject pages, retaining their existing assessment and practice flows. Use the shared learning-profile connector and Scholar chest ledger. Add a scaffolded writing portfolio with explicit human review criteria.
3. Switch subjects on the Atlas with separate resumable runs and subject-filtered educational history. Keep one RPG, loot and BP balance. Route educational events only from answer screens.
4. Link both modes to one report and priority editor. Existing school PIN and override are browser checks. Firestore currently authorises an entire opaque save by Google UID, so it cannot enforce parental policy inside it. Separate privileged operations from student writes.
5. Exercise application routes and regression tests. Regenerate the hash-verified service worker release using tools/offline.py, which also regenerates hub/index.html from index.html.

Save v2 uses dragonbound.atlas.v3. Keep existing history, skills, maths, english, schoolCombatPin and inventory intact. Firebase uses a revision transaction and explicit conflict choice, with a document size limit. Avoid duplicating historic submissions or deriving historical timing from whole-game seconds.
