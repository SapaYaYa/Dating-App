import { initializeApp } from "firebase-admin/app";
import { getFirestore, type DocumentSnapshot } from "firebase-admin/firestore";
import { setGlobalOptions } from "firebase-functions/v2";
import { HttpsError, onCall } from "firebase-functions/v2/https";
import { distanceBetween, geohashQueryBounds, type Geopoint } from "geofire-common";

// Keep in sync with FUNCTIONS_REGION in artifacts/mobile/lib/firebase.ts.
setGlobalOptions({ region: "us-central1", maxInstances: 10 });

initializeApp();
const db = getFirestore();

/** Most profiles returned per request. */
const MAX_RESULTS = 100;
/** Largest radius a client may ask for (the slider tops out at 100 mi). */
const MAX_RADIUS_KM = 500;
/** For "Anywhere", how many recently active users to consider. */
const ANYWHERE_SCAN_LIMIT = 500;

interface NearbyRequest {
  /** Search radius in kilometres, or null for "Anywhere". */
  radiusKm?: number | null;
}

interface NearbyProfile {
  id: string;
  name: string;
  age: number | null;
  bio: string;
  photos: string[];
  interests: string[];
  occupation: string;
  matchNote?: string;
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

/**
 * Returns profiles near the caller, closest first.
 *
 * The caller's position comes from their private `locations/{uid}` doc
 * (written by the app), never from the request, so one account can't probe
 * distances from arbitrary points.
 */
export const nearbyProfiles = onCall<NearbyRequest>(async (request) => {
  const uid = request.auth?.uid;
  if (!uid) {
    throw new HttpsError("unauthenticated", "Sign in to see people nearby.");
  }
  if (request.auth?.token.email_verified !== true) {
    throw new HttpsError("permission-denied", "Verify your email to see people nearby.");
  }

  const rawRadius = request.data?.radiusKm;
  if (rawRadius != null && (typeof rawRadius !== "number" || !Number.isFinite(rawRadius) || rawRadius <= 0)) {
    throw new HttpsError("invalid-argument", "radiusKm must be a positive number or null.");
  }
  const radiusKm = rawRadius == null ? null : Math.min(rawRadius, MAX_RADIUS_KM);

  const mySnap = await db.collection("locations").doc(uid).get();
  const center = mySnap.exists ? readPoint(mySnap) : null;
  if (!center) {
    throw new HttpsError("failed-precondition", "Share your location to see people nearby.");
  }

  // 1. Find candidate locations.
  const locationDocs: DocumentSnapshot[] = [];
  if (radiusKm == null) {
    const snap = await db
      .collection("locations")
      .orderBy("updatedAt", "desc")
      .limit(ANYWHERE_SCAN_LIMIT)
      .get();
    locationDocs.push(...snap.docs);
  } else {
    // Geohash range queries cover a square around the center; the exact
    // distance check below trims it to a circle.
    const bounds = geohashQueryBounds(center, radiusKm * 1000);
    const snaps = await Promise.all(
      bounds.map(([start, end]) =>
        db.collection("locations").orderBy("geohash").startAt(start).endAt(end).get(),
      ),
    );
    for (const snap of snaps) locationDocs.push(...snap.docs);
  }

  // 2. Exact distance filter, dedupe, sort, cap.
  const seen = new Set<string>([uid]);
  const candidates: Candidate[] = [];
  for (const doc of locationDocs) {
    if (seen.has(doc.id)) continue;
    seen.add(doc.id);
    const point = readPoint(doc);
    if (!point) continue;
    const distanceKm = distanceBetween(center, point);
    if (radiusKm != null && distanceKm > radiusKm) continue;
    candidates.push({ uid: doc.id, distanceKm });
  }
  candidates.sort((a, b) => a.distanceKm - b.distanceKm);
  const top = candidates.slice(0, MAX_RESULTS);
  if (top.length === 0) return { profiles: [] as NearbyProfile[] };

  // 3. Load the public profile fields (getAll keeps the input order).
  const profileSnaps = await db.getAll(
    ...top.map((c) => db.collection("profiles").doc(c.uid)),
    { fieldMask: ["name", "age", "bio", "photos", "interests", "occupation", "matchNote"] },
  );

  const profiles: NearbyProfile[] = [];
  profileSnaps.forEach((snap, i) => {
    if (!snap.exists) return; // location without a profile (e.g. half-finished signup)
    const d = snap.data() ?? {};
    profiles.push({
      id: snap.id,
      name: typeof d.name === "string" ? d.name : "",
      age: typeof d.age === "number" ? d.age : null,
      bio: typeof d.bio === "string" ? d.bio : "",
      photos: Array.isArray(d.photos) ? d.photos.filter((p: unknown) => typeof p === "string") : [],
      interests: Array.isArray(d.interests) ? d.interests.filter((p: unknown) => typeof p === "string") : [],
      occupation: typeof d.occupation === "string" ? d.occupation : "",
      ...(typeof d.matchNote === "string" ? { matchNote: d.matchNote } : {}),
      distanceKm: Math.round(top[i].distanceKm),
    });
  });

  return { profiles };
});
