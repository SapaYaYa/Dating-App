import AsyncStorage from "@react-native-async-storage/async-storage";
import { getLikeAllowance, spendLike, type LikeAllowance } from "@workspace/api-client-react";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

import { SIXTH_LIKE_LEVEL, levelFor } from "@/constants/challenges";
import { DEMO_MODE } from "@/constants/demo";
import { MOCK_CHALLENGES, MOCK_MATCHES, type Challenge } from "@/constants/mockData";
import { useAuth } from "@/context/AuthContext";

interface AppContextType {
  dailyLikes: number;
  baseLikes: number;
  bonusLikes: number;
  maxDailyLikes: number;
  totalPoints: number;
  currentStreak: number;
  level: number;
  challenges: Challenge[];
  /** Today's likes and ad limits from the server; null in the preview. */
  allowance: LikeAllowance | null;
  /** Reloads likes from the server (no-op in the preview). */
  refreshLikes: () => Promise<void>;
  useLike: () => boolean;
  earnLikes: (count: number) => void;
  /** Finish a challenge (once): adds its XP and extra likes. */
  completeChallenge: (id: string) => void;
  addPoints: (pts: number) => void;
  /** The challenge just finished, for the banner. */
  justCompleted: Challenge | null;
  dismissCompleted: () => void;
  /** A challenge finished since the Challenges tab was last opened (the tab dot). */
  challengesUnseen: boolean;
  markChallengesSeen: () => void;
  /** The new level to announce, once. */
  levelUp: number | null;
  dismissLevelUp: () => void;
  /** The safety tips were opened (the Stay Safe milestone). */
  markSafetyOpened: () => void;
}

const CHALLENGES_KEY = "app_challenges_done";
const SEEN_LEVEL_KEY = "app_seen_level";

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [baseLikes, setBaseLikes] = useState(5);
  const [bonusLikes, setBonusLikes] = useState(0);
  const [totalPoints, setTotalPoints] = useState(1240);
  const [currentStreak, setCurrentStreak] = useState(5);
  const [challenges, setChallenges] = useState<Challenge[]>(MOCK_CHALLENGES);
  const [doneIds, setDoneIds] = useState<string[]>([]);
  const [justCompleted, setJustCompleted] = useState<Challenge | null>(null);
  const [challengesUnseen, setChallengesUnseen] = useState(false);
  const [seenLevel, setSeenLevel] = useState<number | null>(null);
  const [loaded, setLoaded] = useState(false);

  // With the server, it owns likes, level and ad limits; the phone only shows
  // them. The preview (demo mode) keeps everything on the phone.
  const { user } = useAuth();
  const [allowance, setAllowance] = useState<LikeAllowance | null>(null);

  const refreshLikes = useCallback(async () => {
    if (DEMO_MODE || !user) return;
    try {
      const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      setAllowance(await getLikeAllowance(timeZone ? { timeZone } : undefined));
    } catch {
      // Keep what's shown; the next refresh will catch up.
    }
  }, [user?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    refreshLikes();
  }, [refreshLikes]);

  const level = allowance ? allowance.level : levelFor(totalPoints);
  const maxDailyLikes = allowance ? allowance.dailyLikes : level >= SIXTH_LIKE_LEVEL ? 6 : 5;
  const dailyLikes = allowance ? allowance.likesLeft : baseLikes + bonusLikes;

  useEffect(() => {
    Promise.all([
      AsyncStorage.getItem("app_state"),
      AsyncStorage.getItem(CHALLENGES_KEY),
      AsyncStorage.getItem(SEEN_LEVEL_KEY),
    ])
      .then(([stored, rawDone, rawSeenLevel]) => {
        let points = totalPoints;
        if (stored) {
          const state = JSON.parse(stored);
          if (state.baseLikes !== undefined) setBaseLikes(state.baseLikes);
          if (state.bonusLikes !== undefined) setBonusLikes(state.bonusLikes);
          if (state.totalPoints !== undefined) points = state.totalPoints;
          if (state.currentStreak !== undefined) setCurrentStreak(state.currentStreak);
        }
        setTotalPoints(points);
        const done: unknown = rawDone ? JSON.parse(rawDone) : [];
        if (Array.isArray(done)) {
          const ids = done.filter((id): id is string => typeof id === "string");
          setDoneIds(ids);
          setChallenges((prev) =>
            prev.map((c) => (ids.includes(c.id) ? { ...c, completed: true, progress: c.total } : c)),
          );
        }
        // First run: the current level counts as seen.
        setSeenLevel(rawSeenLevel ? Number(rawSeenLevel) : levelFor(points));
      })
      .catch(() => setSeenLevel(levelFor(totalPoints)))
      .finally(() => setLoaded(true));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const saveState = (base: number, bonus: number, points: number, streak: number) => {
    AsyncStorage.setItem(
      "app_state",
      JSON.stringify({ baseLikes: base, bonusLikes: bonus, totalPoints: points, currentStreak: streak })
    );
  };

  // Saved after every change, so updates made together are all kept.
  useEffect(() => {
    if (loaded) saveState(baseLikes, bonusLikes, totalPoints, currentStreak);
  }, [loaded, baseLikes, bonusLikes, totalPoints, currentStreak]);

  const useLike = () => {
    if (allowance) {
      if (allowance.likesLeft <= 0) return false;
      // Shown right away; the server has the final say.
      setAllowance({ ...allowance, likesLeft: allowance.likesLeft - 1, used: allowance.used + 1 });
      spendLike()
        .then(setAllowance)
        .catch(() => refreshLikes());
      return true;
    }
    const total = baseLikes + bonusLikes;
    if (total <= 0) return false;
    if (baseLikes > 0) {
      const next = baseLikes - 1;
      setBaseLikes(next);
      saveState(next, bonusLikes, totalPoints, currentStreak);
    } else {
      const next = bonusLikes - 1;
      setBonusLikes(next);
      saveState(baseLikes, next, totalPoints, currentStreak);
    }
    return true;
  };

  const earnLikes = (count: number) => {
    // With the server, likes are granted there (ads now, real challenges
    // later); just reload them.
    if (allowance) {
      refreshLikes();
      return;
    }
    const next = bonusLikes + count;
    setBonusLikes(next);
    saveState(baseLikes, next, totalPoints, currentStreak);
  };

  const addPoints = (pts: number) => {
    setTotalPoints((current) => {
      const next = current + pts;
      saveState(baseLikes, bonusLikes, next, currentStreak);
      return next;
    });
  };

  const completeChallenge = useCallback(
    (id: string) => {
      const challenge = challenges.find((c) => c.id === id);
      if (!loaded || !challenge || challenge.completed || doneIds.includes(id)) return;
      const nextDone = [...doneIds, id];
      setDoneIds(nextDone);
      AsyncStorage.setItem(CHALLENGES_KEY, JSON.stringify(nextDone)).catch(() => {});
      setChallenges((prev) => prev.map((c) => (c.id === id ? { ...c, completed: true, progress: c.total } : c)));
      addPoints(challenge.points);
      if (challenge.likes) earnLikes(challenge.likes);
      setJustCompleted(challenge);
      setChallengesUnseen(true);
    },
    [loaded, challenges, doneIds], // eslint-disable-line react-hooks/exhaustive-deps
  );

  // Show progress toward a milestone, and finish it when it's reached.
  const setMilestoneProgress = useCallback(
    (id: string, progress: number) => {
      const challenge = challenges.find((c) => c.id === id);
      if (!challenge || challenge.completed) return;
      if (progress >= challenge.total) {
        completeChallenge(id);
      } else if (progress !== challenge.progress) {
        setChallenges((prev) => prev.map((c) => (c.id === id ? { ...c, progress } : c)));
      }
    },
    [challenges, completeChallenge],
  );

  // Milestones the phone can check from the user's own profile.
  useEffect(() => {
    if (!loaded || !user) return;
    setMilestoneProgress("m1", MOCK_MATCHES.length > 0 ? 1 : 0);
    setMilestoneProgress("m2", user.bio.trim() && user.interests.length >= 3 ? 1 : 0);
    setMilestoneProgress("m3", user.images.length);
    setMilestoneProgress("m4", user.matchNote?.trim() ? 1 : 0);
  }, [loaded, user?.bio, user?.interests.length, user?.images.length, user?.matchNote, setMilestoneProgress]); // eslint-disable-line react-hooks/exhaustive-deps

  const levelUp = loaded && seenLevel !== null && level > seenLevel ? level : null;

  const dismissLevelUp = useCallback(() => {
    setSeenLevel(level);
    AsyncStorage.setItem(SEEN_LEVEL_KEY, String(level)).catch(() => {});
  }, [level]);

  // A lower level (e.g. after a reset) lowers the seen level too.
  useEffect(() => {
    if (seenLevel !== null && level < seenLevel) {
      setSeenLevel(level);
      AsyncStorage.setItem(SEEN_LEVEL_KEY, String(level)).catch(() => {});
    }
  }, [level, seenLevel]);

  return (
    <AppContext.Provider
      value={{
        dailyLikes,
        baseLikes,
        bonusLikes,
        maxDailyLikes,
        totalPoints,
        currentStreak,
        level,
        challenges,
        allowance,
        refreshLikes,
        useLike,
        earnLikes,
        completeChallenge,
        addPoints,
        justCompleted,
        dismissCompleted: () => setJustCompleted(null),
        challengesUnseen,
        markChallengesSeen: () => setChallengesUnseen(false),
        levelUp,
        dismissLevelUp,
        markSafetyOpened: () => completeChallenge("m5"),
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
