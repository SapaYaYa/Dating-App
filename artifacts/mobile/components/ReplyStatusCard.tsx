import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { NegativeBadgeIcon } from "@/components/SlowToReplyNotice";
import { BADGE_LABELS, SLOW_REPLY_RULE } from "@/constants/replyBadge";
import { useReplyStatus } from "@/context/ReplyStatusContext";
import { useColors } from "@/hooks/useColors";

/** The user's own bad badges on their Profile tab, with how to remove each. */
export function ReplyStatusCard() {
  const colors = useColors();
  const { negatives, waitingOverWeek, quickRepliesToClear } = useReplyStatus();
  if (!negatives.length) return null;
  const n = quickRepliesToClear;
  return (
    <View style={[styles.card, { backgroundColor: colors.slowReplyBg }]}>
      <Text style={[styles.cardTitle, { color: colors.slowReplyTitle }]}>YOUR BADGES</Text>
      {negatives.map((b) => {
        const slow = b === "slowToReply";
        return (
          <View key={b} style={[styles.badge, { backgroundColor: colors.background }]}>
            <View style={styles.header}>
              <View style={[styles.iconWrap, { backgroundColor: colors.slowReply }]}>
                <NegativeBadgeIcon badge={b} size={19} color="#fff" />
              </View>
              <View style={styles.headerText}>
                <Text style={[styles.title, { color: colors.slowReplyTitle }]}>{BADGE_LABELS[b]}</Text>
                <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>Your matches can see this badge</Text>
              </View>
            </View>
            <Text style={[styles.todo, { color: colors.foreground }]}>
              {slow
                ? `Reply within ${SLOW_REPLY_RULE.LATE_AFTER_DAYS} days to your next ${n === 1 ? "message" : `${n} messages`} to remove this badge.`
                : `${waitingOverWeek} matches have been waiting over a week for a reply. Reply to them or unmatch to remove this badge.`}
            </Text>
            <TouchableOpacity
              onPress={() => router.push(slow ? "/(tabs)/matches" : "/waiting")}
              style={[styles.button, { backgroundColor: colors.primary }]}
              activeOpacity={0.85}
            >
              <Text style={[styles.buttonText, { color: colors.primaryForeground }]}>
                {slow ? "Go to chats" : "See who's waiting"}
              </Text>
            </TouchableOpacity>
          </View>
        );
      })}
      <View style={styles.pauseRow}>
        <Feather name="pause-circle" size={16} color={colors.slowReplyText} />
        <Text style={[styles.pause, { color: colors.slowReplyText }]}>
          Going away? Pause your account and your replies won't count while you're gone.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 16, padding: 14, gap: 10 },
  cardTitle: { fontSize: 12, fontWeight: "700", letterSpacing: 0.6, paddingHorizontal: 2 },
  badge: { borderRadius: 12, padding: 14, gap: 10 },
  header: { flexDirection: "row", alignItems: "center", gap: 10 },
  iconWrap: { width: 34, height: 34, borderRadius: 17, alignItems: "center", justifyContent: "center" },
  headerText: { flex: 1 },
  title: { fontSize: 16, fontWeight: "700" },
  subtitle: { fontSize: 13 },
  todo: { fontSize: 14, lineHeight: 20 },
  button: { height: 44, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  buttonText: { fontSize: 15, fontWeight: "600" },
  pauseRow: { flexDirection: "row", gap: 8, alignItems: "flex-start", paddingHorizontal: 2 },
  pause: { flex: 1, fontSize: 13, lineHeight: 18 },
});
