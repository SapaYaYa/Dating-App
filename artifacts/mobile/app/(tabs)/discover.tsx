import { Feather } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import { router, useFocusEffect } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Linking,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { FilterModal, DEFAULT_FILTERS, DiscoverFilters, getActiveFilterCount } from "@/components/FilterModal";
import { SwipeCard } from "@/components/SwipeCard";
import { normalizeLookingFor } from "@/constants/lookingFor";
import { MOCK_PROFILES, type Profile } from "@/constants/mockData";
import { useApp } from "@/context/AppContext";
import { useAuth } from "@/context/AuthContext";
import { useColors } from "@/hooks/useColors";
import { fetchNearbyProfiles } from "@/lib/nearby";
import { getBlockedProfileIds } from "@/utils/blocks";
import { isWithinMaxDistance } from "@/utils/distance";

const { width: W, height: H } = Dimensions.get("window");

function maxDistanceKey(userId: string) {
  return `spark_max_distance_${userId}`;
}

export default function DiscoverScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { dailyLikes, useLike, level } = useApp();
  const { user, isLoading: authLoading, refreshLocation } = useAuth();

  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [blocksLoaded, setBlocksLoaded] = useState(false);
  const profileStateInitialized = useRef(false);
  const [lastPassedProfile, setLastPassedProfile] = useState<Profile | null>(null);
  const [showMatch, setShowMatch] = useState(false);
  const [matchedName, setMatchedName] = useState("");
  const [matchedNote, setMatchedNote] = useState("");
  const matchAnim = useRef(new Animated.Value(0)).current;
  const [showFilter, setShowFilter] = useState(false);
  const [activeFilters, setActiveFilters] = useState<DiscoverFilters>(DEFAULT_FILTERS);
  const filterPreferenceInitialized = useRef(false);
  // The nearby fetch waits for the saved distance so it doesn't run twice.
  const [filtersReady, setFiltersReady] = useState(false);
  const filterCount = getActiveFilterCount(activeFilters);

  // Real (Firestore) profiles currently in the stack, and every profile the
  // user has already swiped, so a refetch never brings them back.
  const realProfileIds = useRef(new Set<string>());
  const swipedIds = useRef(new Set<string>());
  const [locationStatus, setLocationStatus] = useState<"unknown" | "ok" | "denied">("unknown");
  const [nearbyReloadKey, setNearbyReloadKey] = useState(0);

  // Load real profiles near the user; mock profiles stay behind them as filler
  // while the user base is small. Refetches when the distance filter changes.
  useEffect(() => {
    if (authLoading || !user || !filtersReady) return;
    let cancelled = false;

    (async () => {
      const loc = await refreshLocation({ prompt: true });
      if (cancelled) return;
      setLocationStatus(loc.status === "denied" ? "denied" : loc.status === "ok" ? "ok" : "unknown");

      let nearby: Profile[] = [];
      try {
        nearby = await fetchNearbyProfiles(activeFilters.maxDistance);
      } catch (err) {
        // No saved location yet, offline, or functions not deployed:
        // keep showing the mock stack.
        console.warn("Could not load nearby profiles", err);
        return;
      }
      const blocked = new Set(await getBlockedProfileIds());
      if (cancelled) return;

      const fresh = nearby.filter(
        (p) => p.id !== user.id && !blocked.has(p.id) && !swipedIds.current.has(p.id),
      );
      setProfiles((prev) => {
        const mocks = prev.filter((p) => !realProfileIds.current.has(p.id));
        realProfileIds.current = new Set(fresh.map((p) => p.id));
        return [...fresh, ...mocks];
      });
    })();

    return () => {
      cancelled = true;
    };
  }, [authLoading, user?.id, activeFilters.maxDistance, nearbyReloadKey, filtersReady]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (authLoading || !user || filterPreferenceInitialized.current) return;

    filterPreferenceInitialized.current = true;
    setActiveFilters((current) => ({
      ...current,
      lookingFor: normalizeLookingFor(user.lookingFor),
    }));
    AsyncStorage.getItem(maxDistanceKey(user.id))
      .then((saved) => {
        const miles = saved ? Number(saved) : NaN;
        if (Number.isFinite(miles) && miles > 0) {
          setActiveFilters((current) => ({ ...current, maxDistance: miles }));
        }
      })
      .catch(() => {})
      .finally(() => setFiltersReady(true));
  }, [authLoading, user]);

  const applyFilters = (f: DiscoverFilters) => {
    setActiveFilters(f);
    if (user) AsyncStorage.setItem(maxDistanceKey(user.id), String(f.maxDistance)).catch(() => {});
  };

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      setBlocksLoaded(false);

      getBlockedProfileIds().then((blockedProfileIds) => {
        if (cancelled) return;
        const blocked = new Set(blockedProfileIds);

        setProfiles((currentProfiles) => {
          if (!profileStateInitialized.current) {
            profileStateInitialized.current = true;
            // Nearby profiles may already have loaded; keep them in front.
            const present = new Set(currentProfiles.map((p) => p.id));
            return [
              ...currentProfiles.filter((profile) => !blocked.has(profile.id)),
              ...MOCK_PROFILES.filter((profile) => !blocked.has(profile.id) && !present.has(profile.id)),
            ];
          }
          return currentProfiles.filter((profile) => !blocked.has(profile.id));
        });
        setLastPassedProfile((profile) =>
          profile && blocked.has(profile.id) ? null : profile,
        );
        setBlocksLoaded(true);
      });

      return () => {
        cancelled = true;
      };
    }, []),
  );

  // Real profiles already come back within the radius; this also applies the
  // distance filter to the mock filler profiles.
  const visibleProfiles = profiles.filter((p) =>
    isWithinMaxDistance(p.distance, activeFilters.maxDistance),
  );
  const topProfile = visibleProfiles[0];

  const handleSwipeRight = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const succeeded = useLike();
    if (!succeeded) return;
    const matched = Math.random() > 0.6;
    if (matched && topProfile) {
      setMatchedName(topProfile.name);
      setMatchedNote(topProfile.matchNote ?? "");
      setShowMatch(true);
      Animated.spring(matchAnim, { toValue: 1, useNativeDriver: true, friction: 5 }).start();
    }
    setLastPassedProfile(null);
    if (!topProfile) return;
    swipedIds.current.add(topProfile.id);
    setProfiles((prev) => prev.filter((p) => p.id !== topProfile.id));
  };

  const handleSwipeLeft = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (!topProfile) return;
    setLastPassedProfile(topProfile);
    swipedIds.current.add(topProfile.id);
    setProfiles((prev) => prev.filter((p) => p.id !== topProfile.id));
  };

  const handleRewind = () => {
    if (!lastPassedProfile) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    swipedIds.current.delete(lastPassedProfile.id);
    setProfiles((prev) => [lastPassedProfile, ...prev]);
    setLastPassedProfile(null);
  };

  const dismissMatch = () => {
    Animated.timing(matchAnim, { toValue: 0, duration: 200, useNativeDriver: true }).start(() => {
      setShowMatch(false);
      matchAnim.setValue(0);
    });
  };

  const topPad = insets.top + (Platform.OS === "web" ? 67 : 0);
  const bottomPad = insets.bottom + (Platform.OS === "web" ? 34 : 0) + 68;

  const isLegend = level >= 5;
  const canRewind = level >= 4 && lastPassedProfile !== null;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 12, paddingBottom: 12 }]}>
        <TouchableOpacity
          style={[styles.iconBtn, { backgroundColor: colors.secondary }]}
          onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setShowFilter(true); }}
          activeOpacity={0.8}
        >
          <Feather name="sliders" size={18} color={filterCount > 0 ? colors.accent : colors.foreground} />
          {filterCount > 0 && (
            <View style={[styles.filterBadge, { backgroundColor: colors.accent }]}>
              <Text style={styles.filterBadgeText}>{filterCount}</Text>
            </View>
          )}
        </TouchableOpacity>

        <View style={styles.centerHeader}>
          <Feather name="heart" size={20} color={colors.accent} />
          <Text style={[styles.appTitle, { color: colors.foreground }]}>Spark</Text>
          {isLegend && (
            <View style={[styles.priorityBadge, { backgroundColor: colors.gold + "22" }]}>
              <Feather name="zap" size={10} color={colors.gold} />
              <Text style={[styles.priorityText, { color: colors.gold }]}>Priority</Text>
            </View>
          )}
        </View>

        <View style={[styles.likesCounter, { backgroundColor: colors.secondary }]}>
          <Feather name="zap" size={13} color={colors.gold} />
          <Text style={[styles.likesText, { color: colors.foreground }]}>
            {dailyLikes} likes
          </Text>
        </View>
      </View>

      {locationStatus === "denied" && (
        <TouchableOpacity
          style={[styles.locationBanner, { backgroundColor: colors.secondary }]}
          onPress={async () => {
            const loc = await refreshLocation({ prompt: true });
            if (loc.status === "ok") {
              setLocationStatus("ok");
              setNearbyReloadKey((k) => k + 1);
            } else if (loc.status === "denied" && Platform.OS !== "web") Linking.openSettings();
          }}
          activeOpacity={0.8}
        >
          <Feather name="map-pin" size={14} color={colors.accent} />
          <Text style={[styles.locationBannerText, { color: colors.foreground }]}>
            Turn on location to see people near you
          </Text>
        </TouchableOpacity>
      )}

      <View style={[styles.cardArea, { marginBottom: bottomPad }]}>
        {!blocksLoaded ? (
          <View style={styles.emptyState}>
            <Text style={[styles.emptySubtitle, { color: colors.mutedForeground }]}>
              Loading profiles…
            </Text>
          </View>
        ) : visibleProfiles.length === 0 ? (
          <View style={styles.emptyState}>
            <Feather name="heart" size={48} color={colors.border} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>You're all caught up</Text>
            <Text style={[styles.emptySubtitle, { color: colors.mutedForeground }]}>
              {activeFilters.maxDistance < 100
                ? `No one new within ${activeFilters.maxDistance} mi right now. Try a larger maximum distance.`
                : "Check back soon for new people near you"}
            </Text>
            {activeFilters.maxDistance < 100 && (
              <TouchableOpacity
                onPress={() => setShowFilter(true)}
                style={[styles.widenBtn, { backgroundColor: colors.primary }]}
                activeOpacity={0.85}
              >
                <Feather name="sliders" size={14} color={colors.primaryForeground} />
                <Text style={[styles.widenBtnText, { color: colors.primaryForeground }]}>Change distance</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          visibleProfiles.slice(0, 3).map((profile, index) => (
            <SwipeCard
              key={profile.id}
              profile={profile}
              isTop={index === 0}
              index={index}
              onSwipeLeft={handleSwipeLeft}
              onSwipeRight={handleSwipeRight}
            />
          ))
        )}
      </View>

      {blocksLoaded && visibleProfiles.length > 0 && (
        <View style={[styles.actions, { bottom: bottomPad - 56, paddingHorizontal: 40 }]}>
          {canRewind ? (
            <TouchableOpacity
              onPress={handleRewind}
              style={[styles.actionBtn, styles.rewindBtn, { backgroundColor: colors.secondary }]}
              activeOpacity={0.8}
            >
              <Feather name="rotate-ccw" size={20} color={colors.gold} />
            </TouchableOpacity>
          ) : (
            <View style={styles.rewindPlaceholder} />
          )}

          <TouchableOpacity
            onPress={handleSwipeLeft}
            style={[styles.actionBtn, styles.passBtn, { backgroundColor: colors.secondary }]}
            activeOpacity={0.8}
          >
            <Feather name="x" size={26} color={colors.mutedForeground} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleSwipeRight}
            style={[styles.actionBtn, styles.likeBtn, { backgroundColor: colors.accent }]}
            activeOpacity={0.8}
            disabled={dailyLikes === 0}
          >
            <Feather name="heart" size={26} color="#fff" />
          </TouchableOpacity>
        </View>
      )}

      {blocksLoaded && visibleProfiles.length > 0 && topProfile && (
        <TouchableOpacity
          style={[styles.profileTap, { bottom: bottomPad + 16, right: 20 }]}
          onPress={() => router.push(`/profile/${topProfile.id}`)}
        >
          <Feather name="info" size={16} color={colors.mutedForeground} />
        </TouchableOpacity>
      )}

      {showMatch && (
        <Animated.View
          style={[
            styles.matchOverlay,
            {
              opacity: matchAnim,
              transform: [{ scale: matchAnim.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] }) }],
            },
          ]}
        >
          <View style={[styles.matchCard, { backgroundColor: colors.card }]}>
            <Text style={[styles.matchTitle, { color: colors.foreground }]}>It's a Match!</Text>
            <Text style={[styles.matchSub, { color: colors.mutedForeground }]}>
              You and {matchedName} liked each other
            </Text>
            {matchedNote ? (
              <View style={[styles.matchNoteCard, { backgroundColor: colors.secondary }]}>
                <Text style={[styles.matchNoteText, { color: colors.foreground }]}>"{matchedNote}"</Text>
              </View>
            ) : null}
            <View style={styles.matchButtons}>
              <TouchableOpacity
                onPress={() => { dismissMatch(); router.push("/(tabs)/matches"); }}
                style={[styles.matchBtn, { backgroundColor: colors.primary }]}
                activeOpacity={0.85}
              >
                <Text style={[styles.matchBtnText, { color: colors.primaryForeground }]}>Send Message</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={dismissMatch} style={styles.matchSkip}>
                <Text style={[styles.matchSkipText, { color: colors.mutedForeground }]}>Keep Swiping</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Animated.View>
      )}

      {dailyLikes === 0 && (
        <View style={[styles.lowLikesBar, { backgroundColor: colors.gold, bottom: bottomPad }]}>
          <Feather name="zap" size={14} color="#fff" />
          <Text style={styles.lowLikesText}>Out of likes — complete a challenge to earn more!</Text>
        </View>
      )}

      <FilterModal
        visible={showFilter}
        filters={activeFilters}
        onApply={applyFilters}
        onClose={() => setShowFilter(false)}
        colors={colors}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  locationBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginHorizontal: 20,
    marginBottom: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
  },
  locationBannerText: { fontSize: 13, fontWeight: "600" },
  widenBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 16,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
  },
  widenBtnText: { fontSize: 14, fontWeight: "700" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  filterBadge: {
    position: "absolute",
    top: -4,
    right: -4,
    width: 16,
    height: 16,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  filterBadgeText: { color: "#fff", fontSize: 9, fontWeight: "800" },
  centerHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  appTitle: {
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  priorityBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 20,
  },
  priorityText: {
    fontSize: 10,
    fontWeight: "700",
  },
  likesCounter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  likesText: {
    fontSize: 13,
    fontWeight: "700",
  },
  cardArea: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyState: {
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: "700",
    textAlign: "center",
  },
  emptySubtitle: {
    fontSize: 15,
    textAlign: "center",
    lineHeight: 22,
  },
  actions: {
    position: "absolute",
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
  },
  actionBtn: {
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  rewindBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  rewindPlaceholder: {
    width: 48,
    height: 48,
  },
  passBtn: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  likeBtn: {
    width: 68,
    height: 68,
    borderRadius: 34,
  },
  profileTap: {
    position: "absolute",
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  matchOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.75)",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 100,
    padding: 40,
  },
  matchCard: {
    borderRadius: 24,
    padding: 32,
    alignItems: "center",
    gap: 12,
    width: "100%",
  },
  matchTitle: {
    fontSize: 30,
    fontWeight: "800",
  },
  matchSub: {
    fontSize: 15,
    textAlign: "center",
    lineHeight: 22,
  },
  matchNoteCard: {
    borderRadius: 12,
    padding: 14,
    width: "100%",
    alignItems: "center",
  },
  matchNoteText: {
    fontSize: 14,
    fontStyle: "italic",
    textAlign: "center",
    lineHeight: 20,
  },
  matchButtons: {
    width: "100%",
    gap: 10,
    marginTop: 8,
  },
  matchBtn: {
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: "center",
  },
  matchBtnText: {
    fontSize: 16,
    fontWeight: "700",
  },
  matchSkip: {
    paddingVertical: 12,
    alignItems: "center",
  },
  matchSkipText: {
    fontSize: 14,
  },
  lowLikesBar: {
    position: "absolute",
    left: 16,
    right: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 14,
    borderRadius: 12,
  },
  lowLikesText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "500",
    flex: 1,
  },
});
