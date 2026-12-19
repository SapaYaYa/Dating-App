import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { POSITIVE_BADGE_RULE } from "@/constants/greatChat";
import {
  BADGE_LABELS,
  discoverBadges,
  type PositiveBadge,
  type ProfileBadge,
} from "@/constants/replyBadge";
import { useReplyStatus } from "@/context/ReplyStatusContext";
import { useColors } from "@/hooks/useColors";

export const POSITIVE_ICONS: Record<PositiveBadge, React.ComponentProps<typeof Feather>["name"]> = {
  greatChat: "message-square",
  quickReplier: "zap",
  alwaysReplies: "check-circle",
  keepsItGoing: "message-circle",
};

/** Fill and text color for a good badge: green, or violet for Great Chat. */
export function usePositiveTone() {
  const colors = useColors();
  return (b: PositiveBadge) =>
    b === "greatChat"
      ? { c: colors.badgeGreat, t: colors.badgeGreatText }
      : { c: colors.badgeGood, t: colors.badgeGoodText };
}

/** Chips at the top of the Basics card (Discover and full profile). Never negative badges. */
export function PositiveChips({ badges }: { badges: ProfileBadge[] | undefined }) {
  const tone = usePositiveTone();
  const list = discoverBadges(badges);
  if (!list.length) return null;
  return (
    <View style={styles.chips}>
      {list.map((b) => (
        <View key={b} style={[styles.chip, { backgroundColor: tone(b).c }]}>
          <Feather name={POSITIVE_ICONS[b]} size={13} color="#fff" />
          <Text style={styles.chipText}>{BADGE_LABELS[b]}</Text>
        </View>
      ))}
    </View>
  );
}

/** The user's own badges card on the Profile tab. */
export function MyBadgesCard() {
  const colors = useColors();
  const tone = usePositiveTone();
  const { positives, positiveStats, negatives } = useReplyStatus();
  const r = POSITIVE_BADGE_RULE;
  const has = (b: PositiveBadge) => positives.includes(b);
  const great = has("greatChat");
  const rows: { b: PositiveBadge; note: string; prog?: [number, number] }[] = [
    {
      b: "quickReplier",
      note: has("quickReplier")
        ? "You reply within a day."
        : `Reply within a day to ${r.QUICK.MIN_QUICK} of your last ${r.QUICK.LAST} matches who message you.`,
    },
    {
      b: "alwaysReplies",
      note: has("alwaysReplies")
        ? `Nobody waits more than ${r.ALWAYS.MAX_WAIT_DAYS} days for you.`
        : `Don't leave a match waiting more than ${r.ALWAYS.MAX_WAIT_DAYS} days.`,
    },
    {
      b: "keepsItGoing",
      note: has("keepsItGoing")
        ? "You have long chats that last."
        : `Long chats: ${Math.min(positiveStats.longChats, r.KEEPS.MIN_CHATS)} of ${r.KEEPS.MIN_CHATS}`,
      prog: has("keepsItGoing") ? undefined : [positiveStats.longChats, r.KEEPS.MIN_CHATS],
    },
    {
      b: "greatChat",
      note: great
        ? "Your top badge. Everyone sees it on your profile."
        : `Hold all three for ${r.GREAT.WEEKS_IN_A_ROW} weeks in a row: ${Math.min(positiveStats.weeksHoldingAllThree, r.GREAT.WEEKS_IN_A_ROW)} of ${r.GREAT.WEEKS_IN_A_ROW} weeks`,
      prog: great ? undefined : [positiveStats.weeksHoldingAllThree, r.GREAT.WEEKS_IN_A_ROW],
    },
  ];
  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <Text style={[styles.cardTitle, { color: colors.mutedForeground }]}>Your badges</Text>
      {rows.map(({ b, note, prog }) => {
        const earned = has(b);
        return (
          <View key={b} style={styles.row}>
            <View
              style={[
                styles.rowIcon,
                earned
                  ? { backgroundColor: tone(b).c }
                  : { backgroundColor: colors.muted, borderWidth: 1, borderColor: colors.border },
              ]}
            >
              <Feather name={POSITIVE_ICONS[b]} size={18} color={earned ? "#fff" : colors.mutedForeground} />
            </View>
            <View style={{ flex: 1, gap: 3 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                <Text style={[styles.rowTitle, { color: earned ? colors.foreground : colors.mutedForeground }]}>
                  {BADGE_LABELS[b]}
                </Text>
                {earned && <Feather name="check" size={15} color={tone(b).t} />}
              </View>
              <Text style={[styles.rowNote, { color: colors.mutedForeground }]}>{note}</Text>
              {prog && (
                <View style={[styles.track, { backgroundColor: colors.muted }]}>
                  <View
                    style={{
                      width: `${Math.min(1, prog[0] / prog[1]) * 100}%`,
                      height: "100%",
                      borderRadius: 3,
                      backgroundColor: tone(b).c,
                    }}
                  />
                </View>
              )}
            </View>
          </View>
        );
      })}
      <Text style={[styles.foot, { color: colors.mutedForeground }]}>
        {negatives.length
          ? "Your good badges are hidden until your other badge is gone."
          : great
            ? "Others see only Great Chat, since it includes the other three."
            : "Everyone can see the badges you've earned, including people in Discover."}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  chip: { flexDirection: "row", alignItems: "center", gap: 5, borderRadius: 14, paddingHorizontal: 10, paddingVertical: 5 },
  chipText: { color: "#fff", fontSize: 12, fontWeight: "700" },
  card: { borderRadius: 16, borderWidth: 1, padding: 16, gap: 14 },
  cardTitle: { fontSize: 13, fontWeight: "700" },
  row: { flexDirection: "row", gap: 12, alignItems: "flex-start" },
  rowIcon: { width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center" },
  rowTitle: { fontSize: 16, fontWeight: "700" },
  rowNote: { fontSize: 13, lineHeight: 18 },
  track: { height: 6, borderRadius: 3, overflow: "hidden", marginTop: 4 },
  foot: { fontSize: 12, lineHeight: 17 },
});
