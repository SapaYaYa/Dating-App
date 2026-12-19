import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import { getPositiveBadges, type PositiveStats } from "@/constants/greatChat";
import { useApp } from "@/context/AppContext";
import { MOCK_POSITIVE_STATS, MOCK_REPLY_HISTORY, MOCK_WAITING_ON_YOU } from "@/constants/mockData";
import {
  NO_REPLY_RULE,
  SLOW_REPLY_RULE,
  chatsWaitingOverWeek,
  getNegativeBadges,
  getReplyStatus,
  type NegativeBadge,
  type PositiveBadge,
  type ReplyStats,
  type ReplyStatus,
} from "@/constants/replyBadge";

const CLEARED_KEY = "spark_reply_cleared";
const SHEET_SEEN_KEY = "spark_reply_sheet_seen";
const POSITIVE_SEEN_KEY = "spark_positive_badges_seen";

const STATUS_LEVEL: Record<ReplyStatus, number> = { clear: 0, warning: 1, badge: 2 };

interface ReplyStatusContextType {
  waiting: typeof MOCK_WAITING_ON_YOU;
  /** Matches that have waited long enough to count toward the warning. */
  waitingCount: number;
  /** Chats that have waited more than a week (toward Often doesn't reply). */
  waitingOverWeek: number;
  status: ReplyStatus;
  /** Replies within 3 days needed to lose Slow to reply (an estimate). */
  quickRepliesToClear: number;
  negatives: NegativeBadge[];
  positives: PositiveBadge[];
  positiveStats: PositiveStats;
  /** The warning or bad-badge message to show, once per step up. */
  sheetToShow: ReplyStatus | null;
  markSheetSeen: () => void;
  /** A good badge earned for the first time, to announce once. */
  newPositive: PositiveBadge | null;
  markPositiveSeen: () => void;
  /** Reply to or unmatch a waiting match; either way it stops counting. */
  clearMatch: (profileId: string) => void;
}

const ReplyStatusContext = createContext<ReplyStatusContextType | null>(null);

// Runs on sample data until matches and messages live on the server, which
// will then compute these numbers with the same rules.
export function ReplyStatusProvider({ children }: { children: React.ReactNode }) {
  const [clearedIds, setClearedIds] = useState<string[]>([]);
  const [seenStatus, setSeenStatus] = useState<ReplyStatus>("clear");
  const [positiveSeen, setPositiveSeen] = useState<PositiveBadge[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    Promise.all([
      AsyncStorage.getItem(CLEARED_KEY),
      AsyncStorage.getItem(SHEET_SEEN_KEY),
      AsyncStorage.getItem(POSITIVE_SEEN_KEY),
    ])
      .then(([rawCleared, rawSeen, rawPositive]) => {
        const parsed: unknown = rawCleared ? JSON.parse(rawCleared) : [];
        if (Array.isArray(parsed)) {
          setClearedIds(parsed.filter((id): id is string => typeof id === "string"));
        }
        if (rawSeen === "warning" || rawSeen === "badge") setSeenStatus(rawSeen);
        const pos: unknown = rawPositive ? JSON.parse(rawPositive) : [];
        if (Array.isArray(pos)) setPositiveSeen(pos as PositiveBadge[]);
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  const waiting = useMemo(
    () => MOCK_WAITING_ON_YOU.filter((w) => !clearedIds.includes(w.profile.id)),
    [clearedIds],
  );
  const stats: ReplyStats = { ...MOCK_REPLY_HISTORY, waitingDays: waiting.map((w) => w.waitingDays) };
  const status = getReplyStatus(stats);
  const negatives = getNegativeBadges(stats);

  const positiveStats: PositiveStats = {
    ...MOCK_POSITIVE_STATS,
    longestWaitDays: Math.max(0, ...stats.waitingDays),
    hasNegativeBadge: negatives.length > 0,
  };
  const positives = getPositiveBadges(positiveStats);

  // The Great Chat milestone on the Challenges tab.
  const { completeChallenge } = useApp();
  const hasGreatChat = positives.includes("greatChat");
  useEffect(() => {
    if (hasGreatChat) completeChallenge("m6");
  }, [hasGreatChat, completeChallenge]);

  // Once the status drops, lower the seen level too, so a later step back up
  // shows its message again.
  useEffect(() => {
    if (!loaded || STATUS_LEVEL[status] >= STATUS_LEVEL[seenStatus]) return;
    setSeenStatus(status);
    AsyncStorage.setItem(SHEET_SEEN_KEY, status).catch(() => {});
  }, [loaded, status, seenStatus]);

  const markSheetSeen = useCallback(() => {
    setSeenStatus(status);
    AsyncStorage.setItem(SHEET_SEEN_KEY, status).catch(() => {});
  }, [status]);

  const clearMatch = useCallback((profileId: string) => {
    setClearedIds((current) => {
      if (current.includes(profileId)) return current;
      const next = [...current, profileId];
      AsyncStorage.setItem(CLEARED_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const sheetToShow =
    loaded && STATUS_LEVEL[status] > STATUS_LEVEL[seenStatus] ? status : null;

  // Announce the highest new good badge. Losing a badge is quiet; it just
  // drops out of the seen list so earning it again is announced.
  useEffect(() => {
    if (!loaded) return;
    const kept = positiveSeen.filter((b) => positives.includes(b));
    if (kept.length === positiveSeen.length) return;
    setPositiveSeen(kept);
    AsyncStorage.setItem(POSITIVE_SEEN_KEY, JSON.stringify(kept)).catch(() => {});
  }, [loaded, positives, positiveSeen]);

  const unseen = positives.filter((b) => !positiveSeen.includes(b));
  const newPositive = loaded && !sheetToShow && unseen.length ? unseen[unseen.length - 1] : null;

  const markPositiveSeen = useCallback(() => {
    // Seeing the top badge covers the ones it includes.
    const next = Array.from(new Set([...positiveSeen, ...positives]));
    setPositiveSeen(next);
    AsyncStorage.setItem(POSITIVE_SEEN_KEY, JSON.stringify(next)).catch(() => {});
  }, [positiveSeen, positives]);

  return (
    <ReplyStatusContext.Provider
      value={{
        waiting,
        waitingCount: stats.waitingDays.filter((d) => d >= NO_REPLY_RULE.WARNING_AFTER_DAYS).length,
        waitingOverWeek: chatsWaitingOverWeek(stats),
        status,
        quickRepliesToClear: Math.max(1, stats.lateReplies - SLOW_REPLY_RULE.BADGE_MIN_LATE + 1),
        negatives,
        positives,
        positiveStats,
        sheetToShow,
        markSheetSeen,
        newPositive,
        markPositiveSeen,
        clearMatch,
      }}
    >
      {children}
    </ReplyStatusContext.Provider>
  );
}

export function useReplyStatus() {
  const ctx = useContext(ReplyStatusContext);
  if (!ctx) throw new Error("useReplyStatus must be used within ReplyStatusProvider");
  return ctx;
}
