import React from "react";
import Svg, { Path } from "react-native-svg";

/** Icon for the Slow to reply badge. */
export function HourglassIcon({ size = 16, color, strokeWidth = 2 }: { size?: number; color: string; strokeWidth?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M6 3h12" />
      <Path d="M6 21h12" />
      <Path d="M7 3v3a5 5 0 0 0 2.2 4.1L12 12l2.8-1.9A5 5 0 0 0 17 6V3" />
      <Path d="M7 21v-3a5 5 0 0 1 2.2-4.1L12 12l2.8 1.9A5 5 0 0 1 17 18v3" />
    </Svg>
  );
}
