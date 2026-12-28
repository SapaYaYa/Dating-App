import { PHOTO_VERIFICATION_ENABLED } from "@/constants/verification";

/**
 * Filters are unlimited, but only this many counted dealbreakers can be
 * marked, so nobody filters everyone away. See docs/OPEN_ITEMS.md.
 */
export const DEALBREAKER_LIMIT = 4;

/** The four smoking types each have their own box but count as one. */
const SMOKING_KEYS = ["smokingMarijuana", "smokingCigarettes", "smokingHookah", "smokingVaping"];

/** Dealbreakers that count toward the limit. Any key not here never counts. */
const COUNTED_LABELS: Record<string, string> = {
  heightRange: "Height",
  bodyType: "Body type",
  tattoos: "Tattoos",
  piercings: "Piercings",
  datingGoals: "What they're looking for",
  intimacyPreferences: "Intimacy preferences",
  smoking: "Smoking",
  drinking: "Drinking",
  fitness: "Fitness",
  diet: "Eating habits",
  personalityType: "Personality type",
  zodiac: "Zodiac sign",
  politicalViews: "Political views",
  communicationStyle: "Communication style",
  conflictResolution: "Conflict resolution",
  householdChores: "Household chores",
  pets: "Pets",
  educationLevel: "Education level",
  interests: "Interests",
  activeRecently: "Active in last 7 days",
  ...(PHOTO_VERIFICATION_ENABLED ? { verifiedOnly: "Verified profiles only" } : {}),
};

const groupOf = (key: string) => (SMOKING_KEYS.includes(key) ? "smoking" : key);

export const dealbreakerLabel = (key: string) => COUNTED_LABELS[groupOf(key)] ?? key;

/** The counted dealbreakers in use, with all smoking types as one entry. */
export function countedDealbreakers(dealbreakers: readonly string[]): string[] {
  return [...new Set(dealbreakers.map(groupOf))].filter((group) => group in COUNTED_LABELS);
}

export function canAddDealbreaker(dealbreakers: readonly string[], key: string): boolean {
  const group = groupOf(key);
  const counted = countedDealbreakers(dealbreakers);
  return !(group in COUNTED_LABELS) || counted.includes(group) || counted.length < DEALBREAKER_LIMIT;
}

/** Takes one counted dealbreaker out (every smoking type for "smoking") and adds another. */
export function swapDealbreaker(dealbreakers: readonly string[], out: string, add: string): string[] {
  return [...dealbreakers.filter((key) => groupOf(key) !== out), add];
}

/** Keeps the first four counted dealbreakers of filters saved before the limit. */
export function limitDealbreakers(dealbreakers: readonly string[]): string[] {
  const allowed = countedDealbreakers(dealbreakers).slice(0, DEALBREAKER_LIMIT);
  return dealbreakers.filter((key) => !(groupOf(key) in COUNTED_LABELS) || allowed.includes(groupOf(key)));
}
