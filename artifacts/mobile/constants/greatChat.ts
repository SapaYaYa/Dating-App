import type { PositiveBadge } from "@/constants/replyBadge";

// The positive badge rules. Each needs at least MIN_CHATS chats before it can
// be judged, and any negative badge removes all of them until it's gone.
export const POSITIVE_BADGE_RULE = {
  MIN_CHATS: 5,
  /** Quick replier: replied within REPLY_HOURS to MIN_QUICK of the last LAST matches who messaged, over WINDOW_DAYS. */
  QUICK: { WINDOW_DAYS: 14, REPLY_HOURS: 24, LAST: 10, MIN_QUICK: 8 },
  /** Always replies: nobody who messaged waited more than MAX_WAIT_DAYS, over WINDOW_DAYS. */
  ALWAYS: { WINDOW_DAYS: 14, MAX_WAIT_DAYS: 3 },
  /** Keeps it going: MIN_CHATS chats with MIN_MESSAGES+ messages, MIN_EACH+ from each person, on MIN_DAYS+ different days. */
  KEEPS: { MIN_CHATS: 3, MIN_MESSAGES: 30, MIN_EACH: 12, MIN_DAYS: 3 },
  /** Great Chat: held the other three at once for WEEKS_IN_A_ROW weeks in a row. */
  GREAT: { WEEKS_IN_A_ROW: 4 },
} as const;

export interface PositiveStats {
  /** Chats in the window, for the MIN_CHATS minimum. */
  chats: number;
  /** Of the last matches who messaged (up to QUICK.LAST), how many got a reply within REPLY_HOURS. */
  quickReplies: number;
  /** The longest anyone who messaged waited for a reply in the window, in days. */
  longestWaitDays: number;
  /** Chats that meet the Keeps it going bar. */
  longChats: number;
  /** Weeks in a row the user has held the other three badges at once. */
  weeksHoldingAllThree: number;
  /** Any negative badge removes all positive badges. */
  hasNegativeBadge: boolean;
}

export function getPositiveBadges(s: PositiveStats): PositiveBadge[] {
  const r = POSITIVE_BADGE_RULE;
  if (s.hasNegativeBadge || s.chats < r.MIN_CHATS) return [];
  const out: PositiveBadge[] = [];
  if (s.quickReplies >= r.QUICK.MIN_QUICK) out.push("quickReplier");
  if (s.longestWaitDays <= r.ALWAYS.MAX_WAIT_DAYS) out.push("alwaysReplies");
  if (s.longChats >= r.KEEPS.MIN_CHATS) out.push("keepsItGoing");
  if (out.length === 3 && s.weeksHoldingAllThree >= r.GREAT.WEEKS_IN_A_ROW) out.push("greatChat");
  return out;
}
