# Dragonbound adaptive learning

## Try the review build

From the repository root, use Python 3 to serve the files listed in the offline release.

```sh
git fetch origin dev/adaptive-mastery
git switch dev/adaptive-mastery
python3 tools/preview.py
```

Open [the Hub](http://localhost:3000/), [Dragonbound](http://localhost:3000/dragonbound/), [Maths](http://localhost:3000/maths/), [English](http://localhost:3000/english/) or [the parent dashboard](http://localhost:3000/dragonbound/#parent). Use a fresh browser profile and guest data for review. The client retains the existing Firebase project configuration. Signing into an existing account can update its real save.

1. Enter a Frostveil room. Ask for a hint and a worked example. The example has its own question and solution. Close it and try the replacement. Reload during a question and check that assistance stays recorded.
2. In the parent dashboard, create a PIN under school controls. Open Adventure settings and select Focused Training. Choose Seconds, a minimum level of 2 and an independent target of 2. Save with the PIN.
3. Start the quest in Maths, answer one question, continue and pause. Resume the same quest from the Atlas. Check the two sources in the dashboard. Release the plan with the PIN when finished.
4. Try English guided learning or a timed narrative. Revise the draft, then review both versions in the portfolio. A parent can record an assessment and export the report.

## What changes for the learner

The Atlas keeps its seven realms, heroes, artwork, equipment, normal encounter thresholds and BP combat. The same daily quest appears on the Atlas and both subject pages. Short, standard and extended guided sessions are available in the Hubs. Pausing saves the current task. Maths and English expeditions can still be parked separately.

An encounter can be completed with assistance. The ledger records whether the learner met the independent requirement. This keeps normal story access separate from mastery, independent tier advancement and equipment eligibility. Existing unlocks stay available. The original medal on a dungeon is a game achievement. The six learning statuses belong to individual skills.

| Parent mode | Effect |
| --- | --- |
| Free Adventure | Normal access and an optional quest. |
| Guided Adventure | Today’s objectives come first. Matching work in any of the four learning paths counts. Completing the session releases educational exploration. |
| Focused Training | Only the chosen subject, realm, dungeon, skill and difficulty combinations are available. Completion of today's goal leaves the scope in force until the schedule ends or a parent releases it. |

The default session aims for 18 active minutes or ten tasks. The initial mix is 40% foundations, 30% consolidation and review, and 30% extension. The planner ranks errors, overdue reviews, prerequisites, previous performance and parent priorities. Where evidence is sparse it rotates starting checks. An explicit question target changes the number of steps. Parents can set calendar dates, recurring weekdays, an elapsed duration or manual release.

The quest can stop at its active-time or attempt limit. After two unsuccessful fresh tasks on a skill it offers a smaller step where allowed, defers the objective and schedules further practice. A sustained writing revision can complete a writing objective. The parent overview separates independent successes, time and deferred work. A finished session does not award mastery by itself.

The school lock continues to apply on weekdays from 9 am to 3.30 pm in Melbourne. A parent can grant a 30-minute override on the current device. The PIN also protects parent navigation, policy changes, full save import and export, and the older English review screen. Set it before handing over a new guest profile.

## Evidence and scheduling

The shared entry point is `dragonbound/learning.mjs`. The progress model in `progress.mjs` preserves the original numbered Maths IDs and English labels. Equivalent concepts such as simplifying fractions (23 and 45) share an estimate and difficulty. Comparing unit fractions and ordering three fractions remain distinct. The game and the Hubs retain their existing question generators.

* The presentation record uses the question, diagrams, passage and choices or a stable English bank ID. Shuffling choices, changing the module, renaming a story or restarting a room does not by itself grant new credit. The support log separates hint requests, worked examples and automatic coaching. Response records include reveals and fresh reassessments.
* Hints use skill instructions. A worked example comes from the same template or skill and tier with a different solution. The original item and the demonstrated one are retired. A small finite bank may have no suitable fresh follow-up. The learner can continue practising in that case without independent credit. Skipped or expired Maths items have no solution in the review.
* A first independent miss stays in the denominator even if the correction succeeds. The correction also contributes to assisted accuracy. Repeats, Learn mode, expired and skipped responses, developer actions and conflicting evidence cannot generate independent success. The immediate fresh follow-up can count for transfer. A delayed review requires a separate later check.
* Continuous practice uses three observations at the current tier. Encounter and targeted Maths sets keep their own pass rules. Difficulty changes apply to the specific skill. Maths offers five tiers and English offers three. These are practice settings without a single year-level placement.
* Default thresholds are in `progress.mjs`. Proficient requires at least 4 in 5 independent successes and five observations. Mastered requires at least 90% over the latest 20 independent checks, a minimum of ten checks, five successes at level 2 or above, two dates, two sessions, two contexts and successful delayed recall. The additional statuses are Not assessed, Emerging, Developing and Review due. Confidence is an evidence coverage indicator, not a calibrated probability.
* Review intervals start at one day and advance to 3, 7, 14, 30, 60 and 90 days. An unsuccessful review returns to consolidation and preserves the historical mastery date. Dates and daily rewards use Melbourne time.
* The dashboard distinguishes lifetime and recent results and groups daily, weekly and monthly trends by subject, source and level. Compare like levels before interpreting a change. Active learning time is an estimate from submitted work with hidden time excluded and inactivity capped at 45 seconds. The combat figure uses recorded BP activity. No time is inferred from idle menus.

### Rewards

Independent work earns normal educational rewards. A new mastery can add 10 BP, a retained check 4 BP and improvement over a previous session at comparable difficulty 2 BP. XP is twice the bonus BP. Two genuine assisted corrections can earn a small daily participation grant. Repeats and easy previously mastered content reduce the room reward. Predominantly assisted or limited runs have a reduced payout. Scholarship chests share a daily limit across the two Hubs. Receipts prevent replay of the same session, expedition, chest opening or bonus. Paid BP combat has its existing entry prices, movement and damage rules.

### English and writing

The guided sequence links grammar, spelling, vocabulary, reading, inference, planning, drafting, editing and revision. Extended responses, including timed narratives and persuasive pieces, use a shared portfolio. Local checks flag selected spelling and punctuation patterns, repeated words and sentence structure, then ask the writer to revisit ideas, organisation, development and vocabulary. They cannot judge originality, reasoning or overall quality. The nine-part reader rubric supports human judgement and feeds future writing targets. Open writing is never silently scored as an objectively correct answer.

## Save compatibility and synchronisation

Export a backup before testing an existing account. The storage key stays `dragonbound.atlas.v3`. The outer save remains version 2, including the earlier import path. The nested learning schema becomes version 3 on validation. Existing encounter history, skill counters, question indices, current and parked runs, characters, equipment, currencies, unopened rewards and parent settings stay in their existing locations. The migration reads available legacy question signatures, rebuilds per-skill summaries and snapshots, and never grants retroactive retention or rewards. Work without recorded question details cannot be reconstructed.

The latest 480 response details, 240 help actions and 120 session summaries are kept alongside aggregate profiles, daily snapshots, question exposure keys and reward receipts. CSV includes response, assistance, skill and daily rows. JSON also contains the writing portfolio, historical records and weekly and monthly summaries. Handle both files as private learner data.

All modules share one local save and use the same authenticated Firebase UID. An account marker guards against copying the wrong user's data. A stale revision requires choosing a character and wallet. The conflict resolver carries across question exposures, support, compatible evidence, submitted writing versions and claim identifiers. It never adds two balances. Concurrent assistance invalidates independent credit for the affected item. The selected copy controls active drafts and inventory, so back up both versions before resolving a conflict. Offline changes become visible elsewhere only after reconnecting and resolving any divergence.

Firestore still uses one revision-checked player document. Uploads pause at the existing 850,000-byte client limit. Long portfolios, older game history and permanent exposure and reward keys can eventually reach it. Detailed responses outside the rolling window are not recoverable from aggregate summaries. Monitor backup status and use regular private exports.

## Firebase and optional server

The default build supports guest play and the existing Google sign-in and cloud save path. The local PIN and synced verifier are safeguards for a trusted browser. A user with control of browser storage can modify a client-owned save. Use the protected service for authoritative account policy. An offline device uses its last available policy.

1. Test with a staging Firebase project and synthetic profiles. Configure the public web metadata in `dragonbound/firebase-cloud.mjs`, enable Google sign-in, authorise the intended domain, create Firestore and publish the repository's `firestore.rules`. The client can read only its own learning policy. Only an Admin SDK service can write policies or read parent secrets.
2. Use Node 22 or later on a separate HTTPS service with a managed identity for the same Firebase project. Install dependencies with `npm --prefix services install`. Include `services/` and the relative modules `dragonbound/policy.mjs`, `dragonbound/progress.mjs` and `dragonbound/identity.mjs`. Set `APP_ORIGIN` to the exact website origin without a path, for example `https://azyuen.github.io`. The optional `PORT` defaults to 8080.
3. Supply a 4–8 digit `INITIAL_PIN` through a server secret and run `node services/server.mjs enrol <firebase-uid>` for each account. Remove the bootstrap secret afterwards. Start with `node services/server.mjs`. The server verifies Firebase ID tokens, checks a salted scrypt PIN and locks out repeated failed attempts. Restrict service access and avoid logging PINs or drafts.
4. Set only the public HTTPS service URL in `dragonbound/parent-api.mjs`. The protected snapshot becomes authoritative. Re-enter desired local restrictions after enrolment and confirm them on another device. Keep the school PIN and enrolled parent PIN aligned. Changes and privileged actions require a connection when the service is configured.
5. Optional AI feedback requires `OPENAI_API_KEY` and `REVIEW_MODEL` in server secrets, plus `reviewEnabled=true` in the public configuration. Leave it disabled until the parent has reviewed privacy, retention and costs. A PIN-confirmed request sends the topic and latest writing sample to the server, which calls the Responses API with storage disabled. The client displays feedback as text. No writing is automatically sent for AI assessment.

## Regression and release

Run from the repository root with Node 24, Python 3, Playwright and Chromium. The browser scripts use `/usr/bin/chromium` and the local preview at port 3000.

```sh
node --test dragonbound/tests/*.test.mjs
python3 tools/offline.py
python3 tools/preview.py
```

In a second terminal run the workflows.

```sh
python3 tools/education-browser.py
python3 tools/education-mastery.py
python3 tools/education-session.py
python3 tools/education-sync.py
python3 tools/education-offline.py
python3 tools/education-combat.py
CHROMIUM=/usr/bin/chromium python3 tools/check-frostveil.py --out /tmp/frostveil-check
```

The review build passed 210 Node tests, all six browser scripts, the Frostveil silhouette checks, Pages syntax checks and offline manifest verification. The two-device workflow uses isolated browser stores and a simulated Firebase SDK. The generator audit included all 100 Hub Maths IDs at five tiers and a sampled sweep of 4,666 dungeon slots. Arithmetic and visual coverage is sampled. Formal curriculum validation, real Firebase transactions and policies, live AI feedback, physical devices, long-running saves and full offline artwork downloads still need separate evaluation.

After changing cached assets, run `python3 tools/offline.py` and commit the generated release files. The existing Pages action publishes on a push to main or a manual dispatch. Leave both untouched until review and approval. After approval, merge the reviewed branch, monitor Pages and check a new guest profile plus a backed-up staging profile. For rollback, restore the last reviewed site revision and use the private pre-upgrade save export if needed. An older client cannot interpret all new learning evidence.
