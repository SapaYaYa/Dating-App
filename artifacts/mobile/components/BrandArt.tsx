import React from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";

import { useColors } from "@/hooks/useColors";

// Finiti's placeholder brand art: hearts for likes and an ∞ (infinity) mark
// for the brand. Simple shapes until Guru, the mascot, and the final logo are
// designed by an illustrator.

/** A heart centered in a 200 x 200 box. */
const HEART =
  "M100 150 C 64 126, 48 106, 52 84 C 56 64, 74 56, 88 60 C 94 62, 98 66, 100 72 C 102 66, 106 62, 112 60 C 126 56, 144 64, 148 84 C 152 106, 136 126, 100 150 Z";

/** The ∞ symbol, centered in a 200 x 200 box. */
const INFINITY =
  "M100 100 C 84 76, 44 72, 40 100 C 44 128, 84 124, 100 100 C 116 76, 156 72, 160 100 C 156 128, 116 124, 100 100 Z";

/** The like button: a heart on a round badge. */
export function LikeHeart({
  size = 24,
  fill,
  heart,
  shadow = true,
}: {
  size?: number;
  fill: string;
  heart: string;
  shadow?: boolean;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      {shadow && <Circle cx="100" cy="108" r="78" fill="rgba(0,0,0,0.22)" />}
      <Circle cx="100" cy="100" r="78" fill={fill} />
      <Path d={HEART} fill={heart} transform="translate(100 104) scale(0.72) translate(-100 -104)" />
    </Svg>
  );
}

/** Outline heart for the Likes tab, drawn in the tab's color. */
export function LikeOutline({ size = 24, color }: { size?: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      <Path d={HEART} fill="none" stroke={color} strokeWidth={16} strokeLinejoin="round" transform="translate(100 104) scale(1.15) translate(-100 -104)" />
    </Svg>
  );
}

/** The brand mark next to "finiti": an ∞ on a round badge. */
export function BrandMark({ size = 26, fill, ink }: { size?: number; fill?: string; ink?: string }) {
  const colors = useColors();
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      <Circle cx="100" cy="100" r="96" fill={fill ?? colors.brand} />
      <Path d={INFINITY} fill="none" stroke={ink ?? colors.background} strokeWidth={18} strokeLinejoin="round" />
    </Svg>
  );
}

/** A soft circle behind large art, so it reads in light and dark mode. */
function Glow({ size, children }: { size: number; children: React.ReactNode }) {
  const colors = useColors();
  return (
    <View style={[styles.glow, { width: size, height: size, borderRadius: size / 2, backgroundColor: colors.ice }]}>
      {children}
    </View>
  );
}

/** Large art: an ∞ with a heart at its center (welcome, empty states, "Why Finiti?"). */
export function InfinityHeart({ size = 160 }: { size?: number }) {
  const colors = useColors();
  return (
    <Glow size={size * 1.15}>
      <Svg width={size} height={size} viewBox="0 0 200 200" accessibilityLabel="An infinity sign with a heart">
        <Path d={INFINITY} fill="none" stroke={colors.brand} strokeWidth={14} strokeLinejoin="round" />
        <Path d={HEART} fill={colors.accent} transform="translate(100 104) scale(0.36) translate(-100 -104)" />
      </Svg>
    </Glow>
  );
}

/** Large art: one heart (the "likes" welcome card). */
export function BigHeart({ size = 160 }: { size?: number }) {
  const colors = useColors();
  return (
    <Glow size={size * 1.15}>
      <Svg width={size} height={size} viewBox="0 0 200 200" accessibilityLabel="A heart">
        <Path d={HEART} fill={colors.accent} />
      </Svg>
    </Glow>
  );
}

/** Large art: two hearts overlapping, shown when two people match. */
export function TwoHearts({ size = 160 }: { size?: number }) {
  const colors = useColors();
  return (
    <Glow size={size * 1.15}>
      <Svg width={size} height={size} viewBox="0 0 200 200" accessibilityLabel="Two hearts together">
        <Path d={HEART} fill={colors.brand} transform="translate(-22 0) scale(0.8) translate(25 26)" />
        <Path d={HEART} fill={colors.accent} opacity={0.92} transform="translate(22 0) scale(0.8) translate(25 26)" />
      </Svg>
    </Glow>
  );
}

const styles = StyleSheet.create({
  glow: { alignItems: "center", justifyContent: "center" },
});
