import { Timestamp, type Transaction } from "firebase-admin/firestore";

import { db } from "./common";
import {
  DAY_MS,
  FREE_UNDO_LEVEL,
  PLACEMENTS,
  REWARD_RULES,
  dailyLikesFor,
  dayKey,
  levelFor,
  type RewardPlacement,
} from "./rewards";

// Server-only collections (clients can't read or write them; see firestore.rules):
//   progress/{uid}               { points, timeZone }
//   likeAllowances/{uid}_{day}   { userId, day, used, extra }
//   adSessions/{id}              { userId, placement, adsRequired, adsCompleted,
//                                  grantedAt, grantedDay, usedAt, createdAt }
//   adViews/{transactionId}      { sessionId, createdAt }

export interface Progress {
  points: number;
  timeZone: string;
}

export const progressRef = (uid: string) => db.collection("progress").doc(uid);
export const allowanceRef = (uid: string, day: string) =>
  db.collection("likeAllowances").doc(`${uid}_${day}`);

export async function getProgress(uid: string, tx?: Transaction): Promise<Progress> {
  const snap = tx ? await tx.get(progressRef(uid)) : await progressRef(uid).get();
  const d = snap.data() ?? {};
  return {
    points: typeof d.points === "number" ? d.points : 0,
    timeZone: typeof d.timeZone === "string" ? d.timeZone : "UTC",
  };
}

/** Rewards of a placement still available today (or this rolling week). */
export async function rewardsLeft(
  uid: string,
  placement: RewardPlacement,
  today: string,
  tx?: Transaction,
): Promise<number> {
  const rule = REWARD_RULES[placement];
  const base = db
    .collection("adSessions")
    .where("userId", "==", uid)
    .where("placement", "==", placement);
  const query =
    rule.period === "day"
      ? base.where("grantedDay", "==", today)
      : base.where("grantedAt", ">=", Timestamp.fromMillis(Date.now() - 7 * DAY_MS));
  const snap = tx ? await tx.get(query) : await query.get();
  return Math.max(0, rule.limit - snap.size);
}

export interface Allowance {
  likesLeft: number;
  dailyLikes: number;
  extraLikes: number;
  used: number;
  level: number;
  freeUndo: boolean;
  adsLeft: Record<RewardPlacement, number>;
}

export async function getAllowance(uid: string): Promise<Allowance> {
  const progress = await getProgress(uid);
  const today = dayKey(new Date(), progress.timeZone);
  const level = levelFor(progress.points);
  const dailyLikes = dailyLikesFor(level);
  const row = (await allowanceRef(uid, today).get()).data() ?? {};
  const used = typeof row.used === "number" ? row.used : 0;
  const extraLikes = typeof row.extra === "number" ? row.extra : 0;
  const left = await Promise.all(PLACEMENTS.map((p) => rewardsLeft(uid, p, today)));
  return {
    likesLeft: Math.max(0, dailyLikes + extraLikes - used),
    dailyLikes,
    extraLikes,
    used,
    level,
    freeUndo: level >= FREE_UNDO_LEVEL,
    adsLeft: { extraLikes: left[0], undoPass: left[1], citySkip: left[2] },
  };
}
