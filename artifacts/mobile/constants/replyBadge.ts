// Profile badges. Two negative badges about replying, and four positive ones.
// Nothing here uses percentages, and nothing uses other people's ratings.

export type NegativeBadge = "slowToReply" | "oftenNoReply";
export type PositiveBadge = "quickReplier" | "alwaysReplies" | "keepsItGoing" | "greatChat";
export type ProfileBadge = NegativeBadge | PositiveBadge;

export const NEGATIVE_BADGES: NegativeBadge[] = ["oftenNoReply", "slowToReply"];
export const POSITIVE_BADGES: PositiveBadge[] = ["quickReplier", "alwaysReplies", "keepsItGoing", "greatChat"];

export const BADGE_LABELS: Record<ProfileBadge, string> = {
  slowToReply: "Slow to reply",
  oftenNoReply: "Often doesn't reply",
  quickReplier: "Quick replier",
  alwaysReplies: "Always replies",
  keepsItGoing: "Keeps it going",
  greatChat: "Great Chat",
};

// "Slow to reply": of the user's last LAST_REPLIES replies (only replies from
// the last WINDOW_DAYS count), BADGE_MIN_LATE or more came LATE_AFTER_DAYS or
// more after the message they answered. Needs at least MIN_REPLIES to judge.
export const SLOW_REPLY_RULE = {
  LAST_REPLIES: 10,
  WINDOW_DAYS: 60,
  MIN_REPLIES: 5,
  LATE_AFTER_DAYS: 3,
  BADGE_MIN_LATE: 5,
} as const;

// "Often doesn't reply": a chat counts when the other person's last message
// has waited WAITED_DAYS or more with no reply, and the user hasn't unmatched
// or reported them. BADGE_MIN_CHATS such chats give the badge. The warning
// message shows once WARNING_MIN_WAITING matches have waited
// WARNING_AFTER_DAYS or more.
export const NO_REPLY_RULE = {
  WAITED_DAYS: 7,
  BADGE_MIN_CHATS: 3,
  WARNING_AFTER_DAYS: 3,
  WARNING_MIN_WAITING: 3,
} as const;

// While an account is paused, reply clocks stop and badges can't change.

export interface ReplyStats {
  /** How many of the user's last replies count (up to LAST_REPLIES). */
  recentReplies: number;
  /** Of those, how many came LATE_AFTER_DAYS or more after the message. */
  lateReplies: number;
  /** Days each waiting match has waited for a reply. */
  waitingDays: number[];
}

export function hasSlowToReply({ recentReplies, lateReplies }: ReplyStats): boolean {
  return (
    recentReplies >= SLOW_REPLY_RULE.MIN_REPLIES &&
    lateReplies >= SLOW_REPLY_RULE.BADGE_MIN_LATE
  );
}

export function chatsWaitingOverWeek(stats: ReplyStats): number {
  return stats.waitingDays.filter((d) => d >= NO_REPLY_RULE.WAITED_DAYS).length;
}

export function hasOftenNoReply(stats: ReplyStats): boolean {
  return chatsWaitingOverWeek(stats) >= NO_REPLY_RULE.BADGE_MIN_CHATS;
}

export function getNegativeBadges(stats: ReplyStats): NegativeBadge[] {
  const out: NegativeBadge[] = [];
  if (hasOftenNoReply(stats)) out.push("oftenNoReply");
  if (hasSlowToReply(stats)) out.push("slowToReply");
  return out;
}

export type ReplyStatus = "clear" | "warning" | "badge";

export function getReplyStatus(stats: ReplyStats): ReplyStatus {
  if (getNegativeBadges(stats).length > 0) return "badge";
  const waiting = stats.waitingDays.filter((d) => d >= NO_REPLY_RULE.WARNING_AFTER_DAYS).length;
  if (waiting >= NO_REPLY_RULE.WARNING_MIN_WAITING) return "warning";
  return "clear";
}

export function isNegative(b: ProfileBadge): b is NegativeBadge {
  return b === "slowToReply" || b === "oftenNoReply";
}

/**
 * The badges other people see after a match. Any negative badge hides every
 * positive badge until it's gone. Great Chat includes the other three, so it
 * shows alone.
 */
export function visibleBadges(badges: ProfileBadge[] | undefined): ProfileBadge[] {
  if (!badges?.length) return [];
  const negatives = NEGATIVE_BADGES.filter((b) => badges.includes(b));
  if (negatives.length) return negatives;
  if (badges.includes("greatChat")) return ["greatChat"];
  return POSITIVE_BADGES.filter((b) => badges.includes(b));
}

/** The badges shown in Discover: positive badges only, never negative ones. */
export function discoverBadges(badges: ProfileBadge[] | undefined): PositiveBadge[] {
  return visibleBadges(badges).filter((b): b is PositiveBadge => !isNegative(b));
}
