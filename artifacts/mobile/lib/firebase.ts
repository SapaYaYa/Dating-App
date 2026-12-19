import AsyncStorage from "@react-native-async-storage/async-storage";
import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import {
  browserLocalPersistence,
  getAuth,
  initializeAuth,
  type Auth,
  type Persistence,
} from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getFunctions } from "firebase/functions";
import { Platform } from "react-native";

import { DEMO_MODE } from "@/constants/demo";

/**
 * Firebase web config. These values are not secrets: they identify the
 * Firebase project, and access is enforced by Firestore security rules and
 * Cloud Functions auth checks. Set them in artifacts/mobile/.env
 * (see .env.example).
 */
const firebaseConfig = {
  // Demo mode (browser previews) has no Firebase project and never calls it,
  // but Firebase Auth refuses to start without some API key.
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || (DEMO_MODE ? "demo-mode" : undefined),
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

/** Region the Cloud Functions are deployed to (must match functions/src/index.ts). */
export const FUNCTIONS_REGION = "us-central1";

function createAuth(app: FirebaseApp): Auth {
  if (Platform.OS === "web") {
    return initializeAuth(app, { persistence: browserLocalPersistence });
  }
  // getReactNativePersistence is only exported from the React Native build of
  // firebase/auth (Metro picks it via the "react-native" export condition),
  // so it is missing from the default TypeScript types.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { getReactNativePersistence } = require("firebase/auth") as {
    getReactNativePersistence: (storage: typeof AsyncStorage) => Persistence;
  };
  return initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
}

const isFirstInit = getApps().length === 0;
export const app: FirebaseApp = isFirstInit ? initializeApp(firebaseConfig) : getApp();
// On fast refresh the app already exists and initializeAuth would throw.
export const auth: Auth = isFirstInit ? createAuth(app) : getAuth(app);
export const db = getFirestore(app);
export const functions = getFunctions(app, FUNCTIONS_REGION);

/** Returns the Firebase error code (e.g. "auth/invalid-credential"), or "". */
export function firebaseErrorCode(error: unknown): string {
  if (error && typeof error === "object" && "code" in error) {
    const code = (error as { code: unknown }).code;
    if (typeof code === "string") return code;
  }
  return "";
}
