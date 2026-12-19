import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import { Modal, Pressable, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { GhostIcon } from "@/components/GhostIcon";
import { POSITIVE_ICONS, usePositiveTone } from "@/components/PositiveBadges";
import { NegativeBadgeIcon } from "@/components/SlowToReplyNotice";
import { BADGE_LABELS, SLOW_REPLY_RULE, type PositiveBadge } from "@/constants/replyBadge";
import { useReplyStatus } from "@/context/ReplyStatusContext";
import { useColors } from "@/hooks/useColors";

const POSITIVE_BODY: Record<PositiveBadge, string> = {
  quickReplier: "You've been replying within a day to almost every match who messages you.",
  alwaysReplies: "For the last 2 weeks, nobody who messaged you waited more than 3 days.",
  keepsItGoing: "You've had 3 long chats that went back and forth over several days.",
  greatChat:
    "You've kept Quick replier, Always replies and Keeps it going for 4 weeks in a row. Great Chat is now the badge people see on your profile.",
};

/**
 * One-time messages about the user's own badges: the waiting warning, getting
 * a bad badge, and earning each good badge for the first time.
 */
export function ReplyStatusSheet() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const tone = usePositiveTone();
  const {
    sheetToShow,
    markSheetSeen,
    waitingCount,
    waitingOverWeek,
    negatives,
    quickRepliesToClear,
    newPositive,
    markPositiveSeen,
  } = useReplyStatus();

  let close: () => void;
  let icon: React.ReactNode;
  let iconBg: string;
  let title: string;
  let body: React.ReactNode;
  let primary: { label: string; onPress: () => void };
  let secondary: { label: string; onPress: () => void };

  if (sheetToShow === "warning") {
    close = markSheetSeen;
    icon = <GhostIcon size={28} color={colors.slowReply} />;
    iconBg = colors.slowReplyBg;
    title = `${waitingCount} matches are waiting on you`;
    body = (
      <Text style={[styles.body, { color: colors.mutedForeground }]}>
        Reply, or unmatch if you're not interested. If a match waits more than a week, you can get
        the <Text style={{ fontWeight: "700", color: colors.foreground }}>Often doesn't reply</Text> badge.
      </Text>
    );
    primary = { label: "See who's waiting", onPress: () => { markSheetSeen(); router.push("/waiting"); } };
    secondary = { label: "Not now", onPress: markSheetSeen };
  } else if (sheetToShow === "badge" && negatives.length) {
    close = markSheetSeen;
    const badge = negatives[0];
    const slow = badge === "slowToReply";
    icon = <NegativeBadgeIcon badge={badge} size={28} color="#fff" />;
    iconBg = colors.slowReply;
    title = `You got the ${BADGE_LABELS[badge]} badge`;
    const n = quickRepliesToClear;
    body = (
      <>
        <Text style={[styles.body, { color: colors.mutedForeground }]}>
          {slow
            ? `Lately you've been taking ${SLOW_REPLY_RULE.LATE_AFTER_DAYS} days or more to reply.`
            : `${waitingOverWeek} matches have been waiting over a week for a reply.`}{" "}
          Your matches can see this badge, and your good badges are hidden until it's gone.
        </Text>
        <Text style={[styles.body, { color: colors.foreground, fontWeight: "600" }]}>
          {slow
            ? `Reply within ${SLOW_REPLY_RULE.LATE_AFTER_DAYS} days to your next ${n === 1 ? "message" : `${n} messages`} to remove it.`
            : "Reply to them or unmatch to remove it."}
        </Text>
        <Text style={[styles.body, { color: colors.mutedForeground, fontSize: 13 }]}>
          Going away? Pause your account and your replies won't count while you're gone.
        </Text>
      </>
    );
    primary = slow
      ? { label: "Go to chats", onPress: () => { markSheetSeen(); router.push("/(tabs)/matches"); } }
      : { label: "See who's waiting", onPress: () => { markSheetSeen(); router.push("/waiting"); } };
    secondary = { label: "Not now", onPress: markSheetSeen };
  } else if (newPositive) {
    close = markPositiveSeen;
    icon = <Feather name={POSITIVE_ICONS[newPositive]} size={28} color="#fff" />;
    iconBg = tone(newPositive).c;
    title = `You earned ${BADGE_LABELS[newPositive]}!`;
    body = (
      <>
        <Text style={[styles.body, { color: colors.mutedForeground }]}>{POSITIVE_BODY[newPositive]}</Text>
        <Text style={[styles.body, { color: colors.mutedForeground, fontSize: 13 }]}>
          Everyone can see it on your profile, including people in Discover.
        </Text>
      </>
    );
    primary = { label: "Nice!", onPress: markPositiveSeen };
    secondary = { label: "See my badges", onPress: () => { markPositiveSeen(); router.push("/(tabs)/profile"); } };
  } else {
    return null;
  }

  return (
    <Modal transparent animationType="slide" visible onRequestClose={close}>
      <Pressable style={styles.backdrop} onPress={close} accessibilityLabel="Close" />
      <View style={[styles.sheet, { backgroundColor: colors.background, paddingBottom: insets.bottom + 24 }]}>
        <View style={[styles.handle, { backgroundColor: colors.border }]} />
        <View style={[styles.iconWrap, { backgroundColor: iconBg }]}>{icon}</View>
        <Text style={[styles.title, { color: colors.foreground }]}>{title}</Text>
        {body}
        <TouchableOpacity
          onPress={primary.onPress}
          style={[styles.primaryBtn, { backgroundColor: colors.primary }]}
          activeOpacity={0.85}
        >
          <Text style={[styles.primaryText, { color: colors.primaryForeground }]}>{primary.label}</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={secondary.onPress} style={styles.secondaryBtn}>
          <Text style={[styles.secondaryText, { color: colors.mutedForeground }]}>{secondary.label}</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.55)" },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 22,
    paddingTop: 12,
    gap: 12,
  },
  handle: { alignSelf: "center", width: 40, height: 5, borderRadius: 3 },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 6,
  },
  title: { fontSize: 22, fontWeight: "800" },
  body: { fontSize: 15, lineHeight: 22 },
  primaryBtn: { marginTop: 8, height: 50, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  primaryText: { fontSize: 16, fontWeight: "600" },
  secondaryBtn: { height: 44, alignItems: "center", justifyContent: "center" },
  secondaryText: { fontSize: 15, fontWeight: "500" },
});
