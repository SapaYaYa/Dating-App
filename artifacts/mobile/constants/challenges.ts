// Levels and their rewards (docs/CHALLENGES_PLAN.md). Levels describe what
// kind of partner you are.
export const LEVELS = [
  { name: "Listener", xp: 0 },
  { name: "Confidant", xp: 250 },
  { name: "Companion", xp: 750 },
  { name: "Partner", xp: 1300, unlock: { icon: "rotate-ccw", title: "Free undo unlocked", body: "Bring back someone you passed on by mistake." } },
  { name: "Soulmate", xp: 2000, unlock: { icon: "zap", title: "6th daily like and Priority", body: "One more like every day, and your profile is shown first." } },
] as const;

/** 1-based level for an XP total. */
export function levelFor(xp: number): number {
  return LEVELS.filter((l) => xp >= l.xp).length;
}

export function levelInfo(level: number) {
  return LEVELS[Math.min(Math.max(level, 1), LEVELS.length) - 1];
}

/** The level that unlocks the 6th daily like. */
export const SIXTH_LIKE_LEVEL = 5;
