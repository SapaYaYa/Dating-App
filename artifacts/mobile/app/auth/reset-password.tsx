import { Feather } from "@expo/vector-icons";
import { sendPasswordResetEmail } from "firebase/auth";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";
import { auth, firebaseErrorCode } from "@/lib/firebase";

function resetError(error: unknown): string {
  const code = firebaseErrorCode(error);
  if (code === "auth/invalid-email") return "Enter a valid email address.";
  if (code === "auth/too-many-requests") return "Too many attempts. Please wait a moment and try again.";
  if (code === "auth/network-request-failed") return "A network error occurred. Please check your connection.";
  return "Could not send the reset email. Please try again.";
}

export default function ResetPasswordScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { email: initialEmail } = useLocalSearchParams<{ email?: string }>();
  const [email, setEmail] = useState(typeof initialEmail === "string" ? initialEmail : "");
  const [stage, setStage] = useState<"email" | "sent">("email");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const sendLink = async () => {
    if (busy) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Enter a valid email address.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setStage("sent");
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (err) {
      // Firebase does not reveal whether an account exists (email enumeration
      // protection), so "user not found" is treated as success.
      if (firebaseErrorCode(err) === "auth/user-not-found") {
        setStage("sent");
      } else {
        setError(resetError(err));
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView
          contentContainerStyle={[styles.scroll, {
            paddingTop: insets.top + (Platform.OS === "web" ? 67 : 24),
            paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 24),
          }]}
          keyboardShouldPersistTaps="handled"
        >
          <TouchableOpacity
            onPress={() => router.replace("/auth/login")}
            accessibilityRole="button"
            accessibilityLabel="Back to sign in"
            style={styles.back}
          >
            <Feather name="arrow-left" size={22} color={colors.foreground} />
            <Text style={[styles.backText, { color: colors.foreground }]}>Back to sign in</Text>
          </TouchableOpacity>

          <View style={[styles.icon, { backgroundColor: colors.primary + "18" }]}>
            <Feather name={stage === "sent" ? "mail" : "lock"} size={30} color={colors.primary} />
          </View>
          <Text style={[styles.title, { color: colors.foreground }]}>Reset your password</Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            {stage === "email"
              ? "Enter your account email and we'll send you a link to choose a new password."
              : `If an account exists for ${email.trim()}, a reset link is on its way. Open it to choose a new password, then sign in.`}
          </Text>

          {stage === "email" && (
            <TextInput
              style={[styles.input, { backgroundColor: colors.input, borderColor: colors.border, color: colors.foreground }]}
              placeholder="Email address"
              placeholderTextColor={colors.mutedForeground}
              value={email}
              onChangeText={(value) => { setEmail(value); setError(""); }}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              accessibilityLabel="Account email address"
            />
          )}

          {error ? (
            <View style={[styles.errorBox, { backgroundColor: colors.destructive + "18" }]}>
              <Feather name="alert-circle" size={16} color={colors.destructive} />
              <Text style={[styles.errorText, { color: colors.destructive }]}>{error}</Text>
            </View>
          ) : null}

          <TouchableOpacity
            onPress={stage === "email" ? sendLink : () => router.replace("/auth/login")}
            disabled={busy}
            style={[styles.button, { backgroundColor: colors.primary, opacity: busy ? 0.6 : 1 }]}
            accessibilityRole="button"
          >
            {busy ? <ActivityIndicator color={colors.primaryForeground} /> : (
              <Text style={[styles.buttonText, { color: colors.primaryForeground }]}>
                {stage === "email" ? "Send reset link" : "Back to sign in"}
              </Text>
            )}
          </TouchableOpacity>

          {stage === "sent" && (
            <TouchableOpacity onPress={sendLink} disabled={busy} style={styles.resend} accessibilityRole="button">
              <Text style={{ color: colors.primary }}>Resend link</Text>
            </TouchableOpacity>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { flexGrow: 1, paddingHorizontal: 24 },
  back: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 40 },
  backText: { fontSize: 14, fontWeight: "600" },
  icon: { width: 64, height: 64, borderRadius: 18, justifyContent: "center", alignItems: "center", marginBottom: 24 },
  title: { fontSize: 28, fontWeight: "800", marginBottom: 8 },
  subtitle: { fontSize: 15, lineHeight: 22, marginBottom: 28 },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 14, fontSize: 15, marginBottom: 14 },
  passwordRow: { borderWidth: 1, borderRadius: 12, flexDirection: "row", alignItems: "center", paddingRight: 14, marginBottom: 14 },
  passwordInput: { flex: 1, paddingHorizontal: 14, paddingVertical: 14, fontSize: 15 },
  button: { borderRadius: 14, paddingVertical: 16, alignItems: "center", marginTop: 8 },
  buttonText: { fontSize: 16, fontWeight: "700" },
  resend: { alignSelf: "center", padding: 16, marginTop: 8 },
  errorBox: { flexDirection: "row", alignItems: "center", gap: 8, padding: 12, borderRadius: 10, marginBottom: 14 },
  errorText: { flex: 1, fontSize: 13 },
});