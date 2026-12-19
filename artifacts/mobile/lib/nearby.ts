import { httpsCallable } from "firebase/functions";

import type { Profile } from "@/constants/mockData";
import type { ProfileBasics } from "@/constants/profileFields";
import type { PromptAnswer } from "@/constants/prompts";
import { functions } from "@/lib/firebase";
import { KM_PER_MILE } from "@/utils/units";

/** Shape returned by the `nearbyProfiles` Cloud Function (functions/src/nearby.ts). */
interface NearbyProfileDto {
  id: string;
  name: string;
  age: number | null;
  bio: string;
  photos: string[];
  interests: string[];
  occupation: string;
  homeCity: string;
  prompts: PromptAnswer[];
  basics?: ProfileBasics;
  distanceKm: number;
}

interface NearbyRequest {
  radiusKm: number;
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
    homeCity: dto.homeCity ?? "",
    age: dto.age ?? 0,
    // Stored in miles like the sample profiles; shown in the user's unit.
    distance: `${miles} mi away`,
    occupation: dto.occupation ?? "",
    bio: dto.bio ?? "",
    images: dto.photos ?? [],
    interests: dto.interests ?? [],
    prompts: dto.prompts ?? [],
    basics: dto.basics,
    verified: false,
  };
}

/**
 * Fetches real profiles near the signed-in user, closest first.
 *
 * @param maxDistanceMiles the Discover maximum distance (1-150 mi).
 */
export async function fetchNearbyProfiles(maxDistanceMiles: number): Promise<Profile[]> {
  const { data } = await nearbyProfilesFn({ radiusKm: maxDistanceMiles * KM_PER_MILE });
  const profiles = data.profiles.map(toProfile);
  for (const p of profiles) profileCache.set(p.id, p);
  return profiles;
}
