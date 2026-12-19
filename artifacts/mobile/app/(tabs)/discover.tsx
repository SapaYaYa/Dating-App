import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useFocusEffect } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { FilterModal, DEFAULT_FILTERS, DiscoverFilters, getActiveFilterCount } from "@/components/FilterModal";
import ReportModal from "@/components/ReportModal";
import { SlowToReplyNotice } from "@/components/SlowToReplyNotice";
import type { ProfileBadge } from "@/constants/replyBadge";
import { ProfileScroll } from "@/components/ProfileScroll";
import { SponsoredCard } from "@/components/SponsoredCard";
import { BrandMark, BrandWord, InfinityHeart, LikeHeart, TwoHearts } from "@/components/BrandArt";
import { AD_RULES, type RewardPlacement } from "@/constants/ads";
import { DEMO_MODE } from "@/constants/demo";
import { normalizeLookingFor } from "@/constants/lookingFor";
import type { LikeTarget } from "@/constants/prompts";
import { MOCK_CITY_DECKS, MOCK_CITY_PROFILES, MOCK_PROFILES, type Profile } from "@/constants/mockData";
import { useAds } from "@/context/AdsContext";
import { useApp } from "@/context/AppContext";
import { PausedBanner } from "@/components/PausedBanner";
import { useAuth } from "@/context/AuthContext";
import { useCommunity } from "@/context/CommunityContext";
import { useColors } from "@/hooks/useColors";
import { fetchNearbyProfiles } from "@/lib/nearby";
import {
  getLastBrowseCityChange,
  recordBrowseCityChange,
  syncBrowseCity,
  type BrowseCityChange,
} from "@/utils/browseCity";
import { matchesDiscoverFilters } from "@/utils/discoverFilters";
import { getHiddenProfileIds } from "@/utils/hiddenProfiles";
import { OptionsSheet } from "@/components/OptionsSheet";
import { formatDistanceLimit, getDistanceUnit, isAtMaxDistance } from "@/utils/units";


export default function DiscoverScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { dailyLikes, useLike, level, earnLikes, allowance } = useApp();
  const { left: adsLeft, watchRewardedAd } = useAds();
  const { user, isLoading: authLoading, setPaused, refreshLocation } = useAuth();

  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [blocksLoaded, setBlocksLoaded] = useState(false);
  const profileStateInitialized = useRef(false);
  const { loaded: communityLoaded, sharedBoardsWith } = useCommunity();
  const boostApplied = useRef(false);
  const [lastPassedProfile, setLastPassedProfile] = useState<Profile | null>(null);
  const [showMatch, setShowMatch] = useState(false);
  const [matchedName, setMatchedName] = useState("");
  const [matchedId, setMatchedId] = useState("");
  const [matchedNote, setMatchedNote] = useState("");
  const [matchedBadges, setMatchedBadges] = useState<ProfileBadge[] | undefined>(undefined);
  const matchAnim = useRef(new Animated.Value(0)).current;
  const [showFilter, setShowFilter] = useState(false);
  const [activeFilters, setActiveFilters] = useState<DiscoverFilters>(DEFAULT_FILTERS);
  const filterPreferenceInitialized = useRef(false);
  const filterCount = getActiveFilterCount(activeFilters);
  const [lastBrowseCityChange, setLastBrowseCityChange] = useState<BrowseCityChange | null>(null);

  // Browsing another city: a city picked in filters that isn't where the user
  // lives. Distances on that deck are measured from the chosen city.
  const browseCity =
    !activeFilters.useCurrentLocation &&
    activeFilters.locationCity &&
    activeFilters.locationCity !== user?.homeCity
      ? activeFilters.locationCity
      : null;
  const browseCityRef = useRef(browseCity);
  browseCityRef.current = browseCity;

  const deckFor = (city: string | null) =>
    city
      ? MOCK_CITY_PROFILES.filter((p) => (MOCK_CITY_DECKS[city] ?? []).includes(p.id))
      : MOCK_PROFILES;

  // Board-mates move up the local deck, in their existing order.
  const boostOrder = useCallback(
    (list: Profile[]) => [
      ...list.filter((p) => sharedBoardsWith(p).length > 0),
      ...list.filter((p) => sharedBoardsWith(p).length === 0),
    ],
    [sharedBoardsWith],
  );

  const handleApplyFilters = (next: DiscoverFilters, skipSessionId?: string) => {
    const nextCity =
      !next.useCurrentLocation && next.locationCity && next.locationCity !== user?.homeCity
        ? next.locationCity
        : null;
    // Only a different city counts toward the once-a-week limit.
    if (nextCity && nextCity !== lastBrowseCityChange?.city) {
      setLastBrowseCityChange({ city: nextCity, changedAt: Date.now() });
      recordBrowseCityChange(nextCity, skipSessionId).catch(() => {});
    } else if (nextCity !== browseCity) {
      // Home, or back to the same city: no limit, but keep the server in step.
      syncBrowseCity(nextCity).catch(() => {});
    }
    setActiveFilters(next);
  };

  useEffect(() => {
    if (authLoading || !user || filterPreferenceInitialized.current) return;

    filterPreferenceInitialized.current = true;
    setActiveFilters((current) => ({
      ...current,
      lookingFor: normalizeLookingFor(user.lookingFor),
    }));
  }, [authLoading, user]);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      setBlocksLoaded(false);
      getLastBrowseCityChange().then((change) => {
        if (!cancelled) setLastBrowseCityChange(change);
      });

      getHiddenProfileIds().then((blockedProfileIds) => {
        if (cancelled) return;
        const blocked = new Set(blockedProfileIds);

        setProfiles((currentProfiles) => {
          if (!profileStateInitialized.current) {
            profileStateInitialized.current = true;
            return deckFor(browseCityRef.current).filter((profile) => !blocked.has(profile.id));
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

  // Boost: once the deck and boards are loaded, people who share a board with
  // the user move up, in their existing order. Nobody is added who wasn't
  // already in the deck, so Discover's preferences still decide who appears.
  useEffect(() => {
    if (boostApplied.current || !communityLoaded || !blocksLoaded) return;
    boostApplied.current = true;
    if (!browseCityRef.current) setProfiles((current) => boostOrder(current));
  }, [communityLoaded, blocksLoaded, boostOrder]);

  // Switching city swaps the deck; coming back home restores the local one.
  const previousBrowseCity = useRef(browseCity);
  useEffect(() => {
    if (previousBrowseCity.current === browseCity) return;
    previousBrowseCity.current = browseCity;
    getHiddenProfileIds().then((hiddenIds) => {
      const deck = deckFor(browseCity).filter((p) => !hiddenIds.includes(p.id));
      setProfiles(browseCity ? deck : boostOrder(deck));
      setLastPassedProfile(null);
    });
  }, [browseCity]); // eslint-disable-line react-hooks/exhaustive-deps

  // Real profiles near the user (from the nearbyProfiles Cloud Function) go in
  // front of the deck; sample profiles stay behind them as filler while the
  // user base is small. Refetches when the distance changes. Profiles already
  // liked or passed this session never come back.
  const realProfileIds = useRef(new Set<string>());
  const swipedIds = useRef(new Set<string>());
  const [locationStatus, setLocationStatus] = useState<"unknown" | "ok" | "denied">("unknown");
  const [nearbyReloadKey, setNearbyReloadKey] = useState(0);

  useEffect(() => {
    // Browsing another city uses that city's deck, not people near the phone.
    if (DEMO_MODE || authLoading || !user || browseCity) return;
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
        // keep showing the sample deck.
        console.warn("Could not load nearby profiles", err);
        return;
      }
      const hidden = new Set(await getHiddenProfileIds());
      if (cancelled) return;

      const fresh = nearby.filter(
        (p) => p.id !== user.id && !hidden.has(p.id) && !swipedIds.current.has(p.id),
      );
      setProfiles((prev) => {
        const samples = prev.filter((p) => !realProfileIds.current.has(p.id));
        realProfileIds.current = new Set(fresh.map((p) => p.id));
        return [...fresh, ...samples];
      });
    })();

    return () => {
      cancelled = true;
    };
  }, [authLoading, user?.id, activeFilters.maxDistance, nearbyReloadKey, browseCity]); // eslint-disable-line react-hooks/exhaustive-deps

  // The deck keeps everyone not yet swiped; filters decide who's shown.
  const visibleProfiles = profiles.filter((p) => matchesDiscoverFilters(p, activeFilters));
  const topProfile = visibleProfiles[0];

  // Discover is one profile at a time, scrolled. A heart on a photo or
  // answer opens the like panel; X passes.
  const scrollRef = useRef<ScrollView>(null);
  const [likeTarget, setLikeTarget] = useState<LikeTarget | null>(null);
  const [toast, setToast] = useState("");
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = (message: string) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 1800);
  };

  // A sponsored card after every 15 profiles liked or passed (also when
  // that was the last one in the deck).
  const profilesSeen = useRef(0);
  const [showSponsored, setShowSponsored] = useState(false);

  // While paused, the hearts are gray and tapping one offers to unpause.
  const paused = !!user?.paused;
  const [pausedAsk, setPausedAsk] = useState(false);
  const unpause = async () => {
    setPausedAsk(false);
    try {
      await setPaused(false);
    } catch {
      showToast("Couldn't unpause. Try again.");
    }
  };

  // "..." beside the name: report this person.
  const [reportVisible, setReportVisible] = useState(false);

  const moveOn = (profile: Profile) => {
    swipedIds.current.add(profile.id);
    setProfiles((prev) => prev.filter((p) => p.id !== profile.id));
    scrollRef.current?.scrollTo({ y: 0, animated: false });
    profilesSeen.current += 1;
    if (profilesSeen.current % AD_RULES.DISCOVER_SPONSORED_EVERY === 0) setShowSponsored(true);
  };

  // Ads play full screen, so any open sheet is closed first (phones can't
  // show two at once).
  const playAd = (placement: RewardPlacement) =>
    new Promise((resolve) => setTimeout(resolve, Platform.OS === "web" ? 0 : 400)).then(() =>
      watchRewardedAd(placement),
    );

  const [pendingNote, setPendingNote] = useState("");

  const watchLikesAd = async (reopen: LikeTarget | null, note: string) => {
    setLikeTarget(null);
    setPendingNote(note);
    const { earned } = await playAd("extraLikes");
    if (earned) {
      earnLikes(AD_RULES.EXTRA_LIKES_PER_AD);
      showToast(`+${AD_RULES.EXTRA_LIKES_PER_AD} likes`);
    }
    if (reopen) setLikeTarget(reopen);
  };

  // The note goes to the server with the like once likes are stored there.
  const handleSendLike = (_note: string) => {
    if (!topProfile) return;
    const liked = topProfile;
    setLikeTarget(null);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (!useLike()) return;
    setLastPassedProfile(null);
    moveOn(liked);
    if (Math.random() > 0.6) {
      setMatchedName(liked.name);
      setMatchedId(liked.id);
      setMatchedNote(liked.matchNote ?? "");
      setMatchedBadges(liked.badges);
      setShowMatch(true);
      Animated.spring(matchAnim, { toValue: 1, useNativeDriver: true, friction: 5 }).start();
    } else {
      showToast(`Like sent to ${liked.name}`);
    }
  };

  const handlePass = () => {
    if (!topProfile) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setLastPassedProfile(topProfile);
    moveOn(topProfile);
  };

  const handleRewind = async () => {
    if (!lastPassedProfile) return;
    const passed = lastPassedProfile;
    if (!freeUndo && !(await playAd("undoPass")).earned) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    swipedIds.current.delete(passed.id);
    setProfiles((prev) => [passed, ...prev.filter((p) => p.id !== passed.id)]);
    setLastPassedProfile(null);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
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
  // Undo is free from level 4; below that it takes an ad.
  const freeUndo = allowance ? allowance.freeUndo : level >= AD_RULES.FREE_UNDO_LEVEL;
  const canRewind = lastPassedProfile !== null && (freeUndo || adsLeft("undoPass") > 0);
  const likesAdsLeft = adsLeft("extraLikes");

  // Browsing another city before the week is up: two ads, then the change
  // goes through and starts a new week.
  const handleSkipCityLock = async (next: DiscoverFilters) => {
    setShowFilter(false);
    const { earned, sessionId } = await playAd("citySkip");
    if (earned) {
      handleApplyFilters(next, sessionId ?? undefined);
      showToast(`Now browsing ${next.locationCity}`);
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 12, paddingBottom: 12 }]}>
        <TouchableOpacity
          style={[styles.iconBtn, { backgroundColor: colors.secondary }]}
          onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setShowFilter(true); }}
          activeOpacity={0.8}
          accessibilityLabel="Filters"
        >
          <Feather name="sliders" size={18} color={filterCount > 0 ? colors.accent : colors.foreground} />
          {filterCount > 0 && (
            <View style={[styles.filterBadge, { backgroundColor: colors.accent }]}>
              <Text style={[styles.filterBadgeText, { color: colors.accentForeground }]}>{filterCount}</Text>
            </View>
          )}
        </TouchableOpacity>

        <View style={styles.centerHeader}>
          <BrandMark size={28} />
          <BrandWord height={26} />
          {isLegend && (
            <View style={[styles.priorityBadge, { backgroundColor: colors.gold + "22" }]}>
              <Feather name="zap" size={10} color={colors.gold} />
              <Text style={[styles.priorityText, { color: colors.gold }]}>Priority</Text>
            </View>
          )}
        </View>

        <View style={[styles.likesCounter, { backgroundColor: colors.secondary }]}>
          <LikeHeart size={18} fill={colors.ice} heart={colors.accent} shadow={false} />
          <Text style={[styles.likesText, { color: colors.foreground }]}>
            {dailyLikes} {dailyLikes === 1 ? "like" : "likes"}
          </Text>
        </View>
      </View>

      <PausedBanner style={styles.pausedBanner} />

      {locationStatus === "denied" && !browseCity && (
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
          accessibilityRole="button"
        >
          <Feather name="map-pin" size={14} color={colors.accent} />
          <Text style={[styles.locationBannerText, { color: colors.foreground }]}>
            Turn on location to see people near you
          </Text>
        </TouchableOpacity>
      )}

      {browseCity && (
        <TouchableOpacity
          onPress={() => setShowFilter(true)}
          style={[styles.browsingPill, { backgroundColor: colors.secondary }]}
          accessibilityRole="button"
          accessibilityLabel={`Browsing ${browseCity}. Change location`}
        >
          <Feather name="navigation" size={12} color={colors.foreground} />
          <Text style={[styles.browsingText, { color: colors.foreground }]}>Browsing {browseCity}</Text>
        </TouchableOpacity>
      )}

      {dailyLikes === 0 && (
        <View style={[styles.lowLikesBar, { backgroundColor: colors.brand }]}>
          <LikeHeart size={20} fill={colors.brandForeground} heart={colors.brand} shadow={false} />
          <Text style={[styles.lowLikesText, { color: colors.brandForeground }]}>
            {likesAdsLeft > 0
              ? "Out of likes. Watch a short ad or complete a challenge to get more."
              : "Out of likes for today. They come back at midnight, or complete a challenge for more."}
          </Text>
          {likesAdsLeft > 0 && (
            <TouchableOpacity
              onPress={() => watchLikesAd(null, "")}
              style={[styles.lowLikesBtn, { backgroundColor: colors.brandForeground }]}
              accessibilityRole="button"
              accessibilityLabel={`Watch an ad for ${AD_RULES.EXTRA_LIKES_PER_AD} more likes`}
            >
              <Text style={[styles.lowLikesBtnText, { color: colors.brand }]}>+{AD_RULES.EXTRA_LIKES_PER_AD} likes</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      <View style={styles.content}>
        {!blocksLoaded ? (
          <View style={styles.emptyState}>
            <Text style={[styles.emptySubtitle, { color: colors.mutedForeground }]}>
              Loading profiles…
            </Text>
          </View>
        ) : showSponsored ? (
          <ScrollView
            key="sponsored"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[styles.scroll, { paddingBottom: bottomPad + 96 }]}
          >
            <SponsoredCard variant="discover" />
          </ScrollView>
        ) : !topProfile ? (
          <View style={styles.emptyState}>
            <InfinityHeart size={130} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>Guru is out looking</Text>
            <Text style={[styles.emptySubtitle, { color: colors.mutedForeground }]}>
              No one new within {formatDistanceLimit(activeFilters.maxDistance, getDistanceUnit())}
              {browseCity ? ` of ${browseCity}` : ""} right now.
              {isAtMaxDistance(activeFilters.maxDistance, getDistanceUnit())
                ? " Check back soon for new people."
                : " Widen your distance to see more people."}
            </Text>
            {!isAtMaxDistance(activeFilters.maxDistance, getDistanceUnit()) && (
              <TouchableOpacity
                onPress={() => setShowFilter(true)}
                style={[styles.expandBtn, { backgroundColor: colors.brand }]}
                activeOpacity={0.85}
              >
                <Text style={[styles.expandBtnText, { color: colors.brandForeground }]}>Widen distance</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <ScrollView
            // A new ScrollView per person, so each profile starts at the top.
            key={topProfile.id}
            ref={scrollRef}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[styles.scroll, { paddingBottom: bottomPad + 96 }]}
          >
            <View style={{ position: "relative" }}>
              <ProfileScroll
                profile={topProfile}
                sharedBoard={sharedBoardsWith(topProfile)[0]}
                onLike={paused ? () => setPausedAsk(true) : setLikeTarget}
                likesOff={paused}
                inline={{
                  target: likeTarget,
                  likesLeft: dailyLikes,
                  initialNote: pendingNote,
                  adsLeft: likesAdsLeft,
                  onSend: (note: string) => {
                    setPendingNote("");
                    handleSendLike(note);
                  },
                  onCancel: () => {
                    setPendingNote("");
                    setLikeTarget(null);
                  },
                  onWatchAd: (note: string) => watchLikesAd(likeTarget, note),
                }}
              />
              <TouchableOpacity
                onPress={() => setReportVisible(true)}
                style={{ position: "absolute", top: 0, right: 4, width: 36, height: 36, borderRadius: 18, backgroundColor: colors.secondary, alignItems: "center", justifyContent: "center" }}
                accessibilityRole="button"
                accessibilityLabel={`More options for ${topProfile.name}`}
              >
                <Feather name="more-horizontal" size={20} color={colors.foreground} />
              </TouchableOpacity>
            </View>
          </ScrollView>
        )}
      </View>

      {blocksLoaded && showSponsored && (
        <View style={[styles.floatingActions, { bottom: bottomPad + 16 }]}>
          <TouchableOpacity
            onPress={() => setShowSponsored(false)}
            style={[styles.nextBtn, { backgroundColor: colors.primary }]}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel="Continue"
          >
            <Text style={[styles.nextBtnText, { color: colors.primaryForeground }]}>Next profile</Text>
            <Feather name="arrow-right" size={18} color={colors.primaryForeground} />
          </TouchableOpacity>
        </View>
      )}

      {/* The ✕ hides while the comment box is open. */}
      {blocksLoaded && topProfile && !showSponsored && !likeTarget && (
        <View style={[styles.floatingActions, { bottom: bottomPad + 16 }]}>
          <TouchableOpacity
            onPress={handlePass}
            style={[styles.passBtn, { backgroundColor: colors.background, borderColor: colors.border }]}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel={`Pass on ${topProfile.name}`}
          >
            <Feather name="x" size={26} color={colors.mutedForeground} />
          </TouchableOpacity>
          {canRewind && (
            <TouchableOpacity
              onPress={handleRewind}
              style={[styles.rewindBtn, { backgroundColor: colors.background, borderColor: colors.border }]}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel={
                freeUndo
                  ? "Bring back the last person you passed"
                  : "Watch an ad to bring back the last person you passed"
              }
            >
              <Feather name="rotate-ccw" size={20} color={colors.brand} />
              {!freeUndo && (
                <View style={[styles.adDot, { backgroundColor: colors.brand }]}>
                  <Text style={[styles.adDotText, { color: colors.brandForeground }]}>AD</Text>
                </View>
              )}
            </TouchableOpacity>
          )}
        </View>
      )}

      {toast ? (
        <View style={[styles.toast, { backgroundColor: colors.primary }]} accessibilityLiveRegion="polite">
          <Text style={[styles.toastText, { color: colors.primaryForeground }]}>{toast}</Text>
        </View>
      ) : null}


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
            <TwoHearts size={130} />
            <Text style={[styles.matchTitle, { color: colors.foreground }]}>It's a match!</Text>
            <Text style={[styles.matchSub, { color: colors.mutedForeground }]}>
              You and {matchedName} liked each other.
            </Text>
            {matchedNote ? (
              <View style={[styles.matchNoteCard, { backgroundColor: colors.secondary }]}>
                <Text style={[styles.matchNoteText, { color: colors.foreground }]}>"{matchedNote}"</Text>
              </View>
            ) : null}
            <SlowToReplyNotice name={matchedName} badges={matchedBadges} variant="match" />
            <View style={styles.matchButtons}>
              <TouchableOpacity
                onPress={() => { dismissMatch(); router.push(`/chat/${matchedId}`); }}
                style={[styles.matchBtn, { backgroundColor: colors.primary }]}
                activeOpacity={0.85}
              >
                <Text style={[styles.matchBtnText, { color: colors.primaryForeground }]}>Say hi to {matchedName}</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={dismissMatch} style={styles.matchSkip}>
                <Text style={[styles.matchSkipText, { color: colors.mutedForeground }]}>Keep looking</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Animated.View>
      )}


      <FilterModal
        visible={showFilter}
        filters={activeFilters}
        onApply={handleApplyFilters}
        lastBrowseCityChange={lastBrowseCityChange}
        citySkipAvailable={adsLeft("citySkip") > 0}
        onSkipCityLock={handleSkipCityLock}
        onClose={() => setShowFilter(false)}
        colors={colors}
      />
      <OptionsSheet
        visible={pausedAsk}
        title="You're paused"
        message="Unpause your account to send likes. You can still look around while you're paused."
        options={[{ label: "Unpause", icon: "play-circle", onPress: unpause }]}
        onClose={() => setPausedAsk(false)}
      />
      {topProfile && (
        <ReportModal
          visible={reportVisible}
          profileId={topProfile.id}
          profileName={topProfile.name}
          onClose={() => setReportVisible(false)}
          onBlocked={() => {
            setReportVisible(false);
            setLastPassedProfile(null);
            moveOn(topProfile);
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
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
  content: { flex: 1, justifyContent: "center" },
  scroll: { paddingHorizontal: 16, paddingTop: 4 },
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
  pausedBanner: { marginHorizontal: 16, marginBottom: 8 },
  locationBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginHorizontal: 16,
    marginBottom: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
  },
  locationBannerText: { fontSize: 13, fontWeight: "600" },
  browsingPill: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    marginBottom: 8,
  },
  browsingText: { fontSize: 13, fontWeight: "600" },
  expandBtn: {
    marginTop: 8,
    height: 48,
    paddingHorizontal: 24,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  expandBtnText: { fontSize: 15, fontWeight: "600" },
  emptySubtitle: {
    fontSize: 15,
    textAlign: "center",
    lineHeight: 22,
  },
  floatingActions: {
    position: "absolute",
    left: 20,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  passBtn: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.14,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  rewindBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    elevation: 3,
  },
  toast: {
    position: "absolute",
    alignSelf: "center",
    top: 130,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },
  toastText: { fontSize: 14, fontWeight: "600" },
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
    marginHorizontal: 16,
    marginBottom: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 14,
    borderRadius: 12,
  },
  lowLikesBtn: { backgroundColor: "#fff", paddingHorizontal: 12, paddingVertical: 8, borderRadius: 14 },
  lowLikesBtnText: { fontSize: 13, fontWeight: "700" },
  nextBtn: {
    height: 52,
    paddingHorizontal: 22,
    borderRadius: 26,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    elevation: 5,
  },
  nextBtnText: { fontSize: 16, fontWeight: "700" },
  adDot: {
    position: "absolute",
    top: -6,
    right: -8,
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 6,
  },
  adDotText: { color: "#fff", fontSize: 9, fontWeight: "800" },
  lowLikesText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "500",
    flex: 1,
  },
});
