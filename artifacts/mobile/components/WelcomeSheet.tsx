import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useState } from "react";
import { Modal, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BigHeart, InfinityHeart, LevelUpBadge, TwoHearts } from "@/components/BrandArt";
import { STORY_TITLE } from "@/constants/story";
import { useColors } from "@/hooks/useColors";

/** Set once the welcome has been finished or skipped on this phone. */
export const WELCOME_SEEN_KEY = "spark_welcome_seen";

const CARDS = [
  {
    art: "infinity",
    title: STORY_TITLE,
    body: "finiti comes from affinity, the natural pull between two people, and infinity, forever. It's attraction that's meant to last.",
  },
  {
    art: "heart",
    title: "Likes are how you show interest",
    body: "You get 5 a day, so make each one count.",
  },
  {
    art: "pair",
    title: "Like them back and it's a match",
    body: "Then you can chat.",
  },
  {
    art: "levelup",
    title: "Reply, and you'll rise",
    body: "Good conversations earn badges, levels and perks.",
  },
] as const;

/** Whether the welcome still needs showing; null while checking. */
export function useWelcomeNeeded(): [boolean | null, () => void] {
  const [needed, setNeeded] = useState<boolean | null>(null);
  useEffect(() => {
    AsyncStorage.getItem(WELCOME_SEEN_KEY)
      .then((v) => setNeeded(v !== "true"))
      .catch(() => setNeeded(false));
  }, []);
  const done = () => {
    setNeeded(false);
    AsyncStorage.setItem(WELCOME_SEEN_KEY, "true").catch(() => {});
  };
  return [needed, done];
}

/** The four-card welcome, shown once after sign-up. */
export function WelcomeSheet({ onDone }: { onDone: () => void }) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [index, setIndex] = useState(0);
  const card = CARDS[index];
  const last = index === CARDS.length - 1;

  return (
    <Modal visible animationType="fade" onRequestClose={onDone}>
      <View style={[styles.root, { backgroundColor: colors.background, paddingTop: insets.top + 12, paddingBottom: insets.bottom + 24 }]}>
        <View style={styles.topRow}>
          {!last ? (
            <TouchableOpacity onPress={onDone} style={[styles.skip, { outlineStyle: "none" } as any]} accessibilityRole="button" accessibilityLabel="Skip welcome">
              <Text style={[styles.skipText, { color: colors.mutedForeground }]}>Skip</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.skip} />
          )}
        </View>

        <View style={styles.center}>
          <View style={styles.art}>
            {card.art === "pair" ? (
              <TwoHearts size={170} />
            ) : card.art === "levelup" ? (
              <LevelUpBadge size={170} />
            ) : card.art === "heart" ? (
              <BigHeart size={170} />
            ) : (
              <InfinityHeart size={170} />
            )}
          </View>
          <Text style={[styles.title, { color: colors.foreground }]} accessibilityRole="header">
            {card.title}
          </Text>
          <Text style={[styles.body, { color: colors.mutedForeground }]}>{card.body}</Text>
        </View>

        <View style={styles.dots} accessibilityLabel={`Card ${index + 1} of ${CARDS.length}`}>
          {CARDS.map((_, i) => (
            <View
              key={i}
              style={[styles.dot, { backgroundColor: i === index ? colors.brand : colors.border }, i === index && styles.dotActive]}
            />
          ))}
        </View>

        <TouchableOpacity
          onPress={() => (last ? onDone() : setIndex(index + 1))}
          style={[styles.btn, { backgroundColor: colors.brand }]}
          accessibilityRole="button"
        >
          <Text style={[styles.btnText, { color: colors.brandForeground }]}>{last ? "Start exploring" : "Next"}</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: 28 },
  topRow: { flexDirection: "row", justifyContent: "flex-end" },
  skip: { minWidth: 64, minHeight: 44, paddingHorizontal: 12, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  skipText: { fontSize: 15, fontWeight: "700" },
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: 14 },
  art: { marginBottom: 18 },
  title: { fontSize: 26, fontWeight: "800", textAlign: "center", lineHeight: 32 },
  body: { fontSize: 17, lineHeight: 24, textAlign: "center", maxWidth: 320 },
  dots: { flexDirection: "row", justifyContent: "center", gap: 8, marginBottom: 20 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  dotActive: { width: 22 },
  btn: { borderRadius: 999, minHeight: 52, alignItems: "center", justifyContent: "center" },
  btnText: { fontSize: 16, fontWeight: "800" },
});
