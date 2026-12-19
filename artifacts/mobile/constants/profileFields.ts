// Limits and options for the editable parts of a profile, shared by
// sign-up, Edit Profile and the Discover filters.
export const BIO_MAX = 150;

export const INTERESTS_MAX = 5;

/** Interests people pick from; the Discover interests filter uses the same list. */
export const INTEREST_OPTIONS = [
  "Travel", "Coffee", "Music", "Cooking", "Yoga", "Hiking", "Art", "Photography",
  "Fitness", "Reading", "Gaming", "Film", "Dancing", "Outdoors", "Fashion", "Wine",
];

/**
 * A person's Basics answers, keyed by question (see components/BasicsEditor).
 * Every question is optional; a skipped one is left out. Smoking entries are
 * "Kind:How often", or "None" for "I don't smoke".
 */
export type ProfileBasics = Partial<Record<string, string[]>>;

type FeatherName = "heart" | "book-open" | "arrow-up" | "sun" | "globe";

/** The Basics card on a profile: a few rows with icons, then short pills. */
export function basicsDisplay(b: ProfileBasics | undefined): {
  rows: { icon: FeatherName; text: string }[];
  pills: string[];
} {
  if (!b) return { rows: [], pills: [] };
  const one = (k: string) => b[k]?.[0];
  const list = (k: string) => b[k] ?? [];
  const rows: { icon: FeatherName; text: string }[] = [];
  if (list("goal").length) rows.push({ icon: "heart", text: `Looking for ${joinAnd(list("goal").map(lowerFirst))}` });
  if (one("education")) rows.push({ icon: "book-open", text: one("education")! });
  if (one("height")) rows.push({ icon: "arrow-up", text: one("height")! });
  const religion = one("religion");
  if (religion && religion !== "Prefer not to say") rows.push({ icon: "sun", text: religion });
  const ethnicity = list("ethnicity").filter((e) => e !== "Prefer not to say");
  if (ethnicity.length) rows.push({ icon: "globe", text: ethnicity.join(", ") });

  const pills: string[] = [];
  list("family").forEach((v) => pills.push(v));
  list("kids").filter((v) => v !== "Prefer not to say").forEach((v) => pills.push(v));
  const drinking = one("drinking");
  if (drinking) pills.push(drinking === "Never" ? "Doesn't drink" : drinking === "Sober" ? "Sober" : `Drinks ${drinking.toLowerCase()}`);
  list("smoking").forEach((v) => {
    if (v === "None") return pills.push("Doesn't smoke");
    const [kind, freq = ""] = v.split(":");
    const f = freq.toLowerCase();
    pills.push(kind === "Vaping" ? `Vapes ${f}` : `Smokes ${kind.toLowerCase()} ${f}`.trim());
  });
  const fitness = one("fitness");
  if (fitness) pills.push(fitness === "Never" ? "Doesn't work out" : `Works out ${fitness.toLowerCase()}`);
  for (const k of ["pets", "diet", "personality", "comm"]) list(k).forEach((v) => pills.push(v));
  const conflict = one("conflict");
  if (conflict) pills.push(conflict);
  return { rows, pills };
}

function lowerFirst(s: string) {
  return s.charAt(0).toLowerCase() + s.slice(1);
}

function joinAnd(items: string[]) {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} or ${items[items.length - 1]}`;
}
