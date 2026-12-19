import { Timestamp, type DocumentData } from "firebase-admin/firestore";
import { HttpsError, onCall } from "firebase-functions/v2/https";

import { dataOf, db, PUBLIC, requireUser } from "./common";
import { getProgress, rewardsLeft } from "./progress";
import { BROWSE_CITY_CHANGE_DAYS, DAY_MS, dayKey } from "./rewards";

// browseCities/{uid}: { city, lastCity, changedAt } (server-only).
const cityRef = (uid: string) => db.collection("browseCities").doc(uid);

function nextChangeAt(row: DocumentData | undefined, now = Date.now()): Date | null {
  const changedAt = row?.changedAt as Timestamp | undefined;
  if (!changedAt) return null;
  const next = changedAt.toMillis() + BROWSE_CITY_CHANGE_DAYS * DAY_MS;
  return next > now ? new Date(next) : null;
}

async function toClient(uid: string, row: DocumentData | undefined) {
  const progress = await getProgress(uid);
  return {
    city: (row?.city as string | null) ?? null,
    lastCity: (row?.lastCity as string | null) ?? null,
    changedAt: (row?.changedAt as Timestamp | undefined)?.toDate().toISOString() ?? null,
    nextChangeAt: nextChangeAt(row)?.toISOString() ?? null,
    citySkipsLeft: await rewardsLeft(uid, "citySkip", dayKey(new Date(), progress.timeZone)),
  };
}

export const getBrowseCity = onCall(PUBLIC, async (request) => {
  const uid = requireUser(request);
  return toClient(uid, (await cityRef(uid).get()).data());
});

/**
 * Browse another city in Discover. A new city once a week; a granted
 * city-skip ad session (`skipSessionId`) lets one change through early.
 */
export const setBrowseCity = onCall(PUBLIC, async (request) => {
  const uid = requireUser(request);
  const { city, skipSessionId } = dataOf(request);
  if (city !== null && (typeof city !== "string" || city.trim() === "" || city.length > 100)) {
    throw new HttpsError("invalid-argument", "city must be a city name or null");
  }
  if (skipSessionId !== undefined && typeof skipSessionId !== "string") {
    throw new HttpsError("invalid-argument", "skipSessionId must be a string");
  }

  const saved = await db.runTransaction(async (tx) => {
    const row = (await tx.get(cityRef(uid))).data();

    // Back to their own area, or the same city again: always allowed, and
    // doesn't restart the week.
    if (city === null || city === row?.lastCity) {
      const next = { ...row, city };
      tx.set(cityRef(uid), { city }, { merge: true });
      return next;
    }

    const lockedUntil = nextChangeAt(row);
    if (lockedUntil) {
      if (!skipSessionId) {
        throw new HttpsError(
          "failed-precondition",
          `You can browse a new city again on ${lockedUntil.toISOString()}`,
        );
      }
      // Use up a granted city-skip reward; it works once.
      const skipRef = db.collection("adSessions").doc(skipSessionId);
      const skip = (await tx.get(skipRef)).data();
      if (
        !skip ||
        skip.userId !== uid ||
        skip.placement !== "citySkip" ||
        skip.grantedAt == null ||
        skip.usedAt != null
      ) {
        throw new HttpsError("failed-precondition", "That city skip isn't available");
      }
      tx.update(skipRef, { usedAt: Timestamp.now() });
    }

    const next = { city, lastCity: city, changedAt: Timestamp.now() };
    tx.set(cityRef(uid), next);
    return next;
  });
  return toClient(uid, saved);
});
