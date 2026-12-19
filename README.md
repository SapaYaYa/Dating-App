# Dating-App

## Firebase setup

The app runs on Firebase: **Firebase Auth** (email + password), **Cloud
Firestore** (profiles, locations, reports), **Cloud Functions** (nearby
matching) and **Firebase Hosting** (the web build).

### How nearby matching works

1. On sign-in and when Discover opens, the app reads the phone's GPS with
   `expo-location`, rounds it to ~110 m, and saves it with a geohash to
   `locations/{uid}`. Only the owner can read that document (`firestore.rules`).
2. Discover calls the `nearbyProfiles` Cloud Function with the distance from
   the filter slider. The function runs a geohash range query around the
   caller's saved location and returns profiles sorted by distance.
3. Other users only ever receive a rounded `distanceKm`, never coordinates.
4. Mock profiles fill the stack after the real ones while the user base is small.

### One-time setup

1. Create a project at <https://console.firebase.google.com>. Cloud Functions
   needs the pay-as-you-go **Blaze** plan; it has a free tier.
2. **Authentication → Sign-in method:** enable **Email/Password**.
3. **Firestore Database:** create a database (production mode).
4. **Project settings → Your apps:** add a **Web app** and copy its config into
   `artifacts/mobile/.env` (template: `artifacts/mobile/.env.example`).
5. Put your project ID in `.firebaserc` in place of `YOUR_FIREBASE_PROJECT_ID`.
6. Install the CLI and deploy the rules and function:

   ```sh
   npm install -g firebase-tools
   firebase login
   npm --prefix functions install
   firebase deploy --only firestore:rules,functions
   ```

### Host the web app

```sh
pnpm install
pnpm --filter @workspace/mobile run export:web   # writes artifacts/mobile/dist
firebase deploy --only hosting
```

The app is then live at `https://<project-id>.web.app`.

### Run the mobile app

```sh
cd artifacts/mobile
npx expo start
```

### Local testing with emulators

```sh
firebase emulators:start --only auth,firestore,functions --project demo-dating
```
