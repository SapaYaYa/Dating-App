# Workspace

## Overview

pnpm workspace monorepo using TypeScript. The app is `artifacts/mobile`
(Expo); its whole backend is Firebase (see README.md). There are no other
servers.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **App**: Expo (React Native), `artifacts/mobile`
- **Backend**: Firebase Auth, Cloud Firestore (`firestore.rules`), Cloud
  Functions (`functions/`, its own npm package)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm --filter @workspace/mobile run dev` — run the app (Replit)
- `npm --prefix functions run build` — build the Cloud Functions
- `firebase emulators:start --only auth,firestore,functions --project demo-finiti` — local backend
- `firebase deploy --only firestore,functions` — deploy rules, indexes and functions
