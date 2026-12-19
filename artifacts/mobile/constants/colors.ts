// The app's palette (kept from the Gentoo design until Finiti's colors are
// chosen): ice, sea and an orange accent. See docs/BRANDING.md. Text colors meet 4.5:1 on
// the backgrounds they're used on.
const colors = {
  light: {
    text: "#141A33",
    tint: "#3049E8",
    background: "#FFFFFF", // snow
    foreground: "#141A33", // charcoal
    card: "#F7F8FF",
    cardForeground: "#141A33",
    primary: "#3049E8", // beak orange: main buttons, white text
    primaryForeground: "#FFFFFF",
    secondary: "#EEF0FF",
    secondaryForeground: "#141A33",
    muted: "#F4F5FC",
    mutedForeground: "#555C7D", // slate
    accent: "#7C3AED", // hearts, likes, highlights
    accentForeground: "#FFFFFF",
    destructive: "#D92D20",
    destructiveForeground: "#FFFFFF",
    border: "#E2E5F4",
    input: "#F4F5FC",
    // Brand: the logo, app icon, links and the active tab.
    brand: "#3049E8", // deep sea
    brandForeground: "#FFFFFF",
    ice: "#E7E9FF", // badges and note bubbles (charcoal text)
    superLike: "#0379BA",
    gold: "#B7791F",
    green: "#2F855A",
    // Negative badges are gray; positive badges are green; Great Chat is violet.
    slowReply: "#64748B",
    slowReplyBg: "#F1F5F9",
    slowReplyTitle: "#334155",
    slowReplyText: "#475569",
    badgeGood: "#15803D",
    badgeGoodText: "#15803D",
    badgeGreat: "#7C3AED",
    badgeGreatText: "#7C3AED",
    greatChat: "#7C3AED",
    greatChatBg: "#F1EAFE",
    greatChatText: "#3B1C80",
  },
  dark: {
    text: "#EEF0FF",
    tint: "#8FA2FF",
    background: "#0A0D24", // Antarctic night
    foreground: "#EEF0FF",
    card: "#131838",
    cardForeground: "#EEF0FF",
    primary: "#8196FF", // bright beak orange, charcoal text
    primaryForeground: "#0A0D24",
    secondary: "#1B2150",
    secondaryForeground: "#EEF0FF",
    muted: "#151A40",
    mutedForeground: "#A6ADD2",
    accent: "#B48BFF",
    accentForeground: "#0A0D24",
    destructive: "#FF6B5E",
    destructiveForeground: "#17181A",
    border: "#252B5A",
    input: "#131838",
    brand: "#8FA2FF", // ice blue on night
    brandForeground: "#0A0D24",
    ice: "#2B2462",
    superLike: "#38BDF8",
    gold: "#F6C453",
    green: "#4ADE80",
    slowReply: "#94A3B8",
    slowReplyBg: "#1E2433",
    slowReplyTitle: "#CBD5E1",
    slowReplyText: "#CBD5E1",
    badgeGood: "#16A34A",
    badgeGoodText: "#4ADE80",
    badgeGreat: "#7C3AED",
    badgeGreatText: "#C4B5FD",
    greatChat: "#C4A1FF",
    greatChatBg: "#2A1E4A",
    greatChatText: "#E9DDFF",
  },
  radius: 14,
};

export default colors;
