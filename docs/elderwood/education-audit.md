# Elderwood educational visual audit

12 December 2026 · Baseline `55420df` · [Visual standards](../../VISUAL_STANDARDS.md)

## Browser evidence

Playwright and headless Chromium rendered four introductions, 28 encounters and all three Thornak seals before and after the changes. The app run used fresh local runs with seed 54321, supplied correct drafts through a temporary browser shortcut, and advanced through the usual answer, continue and watch handlers. All 96 answers passed and all four reward chests appeared. Most sets charge a single interaction over several questions. Thornak reacts three times.

Portrait (390 × 844) checks covered the opening view, success action, endpoint, fade and destination. Landscape (1180 × 820) checks covered representative rooms before and every room after. The canvas comparison used the same default wizard, staff and growth-three Terra throughout. For repeatable captures, seek the success draw function at 0%, 42%, 49%, 68%, 84% and 100%. Add 20.4%, 31.5% and 93% for early portal casts, clearance and entry. Compare the staff tip and impact, supports under load, and the settled pose before advancing. The app run also used a small Ember to check spacing.

Most animation checks used sampled frames and invoked the normal completion callback. Separate uninterrupted playback checks passed for Ancient Stone Lock, Ancient Construction Machine, Worldroot Ascension and Reflection Chamber (reduced motion). No browser hooks ship with the game.

**Before on the left, after on the right.** Rows show the bridge, counterweight, Worldroot boarding, Emerald Maze exit, construction stack and Heart of Elderwood. The lift row uses 84% of each timeline. Other rows show the endpoint.

![Six pairs of rendered lesson frames](education-comparison.webp)

The discovery text covered Thornak's crown in portrait. Moving that paragraph into the question area leaves the full silhouette visible. Generated question values can differ between runs.

![Thornak portrait framing](thornak-caption.webp)

## Measurements and implementation

Frostveil supplies the visible body benchmark. Stormreach supplies the reference for contact, floor placement and travel. On the 256 × 140 lesson plane the default wizard is about 22.7 × 38 and Terra about 43.3 × 39, excluding padding and effects. Their existing scale and camera crops were retained. Approximate visible idle heights derived from atlas bounds and draw scale are 39 for stump, 40 for boar, 33 for owl, 31 for moth, 48 for stone elder and 89 for Thornak (2.34 wizard heights). Wings and attack trails change the footprint.

The wizard starts at x 50, enemies centre on 183 and controls sit at 141–143. Check the visible feet against each painted foreground, with a ground shadow beneath hovering creatures. The existing staff emitter now receives the scene's actual target, including hover and pose offsets. Normal actions take 4 s. Portal sequences allow 7.2 s, with travel starting at 47% and the dragon fading first. Reduced motion takes 0.9 s. Worldroot boards at x 203 and rises 22 units above the initial 3-unit deck. Other exits use x 205. These timings and coordinates come from code.

## Room checks and corrections

Each row follows the camera order. The entries describe what to check again after an atlas or framing change.

| Room | The Forgotten Temple | Worldroot Sanctuary |
|---|---|---|
| 1 | Ancient Stone Lock · beam meets jewel, side stones clear the wizard | Wooden Balance Platform · beam rotates on a stationary axle |
| 2 | Stump Golem · grounded feet, left-facing attack, shadow fades with body | Forest Owl · hovering body and impact move together |
| 3 | Broken Temple Bridge · separated slabs descend on continuous cables and meet on supports | Ancient Windmill · lever drives the sails around a fixed hub |
| 4 | Temple Floor Restoration · three tiles rise in sequence without drawing below the floor | Symmetry Gate · mirrored halves separate before entry |
| 5 | Thorn Boar · attack trail no longer shifts the body off the shadow | Fairy Moth · wing clearance, floor shadow and moving aim |
| 6 | Ancient Counterweight Machine · both loads ride the beam until level | Rotating Rune Machine · delayed opposing turns finish aligned around the raised jewel |
| 7 | Temple Guardian · defeated guardian clears before portal entry | Worldroot Ascension · replaced unrelated machinery with a deck carrying arch and passenger |

| Room | The Emerald Labyrinth | Throne of the Elder Guardian |
|---|---|---|
| 1 | Labyrinth Navigation · staggered walls retract cleanly at floor level | Sacred Geometry · rune lights before arch opens |
| 2 | Thorn Boar Ambush · check charge and fade against the darker floor | Elder Golem · visible weight and left-facing reach |
| 3 | Moving Stone Passage · suspended slabs slide laterally without rotating | Ancient Construction Machine · independent cables lower two footings before the cap, then retract |
| 4 | Reflection Chamber · pillar pair clears the route, control retracts | Spatial Transformation Engine · linked wheels turn and lift the centre jewel |
| 5 | Forest Spirit Encounter · owl stays above its shadow across poses | Guardian’s Defences · wide attack stays aligned with the sentinel |
| 6 | Labyrinth Control Machine · plates change as the three wall sections descend | Heart of Elderwood · crystal, gearbox, mill and rising lamp respond in order |
| 7 | The Emerald Maze · walls clear and wizard enters the open arch | Thornak · check slam, log arc and whip, chest contact, recovery twice and exit only after seal three |

## Limits

Educational scenes use scripted travel. The background ledges have no player-controlled collision surfaces here. The lift check concerns visual passenger contact. BP physics, source artwork, question logic and reward rules were left alone. Chromium viewport checks do not cover physical iOS devices, every equipment combination, every random prompt or continuous playback of every animation. The existing atlas supplies the mechanism artwork, including stylised rotors for both wheel puzzles.
