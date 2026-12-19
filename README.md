# Finiti

The app lives in `artifacts/mobile` (Expo / React Native). Its whole backend
is **Firebase**; there are no other servers.

| Piece | Firebase product | Code |
|---|---|---|
| Sign-in (email + password, email verification, password reset) | Firebase Auth | `artifacts/mobile/lib/firebase.ts`, `context/AuthContext.tsx` |
| Profiles, locations, reports, blocks, unmatches, notification settings | Cloud Firestore | `firestore.rules` |
| Nearby Discover, likes, rewarded ads, browse city, delete account, report review | Cloud Functions | `functions/src` |
| The web build | Firebase Hosting | `firebase.json` |

The app calls the backend through `artifacts/mobile/lib/api.ts` and
`lib/nearby.ts`. Collections only the functions may touch (`progress`,
`likeAllowances`, `adSessions`, `adViews`, `browseCities`, `moderation`,
`accountDeletions`) are closed to the app by the rules.

### How nearby matching works

1. On sign-in and when Discover opens, the app reads the phone's GPS with
   `expo-location`, rounds it to ~110 m, and saves it with a geohash to
   `locations/{uid}`. Only the owner can read that document.
2. Discover calls the `nearbyProfiles` function with the maximum distance
   (1–150 mi). It runs a geohash range query around the caller's saved
   location and returns profiles sorted by distance, leaving out paused
   people, anyone blocked or unmatched (either way) and anyone hidden after
   reports from 3 different people.
3. Other users only ever receive a rounded distance, never coordinates or
   match notes.
4. Sample profiles fill Discover after the real ones while the user base is
   small.

### One-time setup

1. Create a project at <https://console.firebase.google.com>. Cloud Functions
   needs the pay-as-you-go **Blaze** plan; it has a free tier.
2. **Authentication → Sign-in method:** enable **Email/Password**.
3. **Firestore Database:** create a database (production mode).
4. **Project settings → Your apps:** add a **Web app** and copy its config into
   `artifacts/mobile/.env` (template: `artifacts/mobile/.env.example`).
5. Put your project ID in `.firebaserc`.
6. Copy `functions/.env.example` to `functions/.env` and fill it in
   (`ADS_TEST_MODE=1` while the app plays fake ads; report email settings).
7. Install the CLI and deploy the rules, indexes and functions:

   ```sh
   npm install -g firebase-tools
   firebase login
   npm --prefix functions install
   firebase deploy --only firestore,functions
   ```

### Reviewing reports

Serious reports are emailed right away and every open report is in a daily
8am (New York) email. To review one, open it in the Firebase console under
`reports` and set `outcome` to `no_action` or `action_taken`. That stamps
`reviewedAt` and un-hides the person from Discover once fewer than 3 people
have open reports about them.

### Run the mobile app

```sh
pnpm install
cd artifacts/mobile
npx expo start
```

### Host the web app

```sh
pnpm --filter @workspace/mobile run export:web   # writes artifacts/mobile/dist
firebase deploy --only hosting
```

The app is then live at `https://<project-id>.web.app`.

### Local testing with emulators

```sh
npm --prefix functions run build
firebase emulators:start --only auth,firestore,functions --project demo-finiti
```

Put `ADS_TEST_MODE=1` in `functions/.env.local` so the fake ads grant
rewards in the emulator.
