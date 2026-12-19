import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { GhostIcon } from "@/components/GhostIcon";
import { HourglassIcon } from "@/components/HourglassIcon";
import { POSITIVE_ICONS, usePositiveTone } from "@/components/PositiveBadges";
import {
  BADGE_LABELS,
  isNegative,
  visibleBadges,
  type NegativeBadge,
  type PositiveBadge,
  type ProfileBadge,
} from "@/constants/replyBadge";
import { useColors } from "@/hooks/useColors";

export function hasNegativeBadge(badges: ProfileBadge[] | undefined): boolean {
  return visibleBadges(badges).some(isNegative);
}

export function NegativeBadgeIcon({ badge, size, color }: { badge: NegativeBadge; size: number; color: string }) {
  return badge === "slowToReply" ? <HourglassIcon size={size} color={color} /> : <GhostIcon size={size} color={color} />;
}

interface Props {
  name: string;
  badges: ProfileBadge[] | undefined;
  /** "match" for the It's a Match pop-up, "chat" for the bar at the top of a chat. */
  variant: "match" | "chat";
  onDismiss?: () => void;
}

/**
 * A match's badges: the big icon and name on the match pop-ups, or a slim bar
 * at the top of a chat (bad badges only). Bad badges are gray; good badges
 * are green, Great Chat violet. Never used in Discover before a match.
 */
export function SlowToReplyNotice({ name, badges, variant, onDismiss }: Props) {
  const colors = useColors();
  const tone = usePositiveTone();
  const shown = visibleBadges(badges);
  const negatives = shown.filter(isNegative);
  const positives = shown.filter((b): b is PositiveBadge => !isNegative(b));

  if (variant === "chat") {
    if (!negatives.length) return null;
    return (
      <View accessibilityRole="alert" style={[styles.container, { backgroundColor: colors.slowReplyBg }]}>
        {negatives.map((b) => (
          <View key={b} style={styles.chatItem}>
            <View style={[styles.iconWrap, { backgroundColor: colors.background }]}>
              <NegativeBadgeIcon badge={b} size={17} color={colors.slowReply} />
            </View>
            <Text style={[styles.title, { color: colors.slowReplyTitle }]}>{BADGE_LABELS[b]}</Text>
          </View>
        ))}
        <View style={{ flex: 1 }} />
        {onDismiss && (
          <TouchableOpacity onPress={onDismiss} style={styles.dismiss} accessibilityRole="button" accessibilityLabel="Dismiss">
            <Feather name="x" size={18} color={colors.slowReply} />
          </TouchableOpacity>
        )}
      </View>
    );
  }

  if (negatives.length) {
    return (
      <View
        accessibilityRole="alert"
        accessibilityLabel={`${name} has the ${negatives.map((b) => BADGE_LABELS[b]).join(" and ")} badge`}
        style={[styles.bigWrap, { flexDirection: "row", alignItems: "flex-start", backgroundColor: colors.slowReplyBg, borderColor: colors.slowReply + "55" }]}
      >
        {negatives.map((b, i) => (
          <React.Fragment key={b}>
            {i > 0 && <View style={{ width: 1, alignSelf: "stretch", backgroundColor: colors.slowReply + "33" }} />}
            <View style={styles.cell}>
              <View style={[styles.bigIcon, { backgroundColor: colors.slowReply }]}>
                <NegativeBadgeIcon badge={b} size={30} color="#FFFFFF" />
              </View>
              <Text style={[styles.bigLabel, { color: colors.slowReplyTitle, fontSize: negatives.length > 1 ? 15 : 17 }]}>
                {BADGE_LABELS[b]}
              </Text>
            </View>
          </React.Fragment>
        ))}
      </View>
    );
  }

  if (!positives.length) return null;
  const single = positives.length === 1;
  return (
    <View accessibilityLabel={`${name}'s badges: ${positives.map((b) => BADGE_LABELS[b]).join(", ")}`} style={{ width: "100%", flexDirection: "row", gap: 8 }}>
      {positives.map((b) => (
        <View key={b} style={[styles.bigWrap, { flex: 1, width: undefined, paddingHorizontal: 8, backgroundColor: tone(b).c + "14", borderColor: tone(b).c + "55" }]}>
          <View style={[styles.bigIcon, { backgroundColor: tone(b).c }, !single && { width: 48, height: 48, borderRadius: 24 }]}>
            <Feather name={POSITIVE_ICONS[b]} size={single ? 26 : 22} color="#fff" />
          </View>
          <Text style={[styles.bigLabel, { color: tone(b).t, fontSize: single ? 17 : 14 }]}>{BADGE_LABELS[b]}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bigWrap: { width: "100%", alignItems: "center", gap: 8, borderRadius: 18, borderWidth: 1, paddingVertical: 14, paddingHorizontal: 14 },
  cell: { flex: 1, alignItems: "center", gap: 8 },
  bigIcon: { width: 56, height: 56, borderRadius: 28, alignItems: "center", justifyContent: "center" },
  bigLabel: { fontSize: 17, fontWeight: "800", textAlign: "center" },
  container: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 12,
    borderRadius: 14,
    paddingVertical: 10,
    paddingLeft: 14,
    paddingRight: 4,
  },
  chatItem: { flexDirection: "row", alignItems: "center", gap: 8 },
  iconWrap: { width: 30, height: 30, borderRadius: 15, alignItems: "center", justifyContent: "center" },
  title: { fontSize: 14, fontWeight: "700" },
  dismiss: { width: 44, height: 44, marginVertical: -8, alignItems: "center", justifyContent: "center" },
});
