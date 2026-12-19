import { HttpsError, onCall } from "firebase-functions/v2/https";

import { dataOf, db, PUBLIC, requireUser } from "./common";
import { allowanceRef, getAllowance, getProgress, progressRef } from "./progress";
import { dailyLikesFor, dayKey, isValidTimeZone, levelFor } from "./rewards";

/** Today's likes, level and ad limits. Also saves the phone's time zone. */
export const getLikeAllowance = onCall(PUBLIC, async (request) => {
  const uid = requireUser(request);
  const { timeZone } = dataOf(request);
  if (timeZone !== undefined) {
    if (typeof timeZone !== "string" || !isValidTimeZone(timeZone)) {
      throw new HttpsError("invalid-argument", "Unknown time zone");
    }
    await progressRef(uid).set({ timeZone }, { merge: true });
  }
  return getAllowance(uid);
});

/** Uses one like. In a transaction, so two likes at once can't both take the last one. */
export const spendLike = onCall(PUBLIC, async (request) => {
  const uid = requireUser(request);
  const spent = await db.runTransaction(async (tx) => {
    const progress = await getProgress(uid, tx);
    const today = dayKey(new Date(), progress.timeZone);
    const dailyLikes = dailyLikesFor(levelFor(progress.points));
    const ref = allowanceRef(uid, today);
    const row = (await tx.get(ref)).data() ?? {};
    const used = typeof row.used === "number" ? row.used : 0;
    const extra = typeof row.extra === "number" ? row.extra : 0;
    if (used >= dailyLikes + extra) return false;
    tx.set(ref, { userId: uid, day: today, used: used + 1, extra }, { merge: true });
    return true;
  });
  if (!spent) throw new HttpsError("resource-exhausted", "Out of likes for today");
  return getAllowance(uid);
});
