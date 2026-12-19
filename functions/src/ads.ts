import { randomBytes, randomUUID } from "node:crypto";
import { FieldValue, Timestamp, type DocumentData } from "firebase-admin/firestore";
import { logger } from "firebase-functions";
import { HttpsError, onCall, onRequest } from "firebase-functions/v2/https";

import { verifyAdMobCallback } from "./admobVerifier";
import { dataOf, db, PUBLIC, requireUser } from "./common";
import { allowanceRef, getProgress, rewardsLeft } from "./progress";
import {
  EXTRA_LIKES_PER_AD,
  FREE_UNDO_LEVEL,
  PLACEMENTS,
  REWARD_RULES,
  dayKey,
  levelFor,
  type RewardPlacement,
} from "./rewards";

const sessionRef = (id: string) => db.collection("adSessions").doc(id);

const toClient = (id: string, s: DocumentData) => ({
  id,
  placement: s.placement as RewardPlacement,
  adsRequired: s.adsRequired as number,
  adsCompleted: s.adsCompleted as number,
  granted: s.grantedAt != null,
});

/**
 * Counts one finished ad (once per AdMob transaction ID) and grants the
 * reward when every ad in the session has finished and the limit allows it.
 */
async function recordAdView(sessionId: string, transactionId: string): Promise<DocumentData | null> {
  return db.runTransaction(async (tx) => {
    const viewRef = db.collection("adViews").doc(transactionId);
    const [viewSnap, sessionSnap] = await Promise.all([tx.get(viewRef), tx.get(sessionRef(sessionId))]);
    const session = sessionSnap.data();
    if (!session) return null;
    // A repeated message, or a session already granted: nothing more to do.
    if (viewSnap.exists || session.grantedAt) return session;

    const adsCompleted = (session.adsCompleted as number) + 1;
    let grantedAt: Timestamp | null = null;
    let grantedDay: string | null = null;
    let addExtraLikes: { ref: FirebaseFirestore.DocumentReference; day: string } | null = null;
    if (adsCompleted >= session.adsRequired) {
      const placement = session.placement as RewardPlacement;
      const userId = session.userId as string;
      const progress = await getProgress(userId, tx);
      const today = dayKey(new Date(), progress.timeZone);
      // Re-checked here: several sessions may have been started at once.
      if ((await rewardsLeft(userId, placement, today, tx)) > 0) {
        grantedAt = Timestamp.now();
        grantedDay = today;
        if (placement === "extraLikes") addExtraLikes = { ref: allowanceRef(userId, today), day: today };
      }
    }

    // All reads are done; now the writes.
    tx.create(viewRef, { sessionId, createdAt: FieldValue.serverTimestamp() });
    if (addExtraLikes) {
      tx.set(
        addExtraLikes.ref,
        { userId: session.userId, day: addExtraLikes.day, extra: FieldValue.increment(EXTRA_LIKES_PER_AD) },
        { merge: true },
      );
    }
    const update = { adsCompleted, grantedAt, grantedDay };
    tx.update(sessionRef(sessionId), update);
    return { ...session, ...update };
  });
}

/** Starts a reward: checks the limit, then waits for the ad network to report the ad(s) finished. */
export const createAdSession = onCall(PUBLIC, async (request) => {
  const uid = requireUser(request);
  const { placement } = dataOf(request);
  if (typeof placement !== "string" || !PLACEMENTS.includes(placement as RewardPlacement)) {
    throw new HttpsError("invalid-argument", "Unknown placement");
  }
  const p = placement as RewardPlacement;

  const progress = await getProgress(uid);
  if (p === "undoPass" && levelFor(progress.points) >= FREE_UNDO_LEVEL) {
    throw new HttpsError("failed-precondition", "Undo is free at your level");
  }
  const today = dayKey(new Date(), progress.timeZone);
  if ((await rewardsLeft(uid, p, today)) <= 0) {
    throw new HttpsError(
      "resource-exhausted",
      REWARD_RULES[p].period === "week" ? "Limit reached for this week" : "Limit reached for today",
    );
  }

  const id = randomBytes(16).toString("hex");
  const session = {
    userId: uid,
    placement: p,
    adsRequired: REWARD_RULES[p].adsPerReward,
    adsCompleted: 0,
    grantedAt: null,
    grantedDay: null,
    usedAt: null,
    createdAt: FieldValue.serverTimestamp(),
  };
  await sessionRef(id).create(session);
  return toClient(id, session);
});

export const getAdSession = onCall(PUBLIC, async (request) => {
  const uid = requireUser(request);
  const { sessionId } = dataOf(request);
  const snap = typeof sessionId === "string" && sessionId ? await sessionRef(sessionId).get() : null;
  const session = snap?.data();
  if (!snap || !session || session.userId !== uid) throw new HttpsError("not-found", "Not found");
  return toClient(snap.id, session);
});

/**
 * Test mode only (ADS_TEST_MODE=1 in functions/.env): stands in for AdMob's
 * message while the app plays fake ads. Must be off once real ads ship.
 */
export const completeTestAd = onCall(PUBLIC, async (request) => {
  if (process.env.ADS_TEST_MODE !== "1") throw new HttpsError("not-found", "Not found");
  const uid = requireUser(request);
  const { sessionId } = dataOf(request);
  const snap = typeof sessionId === "string" && sessionId ? await sessionRef(sessionId).get() : null;
  const owned = snap?.data();
  if (!snap || !owned || owned.userId !== uid) throw new HttpsError("not-found", "Not found");
  const session = await recordAdView(snap.id, `test-${randomUUID()}`);
  return toClient(snap.id, session ?? owned);
});

/**
 * AdMob's signed "ad finished" message (server-side verification). Called by
 * AdMob, not the app, so it has no sign-in; the signature is the check.
 * Set this function's URL as the SSV callback in the AdMob console.
 */
export const admobCallback = onRequest(PUBLIC, async (req, res) => {
  const rawQuery = req.originalUrl.split("?")[1] ?? "";
  // An empty request is AdMob's "verify URL" check in its console.
  if (rawQuery === "") {
    res.status(200).end();
    return;
  }
  const params = await verifyAdMobCallback(rawQuery);
  if (!params) {
    res.status(403).json({ error: "Invalid signature" });
    return;
  }

  const sessionId = params.get("custom_data") ?? "";
  const userId = params.get("user_id") ?? "";
  const transactionId = params.get("transaction_id") ?? "";
  const session = sessionId ? (await sessionRef(sessionId).get()).data() : undefined;
  // Signed by AdMob but not for a session of this person: acknowledge so
  // AdMob stops retrying, and grant nothing.
  if (!session || session.userId !== userId || !transactionId) {
    logger.warn("AdMob callback did not match a session", { sessionFound: !!session });
    res.status(200).end();
    return;
  }

  await recordAdView(sessionId, transactionId);
  res.status(200).end();
});
