// The app's calls to its backend, all on Firebase. Server-owned features
// (likes, ads, browse city) go through Cloud Functions in functions/src;
// simple per-user records (blocks, unmatches, notification settings) are
// written straight to Firestore, guarded by firestore.rules.
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { httpsCallable } from "firebase/functions";

import type { RewardPlacement } from "@/constants/ads";
import { auth, db, functions } from "@/lib/firebase";

function call<Req, Res>(name: string) {
  const fn = httpsCallable<Req, Res>(functions, name);
  return async (data: Req): Promise<Res> => (await fn(data)).data;
}

function myUid(): string {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error("Not signed in");
  return uid;
}

// ---- Likes (functions/src/likes.ts) ----

export interface LikeAllowance {
  likesLeft: number;
  dailyLikes: number;
  extraLikes: number;
  used: number;
  level: number;
  freeUndo: boolean;
  adsLeft: Record<RewardPlacement, number>;
}

const getLikeAllowanceFn = call<{ timeZone?: string }, LikeAllowance>("getLikeAllowance");
const spendLikeFn = call<Record<string, never>, LikeAllowance>("spendLike");

/** Today's likes, level and ad limits; also saves the phone's time zone. */
export const getLikeAllowance = (params?: { timeZone?: string }) => getLikeAllowanceFn(params ?? {});
/** Uses one like; rejects when there are none left today. */
export const spendLike = () => spendLikeFn({});

// ---- Rewarded ads (functions/src/ads.ts) ----

export interface AdSession {
  id: string;
  placement: RewardPlacement;
  adsRequired: number;
  adsCompleted: number;
  granted: boolean;
}

export const createAdSession = call<{ placement: RewardPlacement }, AdSession>("createAdSession");
const getAdSessionFn = call<{ sessionId: string }, AdSession>("getAdSession");
const completeTestAdFn = call<{ sessionId: string }, AdSession>("completeTestAd");
export const getAdSession = (sessionId: string) => getAdSessionFn({ sessionId });
/** Stands in for AdMob's message while the app plays fake ads (needs ADS_TEST_MODE=1). */
export const completeTestAd = (sessionId: string) => completeTestAdFn({ sessionId });

// ---- Browse another city (functions/src/browseCity.ts) ----

export interface BrowseCity {
  city: string | null;
  lastCity: string | null;
  changedAt: string | null;
  nextChangeAt: string | null;
  citySkipsLeft: number;
}

const getBrowseCityFn = call<Record<string, never>, BrowseCity>("getBrowseCity");
export const getBrowseCity = () => getBrowseCityFn({});
export const setBrowseCity = call<{ city: string | null; skipSessionId?: string }, BrowseCity>(
  "setBrowseCity",
);

// ---- Blocks and unmatches (Firestore: blocks/{me}_{them}, unmatches/{me}_{them}) ----

export async function blockProfile({ profileId }: { profileId: string }): Promise<void> {
  const uid = myUid();
  await setDoc(doc(db, "blocks", `${uid}_${profileId}`), {
    blockerId: uid,
    blockedProfileId: profileId,
    createdAt: serverTimestamp(),
  });
}

export async function unmatchProfile({ profileId }: { profileId: string }): Promise<void> {
  const uid = myUid();
  await setDoc(doc(db, "unmatches", `${uid}_${profileId}`), {
    userId: uid,
    unmatchedProfileId: profileId,
    createdAt: serverTimestamp(),
  });
}

// ---- Notification settings (Firestore: notificationSettings/{uid}) ----

export interface NotificationSettings {
  matches: boolean;
  messages: boolean;
  pebbles: boolean;
  slowReply: boolean;
}

const ALL_ON: NotificationSettings = { matches: true, messages: true, pebbles: true, slowReply: true };

export async function getNotificationSettings(): Promise<NotificationSettings> {
  const snap = await getDoc(doc(db, "notificationSettings", myUid()));
  const d = snap.data();
  if (!d) return ALL_ON;
  const pick = (k: keyof NotificationSettings) => (typeof d[k] === "boolean" ? (d[k] as boolean) : true);
  return { matches: pick("matches"), messages: pick("messages"), pebbles: pick("pebbles"), slowReply: pick("slowReply") };
}

export async function setNotificationSettings(settings: NotificationSettings): Promise<NotificationSettings> {
  const { matches, messages, pebbles, slowReply } = settings;
  await setDoc(doc(db, "notificationSettings", myUid()), {
    matches,
    messages,
    pebbles,
    slowReply,
    updatedAt: serverTimestamp(),
  });
  return { matches, messages, pebbles, slowReply };
}
