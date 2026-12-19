import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { DEMO_MODE } from "@/constants/demo";
import { useColors } from "@/hooks/useColors";

/**
 * The preview's sample of a native ad in the Discover card. The real ad and
 * its image come from the ad network once ads are wired up.
 */
function SampleAd() {
  const colors = useColors();
  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]} accessibilityLabel="Sponsored">
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        <View style={{ width: 36, height: 36, borderRadius: 8, backgroundColor: "#B45309", alignItems: "center", justifyContent: "center" }}>
          <Feather name="coffee" size={18} color="#fff" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 15, fontWeight: "700", color: colors.foreground }}>Brightside Coffee</Text>
          <Text style={{ fontSize: 12, color: colors.mutedForeground }}>Sponsored</Text>
        </View>
        <Feather name="info" size={16} color={colors.mutedForeground} />
      </View>
      <View style={{ width: "100%", height: 300, borderRadius: 12, backgroundColor: "#B4530922", alignItems: "center", justifyContent: "center" }}>
        <Feather name="coffee" size={72} color="#B45309" />
      </View>
      <Text style={[styles.title, { color: colors.foreground }]}>First date? Make it coffee.</Text>
      <Text style={[styles.body, { color: colors.mutedForeground }]}>Two drinks for the price of one, every weekday after 3 pm.</Text>
      <View style={{ height: 44, borderRadius: 12, borderWidth: 1, borderColor: colors.border, alignItems: "center", justifyContent: "center" }}>
        <Text style={{ fontSize: 15, fontWeight: "600", color: colors.foreground }}>Learn more</Text>
      </View>
    </View>
  );
}

interface Props {
  /** "discover" fills the profile area; "board" sits between posts. */
  variant: "discover" | "board";
}

/**
 * A sample sponsored item, always labeled "Sponsored". In the phone app this
 * becomes the ad network's native ad, using non-personalized ads only.
 */
export function SponsoredCard({ variant }: Props) {
  const colors = useColors();
  const large = variant === "discover";
  if (DEMO_MODE && large) return <SampleAd />;
  return (
    <View
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
      accessibilityLabel="Sponsored"
    >
      <View style={styles.header}>
        <View style={[styles.tag, { backgroundColor: colors.secondary }]}>
          <Text style={[styles.tagText, { color: colors.mutedForeground }]}>Sponsored</Text>
        </View>
      </View>
      <View style={[styles.media, { height: large ? 280 : 140, backgroundColor: colors.secondary }]}>
        <Feather name="image" size={large ? 48 : 32} color={colors.mutedForeground} />
      </View>
      <Text style={[styles.title, { color: colors.foreground }]}>Sample ad</Text>
      <Text style={[styles.body, { color: colors.mutedForeground }]}>
        A real ad appears here in the phone app.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 16, borderWidth: 1, padding: 14, gap: 10 },
  header: { flexDirection: "row" },
  tag: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  tagText: { fontSize: 11, fontWeight: "700", letterSpacing: 0.3 },
  media: { borderRadius: 12, alignItems: "center", justifyContent: "center" },
  title: { fontSize: 17, fontWeight: "700" },
  body: { fontSize: 14, lineHeight: 20 },
});
