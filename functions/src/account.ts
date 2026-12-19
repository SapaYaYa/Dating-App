import { getAuth } from "firebase-admin/auth";
import { FieldValue, type Query } from "firebase-admin/firestore";
import { getStorage } from "firebase-admin/storage";
import { logger } from "firebase-functions";
import { HttpsError, onCall } from "firebase-functions/v2/https";

import { dataOf, db, PUBLIC } from "./common";

/** Optional answer to "Why are you leaving?" (matches the app's DeleteReason). */
const DELETE_REASONS = new Set([
  "met_on_finiti",
  "met_elsewhere",
  "taking_break",
  "not_enough_people",
  "not_for_me",
  "other",
]);

async function deleteQuery(query: Query): Promise<number> {
  let deleted = 0;
  for (;;) {
    const snap = await query.limit(400).get();
    if (snap.empty) return deleted;
    const batch = db.batch();
    for (const doc of snap.docs) batch.delete(doc.ref);
    await batch.commit();
    deleted += snap.size;
  }
}

/**
 * Deletes the caller's account: their Firestore data, photos and finally the
 * sign-in account. Every step is idempotent, so a retry after a failure
 * finishes the job. Reports (made by or about this person) stay for safety.
 * Doesn't require a verified email, so half-finished sign-ups can leave too.
 */
export const deleteAccount = onCall(PUBLIC, async (request) => {
  const uid = request.auth?.uid;
  if (!uid) throw new HttpsError("unauthenticated", "Please sign in again.");
  const { reason } = dataOf(request);
  if (reason !== undefined && (typeof reason !== "string" || !DELETE_REASONS.has(reason))) {
    throw new HttpsError("invalid-argument", "Unknown reason");
  }

  const sessions = await db.collection("adSessions").where("userId", "==", uid).get();
  for (const s of sessions.docs) {
    await deleteQuery(db.collection("adViews").where("sessionId", "==", s.id));
  }
  await Promise.all([
    deleteQuery(db.collection("adSessions").where("userId", "==", uid)),
    deleteQuery(db.collection("likeAllowances").where("userId", "==", uid)),
    deleteQuery(db.collection("blocks").where("blockerId", "==", uid)),
    deleteQuery(db.collection("blocks").where("blockedProfileId", "==", uid)),
    deleteQuery(db.collection("unmatches").where("userId", "==", uid)),
    deleteQuery(db.collection("unmatches").where("unmatchedProfileId", "==", uid)),
    db.collection("progress").doc(uid).delete(),
    db.collection("browseCities").doc(uid).delete(),
    db.collection("notificationSettings").doc(uid).delete(),
    db.collection("locations").doc(uid).delete(),
    db.collection("moderation").doc(uid).delete(),
  ]);

  // The profile goes last of the data; record the reason once, on the call
  // that actually removed it.
  const profileRef = db.collection("profiles").doc(uid);
  const removed = await db.runTransaction(async (tx) => {
    const snap = await tx.get(profileRef);
    if (!snap.exists) return false;
    tx.delete(profileRef);
    if (reason) {
      tx.create(db.collection("accountDeletions").doc(), {
        reason,
        deletedAt: FieldValue.serverTimestamp(),
      });
    }
    return true;
  });

  // Photos uploaded to Cloud Storage, if any.
  try {
    await getStorage().bucket().deleteFiles({ prefix: `users/${uid}/` });
  } catch (err) {
    logger.warn("Deleting photos failed or Storage is not set up", { uid, err: String(err) });
  }

  // Last: the sign-in account. If this fails, the app retries the call.
  try {
    await getAuth().deleteUser(uid);
  } catch (err) {
    if ((err as { code?: string }).code !== "auth/user-not-found") {
      logger.error("Deleting the sign-in account failed", { uid, err: String(err) });
      throw new HttpsError(
        "internal",
        "Your data was deleted, but removing your sign-in failed. Please try again.",
      );
    }
  }
  return { ok: true, removedProfile: removed };
});
