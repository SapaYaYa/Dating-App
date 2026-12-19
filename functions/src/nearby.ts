import type { DocumentSnapshot } from "firebase-admin/firestore";
import { HttpsError, onCall } from "firebase-functions/v2/https";
import { distanceBetween, geohashQueryBounds, type Geopoint } from "geofire-common";

import { dataOf, db, PUBLIC, requireUser } from "./common";

/** Most profiles returned per request. */
const MAX_RESULTS = 100;
/** Largest radius a client may ask for (the slider tops out at 150 mi / 240 km). */
const MAX_RADIUS_KM = 250;

interface NearbyProfile {
  id: string;
  name: string;
  age: number | null;
  bio: string;
  photos: string[];
  interests: string[];
  occupation: string;
  homeCity: string;
  prompts: { question: string; answer: string }[];
  basics?: Record<string, unknown>;
  /** Whole kilometres, rounded server-side. Raw coordinates never leave the server. */
  distanceKm: number;
}

interface Candidate {
  uid: string;
  distanceKm: number;
}

function readPoint(snap: DocumentSnapshot): Geopoint | null {
  const lat = snap.get("latitude");
  const lng = snap.get("longitude");
  return typeof lat === "number" && typeof lng === "number" ? [lat, lng] : null;
}

const strings = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];

/** Everyone the caller must not see: blocked or unmatched, either way. */
async function hiddenFor(uid: string): Promise<Set<string>> {
  const [blocked, blockedBy, unmatched, unmatchedBy] = await Promise.all([
    db.collection("blocks").where("blockerId", "==", uid).get(),
    db.collection("blocks").where("blockedProfileId", "==", uid).get(),
    db.collection("unmatches").where("userId", "==", uid).get(),
    db.collection("unmatches").where("unmatchedProfileId", "==", uid).get(),
  ]);
  return new Set([
    ...blocked.docs.map((d) => d.get("blockedProfileId") as string),
    ...blockedBy.docs.map((d) => d.get("blockerId") as string),
    ...unmatched.docs.map((d) => d.get("unmatchedProfileId") as string),
    ...unmatchedBy.docs.map((d) => d.get("userId") as string),
  ]);
}

/**
 * Returns profiles near the caller, closest first.
 *
 * The caller's position comes from their private `locations/{uid}` doc
 * (written by the app), never from the request, so one account can't probe
 * distances from arbitrary points. Paused people, people auto-hidden after
 * reports, and anyone blocked or unmatched (either way) are left out.
 * Match notes are never included: only matches ever receive them.
 */
export const nearbyProfiles = onCall(PUBLIC, async (request) => {
  const uid = requireUser(request);

  const rawRadius = dataOf(request).radiusKm;
  if (typeof rawRadius !== "number" || !Number.isFinite(rawRadius) || rawRadius <= 0) {
    throw new HttpsError("invalid-argument", "radiusKm must be a positive number.");
  }
  const radiusKm = Math.min(rawRadius, MAX_RADIUS_KM);

  const mySnap = await db.collection("locations").doc(uid).get();
  const center = mySnap.exists ? readPoint(mySnap) : null;
  if (!center) {
    throw new HttpsError("failed-precondition", "Share your location to see people nearby.");
  }

  // 1. Candidate locations. Geohash range queries cover a square around the
  // center; the exact distance check below trims it to a circle.
  const bounds = geohashQueryBounds(center, radiusKm * 1000);
  const [snaps, hidden] = await Promise.all([
    Promise.all(
      bounds.map(([start, end]) =>
        db.collection("locations").orderBy("geohash").startAt(start).endAt(end).get(),
      ),
    ),
    hiddenFor(uid),
  ]);

  // 2. Exact distance filter, dedupe, sort.
  const seen = new Set<string>([uid, ...hidden]);
  const candidates: Candidate[] = [];
  for (const snap of snaps) {
    for (const doc of snap.docs) {
      if (seen.has(doc.id)) continue;
      seen.add(doc.id);
      const point = readPoint(doc);
      if (!point) continue;
      const distanceKm = distanceBetween(center, point);
      if (distanceKm <= radiusKm) candidates.push({ uid: doc.id, distanceKm });
    }
  }
  candidates.sort((a, b) => a.distanceKm - b.distanceKm);
  // Read a few extra so paused or hidden people don't shrink the page much.
  const top = candidates.slice(0, MAX_RESULTS * 2);
  if (top.length === 0) return { profiles: [] as NearbyProfile[] };

  // 3. Public profile fields and moderation state (getAll keeps the order).
  const [profileSnaps, moderationSnaps] = await Promise.all([
    db.getAll(...top.map((c) => db.collection("profiles").doc(c.uid)), {
      fieldMask: [
        "name", "age", "bio", "photos", "interests", "occupation",
        "homeCity", "prompts", "basics", "paused",
      ],
    }),
    db.getAll(...top.map((c) => db.collection("moderation").doc(c.uid)), { fieldMask: ["hidden"] }),
  ]);

  const profiles: NearbyProfile[] = [];
  profileSnaps.forEach((snap, i) => {
    if (profiles.length >= MAX_RESULTS) return;
    if (!snap.exists) return; // location without a profile (e.g. half-finished signup)
    if (moderationSnaps[i].get("hidden") === true) return;
    const d = snap.data() ?? {};
    if (d.paused === true) return;
    profiles.push({
      id: snap.id,
      name: typeof d.name === "string" ? d.name : "",
      age: typeof d.age === "number" ? d.age : null,
      bio: typeof d.bio === "string" ? d.bio : "",
      photos: strings(d.photos),
      interests: strings(d.interests),
      occupation: typeof d.occupation === "string" ? d.occupation : "",
      homeCity: typeof d.homeCity === "string" ? d.homeCity : "",
      prompts: Array.isArray(d.prompts)
        ? d.prompts
            .filter((p: unknown) => p && typeof p === "object")
            .map((p: { question?: unknown; answer?: unknown }) => ({
              question: typeof p.question === "string" ? p.question : "",
              answer: typeof p.answer === "string" ? p.answer : "",
            }))
        : [],
      ...(d.basics && typeof d.basics === "object" ? { basics: d.basics } : {}),
      distanceKm: Math.round(top[i].distanceKm),
    });
  });

  return { profiles };
});
