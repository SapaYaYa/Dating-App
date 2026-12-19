import { httpsCallable } from "firebase/functions";

import type { Profile } from "@/constants/mockData";
import { functions } from "@/lib/firebase";

const KM_PER_MILE = 1.609344;

/** Shape returned by the `nearbyProfiles` Cloud Function (functions/src/index.ts). */
interface NearbyProfileDto {
  id: string;
  name: string;
  age: number | null;
  bio: string;
  photos: string[];
  interests: string[];
  occupation: string;
  matchNote?: string;
  distanceKm: number;
}

interface NearbyRequest {
  radiusKm: number | null;
}

interface NearbyResponse {
  profiles: NearbyProfileDto[];
}

const nearbyProfilesFn = httpsCallable<NearbyRequest, NearbyResponse>(
  functions,
  "nearbyProfiles",
);

/** Real profiles seen this session, so profile/[id] can show them. */
const profileCache = new Map<string, Profile>();

export function getCachedProfile(id: string): Profile | undefined {
  return profileCache.get(id);
}

function toProfile(dto: NearbyProfileDto): Profile {
  const miles = Math.round(dto.distanceKm / KM_PER_MILE);
  return {
    id: dto.id,
    name: dto.name || "Someone new",
    age: dto.age ?? 0,
    distance: `${miles} mi away`,
    occupation: dto.occupation ?? "",
    bio: dto.bio ?? "",
    images: dto.photos ?? [],
    interests: dto.interests ?? [],
    // Not collected for real users yet; the cards hide empty sections.
    spotify: { song: "", artist: "" },
    instagram: { posts: 0, username: "" },
    profileQuestions: [],
    iceBreakers: [],
    verified: false,
    matchNote: dto.matchNote,
  };
}

/**
 * Fetches real profiles near the signed-in user, closest first.
 *
 * @param maxDistanceMiles the Discover filter value; 100+ means "Anywhere".
 */
export async function fetchNearbyProfiles(maxDistanceMiles: number): Promise<Profile[]> {
  const radiusKm = maxDistanceMiles >= 100 ? null : maxDistanceMiles * KM_PER_MILE;
  const { data } = await nearbyProfilesFn({ radiusKm });
  const profiles = data.profiles.map(toProfile);
  for (const p of profiles) profileCache.set(p.id, p);
  return profiles;
}
