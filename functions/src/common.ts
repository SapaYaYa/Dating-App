import { initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { setGlobalOptions } from "firebase-functions/v2";
import { HttpsError, type CallableRequest } from "firebase-functions/v2/https";

// Keep in sync with FUNCTIONS_REGION in artifacts/mobile/lib/firebase.ts.
setGlobalOptions({ region: "us-central1", maxInstances: 10 });

initializeApp();
export const db = getFirestore();

/**
 * Options for every function the app calls. Cloud Run must let anyone reach
 * them ("public"); each function then checks the caller's Firebase sign-in
 * itself (requireUser). Without this, deploys only set it on first create.
 */
export const PUBLIC = { invoker: "public" } as const;

/** The signed-in, email-verified caller's uid, or an error the app can show. */
export function requireUser(request: CallableRequest<unknown>): string {
  const uid = request.auth?.uid;
  if (!uid) throw new HttpsError("unauthenticated", "Please sign in again.");
  if (request.auth?.token.email_verified !== true) {
    throw new HttpsError("permission-denied", "Verify your email first.");
  }
  return uid;
}

/** Plain object of the request data, so field checks never hit undefined. */
export function dataOf(request: CallableRequest<unknown>): Record<string, unknown> {
  const d = request.data;
  return d && typeof d === "object" ? (d as Record<string, unknown>) : {};
}
