import React from "react";
import { Image, StyleSheet, View, useColorScheme } from "react-native";
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from "react-native-svg";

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


// The logo (the ribbon) and the "finiti" wordmark, in light and dark versions.
// These are interim images until a professional vector redraw (see
// docs/GO_LIVE_CHECKLIST.md).
const LOGO = {
  light: require("@/assets/images/brand/mark-light.png"),
  dark: require("@/assets/images/brand/mark-dark.png"),
};
const WORDMARK = {
  light: require("@/assets/images/brand/word-light.png"),
  dark: require("@/assets/images/brand/word-dark.png"),
};

function useMode(): "light" | "dark" {
  return useColorScheme() === "dark" ? "dark" : "light";
}

/** The brand mark next to "finiti". */
export function BrandMark({ size = 26 }: { size?: number }) {
  return (
    <Image
      source={LOGO[useMode()]}
      style={{ width: size * 1.15, height: size * 1.15 }}
      resizeMode="contain"
      accessibilityIgnoresInvertColors
    />
  );
}

const WORD_ASPECT = 2.515;

/** The "finiti" wordmark. */
export function BrandWord({ height = 30 }: { height?: number }) {
  return (
    <Image
      source={WORDMARK[useMode()]}
      style={{ width: height * WORD_ASPECT, height }}
      resizeMode="contain"
      accessibilityLabel="finiti"
    />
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

/** Large art: an ∞ with a heart at its center (welcome, empty states, "Why finiti?"). */
export function InfinityHeart({ size = 160 }: { size?: number }) {
  return (
    <Glow size={size * 1.15}>
      <Image source={LOGO[useMode()]} style={{ width: size * 0.8, height: size * 0.8 }} resizeMode="contain" accessibilityLabel="The finiti logo" />
    </Glow>
  );
}

/** Large art: the level-up badge (welcome card 4). */
export function LevelUpBadge({ size = 160 }: { size?: number }) {
  const colors = useColors();
  return (
    <Glow size={size * 1.15}>
      <Svg width={size} height={size} viewBox="0 0 200 200" accessibilityLabel="A level-up badge">
        <Defs>
          <LinearGradient id="lvl" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={colors.brand} />
            <Stop offset="1" stopColor={colors.accent} />
          </LinearGradient>
        </Defs>
        <Circle cx="100" cy="100" r="58" fill="url(#lvl)" />
        <Path d="M74 124 L100 100 L126 124" fill="none" stroke="#FFFFFF" strokeOpacity={0.55} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
        <Path d="M74 96 L100 72 L126 96" fill="none" stroke="#FFFFFF" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
        <Path d="M156 52 l4 9 9 4 -9 4 -4 9 -4 -9 -9 -4 9 -4z" fill="#38BDF8" />
        <Path d="M44 140 l3 6 6 3 -6 3 -3 6 -3 -6 -6 -3 6 -3z" fill="#38BDF8" />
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
