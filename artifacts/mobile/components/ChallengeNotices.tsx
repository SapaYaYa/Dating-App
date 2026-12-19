import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect } from "react";
import { Modal, Pressable, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { LevelUpBadge } from "@/components/BrandArt";
import { LEVELS, levelInfo } from "@/constants/challenges";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const BANNER_MS = 5000;

/** Top banner when a challenge finishes. Tapping it opens Challenges. */
export function ChallengeBanner() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { justCompleted, dismissCompleted } = useApp();

  useEffect(() => {
    if (!justCompleted) return;
    const t = setTimeout(dismissCompleted, BANNER_MS);
    return () => clearTimeout(t);
  }, [justCompleted]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!justCompleted) return null;
  const likes = justCompleted.likes ?? 0;
  return (
    <View pointerEvents="box-none" style={[StyleSheet.absoluteFill, { zIndex: 50 }]}>
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => { dismissCompleted(); router.push("/(tabs)/challenges"); }}
        accessibilityRole="button"
        accessibilityLabel={`Challenge complete: ${justCompleted.title}. Open Challenges`}
        style={[styles.banner, { top: insets.top + 58, backgroundColor: colors.card, borderColor: colors.border, shadowColor: "#000" }]}
      >
        <View style={[styles.check, { backgroundColor: colors.green }]}>
          <Feather name="check" size={16} color="#fff" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.bTitle, { color: colors.foreground }]}>Challenge complete: {justCompleted.title}</Text>
          <View style={styles.rewards}>
            <Feather name="star" size={12} color={colors.gold} />
            <Text style={[styles.bReward, { color: colors.gold }]}>+{justCompleted.points} XP</Text>
            {likes > 0 && (
              <>
                <Feather name="heart" size={12} color={colors.accent} style={{ marginLeft: 8 }} />
                <Text style={[styles.bReward, { color: colors.accent }]}>+{likes} {likes === 1 ? "like" : "likes"}</Text>
              </>
            )}
          </View>
        </View>
        <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
      </TouchableOpacity>
    </View>
  );
}

/** "You're now a <Level>!" when the user reaches a new level. */
export function LevelUpSheet() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { levelUp, dismissLevelUp } = useApp();
  if (!levelUp) return null;
  const info = levelInfo(levelUp);
  const next = levelUp < LEVELS.length ? LEVELS[levelUp] : null;
  const unlock = "unlock" in info ? info.unlock : undefined;
  const nextUnlock = next && "unlock" in next ? next.unlock : undefined;
  return (
    <Modal transparent animationType="slide" visible onRequestClose={dismissLevelUp}>
      <Pressable style={styles.backdrop} onPress={dismissLevelUp} accessibilityLabel="Close" />
      <View style={[styles.sheet, { backgroundColor: colors.background, paddingBottom: insets.bottom + 24 }]}>
        <View style={[styles.handle, { backgroundColor: colors.border }]} />
        <View style={{ alignItems: "center", marginTop: 8 }}>
          <LevelUpBadge size={120} />
        </View>
        <Text style={[styles.kicker, { color: colors.accent }]}>LEVEL {levelUp}</Text>
        <Text style={[styles.title, { color: colors.foreground }]}>You're now a {info.name}!</Text>
        <Text style={[styles.body, { color: colors.mutedForeground }]}>
          You reached {info.xp.toLocaleString()} XP by replying, having real conversations and sending thoughtful likes.
        </Text>
        {unlock && (
          <View style={[styles.unlock, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Feather name={unlock.icon} size={18} color={colors.primary} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.uTitle, { color: colors.foreground }]}>{unlock.title}</Text>
              <Text style={[styles.uBody, { color: colors.mutedForeground }]}>{unlock.body}</Text>
            </View>
          </View>
        )}
        {next && (
          <Text style={[styles.next, { color: colors.mutedForeground }]}>
            Next: {next.name} at {next.xp.toLocaleString()} XP
            {nextUnlock ? `, with ${nextUnlock.title.charAt(0).toLowerCase()}${nextUnlock.title.slice(1)}` : ""}.
          </Text>
        )}
        <TouchableOpacity
          onPress={() => { dismissLevelUp(); router.push("/(tabs)/challenges"); }}
          style={[styles.primaryBtn, { backgroundColor: colors.primary }]}
          activeOpacity={0.85}
        >
          <Text style={[styles.primaryText, { color: colors.primaryForeground }]}>See my progress</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={dismissLevelUp} style={styles.secondaryBtn}>
          <Text style={[styles.secondaryText, { color: colors.mutedForeground }]}>Nice!</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  banner: { position: "absolute", left: 12, right: 12, flexDirection: "row", alignItems: "center", gap: 12, borderRadius: 16, borderWidth: 1, paddingVertical: 12, paddingHorizontal: 14, shadowOpacity: 0.15, shadowRadius: 16, shadowOffset: { width: 0, height: 6 }, elevation: 6 },
  check: { width: 30, height: 30, borderRadius: 15, alignItems: "center", justifyContent: "center" },
  bTitle: { fontSize: 14, fontWeight: "700" },
  rewards: { flexDirection: "row", alignItems: "center", gap: 3, marginTop: 3 },
  bReward: { fontSize: 13, fontWeight: "600" },
  backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.55)" },
  sheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 22, paddingTop: 12, gap: 10 },
  handle: { alignSelf: "center", width: 40, height: 5, borderRadius: 3 },
  kicker: { textAlign: "center", fontSize: 12, fontWeight: "800", letterSpacing: 1.2, marginTop: 4 },
  title: { textAlign: "center", fontSize: 24, fontWeight: "800" },
  body: { textAlign: "center", fontSize: 15, lineHeight: 22 },
  unlock: { flexDirection: "row", alignItems: "center", gap: 12, borderWidth: 1, borderRadius: 14, padding: 14, marginTop: 4 },
  uTitle: { fontSize: 15, fontWeight: "700" },
  uBody: { fontSize: 13, marginTop: 2 },
  next: { textAlign: "center", fontSize: 13, marginTop: 2 },
  primaryBtn: { marginTop: 6, height: 50, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  primaryText: { fontSize: 16, fontWeight: "600" },
  secondaryBtn: { height: 44, alignItems: "center", justifyContent: "center" },
  secondaryText: { fontSize: 15, fontWeight: "500" },
});
