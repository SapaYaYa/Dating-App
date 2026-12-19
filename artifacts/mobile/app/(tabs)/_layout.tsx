import { Feather } from "@expo/vector-icons";
import { BOARDS_ENABLED } from "@/constants/features";
import { BlurView } from "expo-blur";
import { Tabs } from "expo-router";
import React from "react";
import { Platform, StyleSheet, View } from "react-native";
import { useColorScheme } from "react-native";

import { LikeOutline } from "@/components/BrandArt";
import { ReplyStatusSheet } from "@/components/ReplyStatusSheet";
import { ChallengeBanner, LevelUpSheet } from "@/components/ChallengeNotices";
import { WelcomeSheet, useWelcomeNeeded } from "@/components/WelcomeSheet";
import { useApp } from "@/context/AppContext";
import { useReplyStatus } from "@/context/ReplyStatusContext";
import { useColors } from "@/hooks/useColors";

export default function TabLayout() {
  const colors = useColors();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const isIOS = Platform.OS === "ios";
  const isWeb = Platform.OS === "web";
  const [welcomeNeeded, finishWelcome] = useWelcomeNeeded();
  const { challengesUnseen } = useApp();
  const { sheetToShow, newPositive } = useReplyStatus();
  const badgeMessage = !!sheetToShow || !!newPositive;

  return (
    <>
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.brand,
        tabBarInactiveTintColor: colors.mutedForeground,
        tabBarShowLabel: false,
        tabBarStyle: {
          position: "absolute",
          backgroundColor: isIOS ? "transparent" : colors.background,
          borderTopWidth: isWeb ? 1 : StyleSheet.hairlineWidth,
          borderTopColor: colors.border,
          elevation: 0,
          height: isWeb ? 84 : 68,
        },
        tabBarBackground: () =>
          isIOS ? (
            <BlurView
              intensity={100}
              tint={isDark ? "dark" : "light"}
              style={StyleSheet.absoluteFill}
            />
          ) : isWeb ? (
            <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.background }]} />
          ) : null,
      }}
    >
      {/* Redirect-only route; keep it reachable but out of the tab bar. */}
      <Tabs.Screen name="index" options={{ href: null }} />
      <Tabs.Screen
        name="discover"
        options={{
          tabBarIcon: ({ color }) => <Feather name="layers" size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="likes"
        options={{
          tabBarIcon: ({ color }) => <LikeOutline size={26} color={color} />,
          tabBarAccessibilityLabel: "Likes",
        }}
      />
      <Tabs.Screen
        name="matches"
        options={{
          tabBarIcon: ({ color }) => <Feather name="message-circle" size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="community"
        options={{
          // Boards aren't launching yet (constants/features.ts).
          ...(BOARDS_ENABLED ? {} : { href: null }),
          tabBarIcon: ({ color }) => <Feather name="users" size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="challenges"
        options={{
          tabBarIcon: ({ color }) => (
            <View>
              <Feather name="award" size={24} color={color} />
              {challengesUnseen && (
                <View
                  accessibilityLabel="New"
                  style={[styles.dot, { backgroundColor: colors.accent, borderColor: colors.background }]}
                />
              )}
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          tabBarIcon: ({ color }) => <Feather name="user" size={24} color={color} />,
        }}
      />
    </Tabs>
    {/* The welcome comes first; badge messages wait until it's done, then level-ups. */}
    {welcomeNeeded ? (
      <WelcomeSheet onDone={finishWelcome} />
    ) : welcomeNeeded === false ? (
      badgeMessage ? <ReplyStatusSheet /> : <LevelUpSheet />
    ) : null}
    {welcomeNeeded === false && <ChallengeBanner />}
    </>
  );
}

const styles = StyleSheet.create({
  // Shows on the Challenges tab until it's opened after a challenge finishes.
  dot: { position: "absolute", top: -1, right: -3, width: 10, height: 10, borderRadius: 5, borderWidth: 2 },
});
