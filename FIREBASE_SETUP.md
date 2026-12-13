# Dragonbound Firebase setup

Dragonbound uses GitHub Pages for hosting and Firebase Authentication + Cloud Firestore
for optional Google sign-in and cloud saving. The game keeps its original browser save.
The Firebase configuration in firebase-cloud.mjs is public web-app configuration,
not an admin key. Never commit a Firebase service-account private key.

## Required console setup (project: dragonbound-bp)

1. Firebase Console → Authentication → Sign-in method → Google → Enabled.
2. Authentication → Settings → Authorized domains → Add domain → azyuen.github.io
   (enter the hostname only, not the /battlepoints/dragonbound/ path).
3. Build → Firestore Database → Create database (if it does not exist).
   Choose a nearby region and Production mode.
4. Firestore Database → Rules → replace the rules in the editor with
   the complete content of the repository's firestore.rules file → Publish.
   Do not use public/test-mode rules. They would expose children's saved progress.

Console project: https://console.firebase.google.com/project/dragonbound-bp/overview
Game: https://azyuen.github.io/battlepoints/dragonbound/

## First sign-in and existing progress

1. Open the game in the browser where the character has already been saved.
2. Open Player Profile (top-right icon).
3. Click Export save first (recommended as a safety backup).
4. Under Google sign-in & cloud saves, click Continue with Google.
5. If the Firebase account has no save, the browser save is uploaded.
6. If cloud and browser saves differ, choose explicitly whether to restore
   cloud to this device or upload this device's copy to cloud. Cloud changes
   are protected against accidental replacement by another device's stale copy.
7. On a second device sign in with the same Google account, choose
   Restore cloud save to this device if prompted.

Progress is first saved locally, then synced shortly after edits when online.
Offline saves remain playable, with a future sync attempt on reconnection.
If the cloud connection fails or database rules have not yet been published,
local saves still work. Google sign-in uses a popup; allow popups if the
browser blocks it. Popup authentication may be inconsistent in standalone
iOS web apps; try opening the game in Safari before assuming the save is lost.

## Notes and limits

- One active character save per Google account for now; multiple child
  profiles can be introduced separately.
- No password or OAuth token is handled or stored by the game itself.
- The parent's Google account should be used for younger children.
- Cloud save data includes character identity, XP/BP, inventory, dungeons,
  learning history, and parent dashboard activity; do not upload sensitive data.
- Firestore has a 1 MiB document limit. The game blocks uploads over 850 KB
  and displays a warning. Browser export remains available.
- The game does not overwrite a different cloud save without explicit choice.
- Firestore Security Rules are mandatory. GitHub deployment does not
  publish Firebase rules automatically; the project owner must publish them
  once in Firebase Console.
- For sign-in issues check Authentication → Authorized domains for
  azyuen.github.io. If cloud saving says "Firestore access denied",
  verify the Firestore database exists and publish firestore.rules.
