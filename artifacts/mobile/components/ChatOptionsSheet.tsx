import { Feather } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import { Modal, Pressable, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";

type Action = "report" | "unmatch";

interface Props {
  visible: boolean;
  name: string;
  onClose: () => void;
  onReport: () => void;
  onUnmatch: () => void;
}

// Unmatching already hides both people from each other for good, so there's
// no separate Block option.
const UNMATCH_CONFIRM = {
  title: "Unmatch {name}?",
  body: "Your chat ends and you won't see each other on finiti again. {name} won't get a notification.",
  button: "Unmatch",
};

/** The chat's "…" menu: Unmatch (with a confirm step) and Report. */
export function ChatOptionsSheet({ visible, name, onClose, onReport, onUnmatch }: Props) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    if (visible) setConfirming(false);
  }, [visible]);

  const choose = (action: Action) => {
    if (action === "report") {
      onClose();
      onReport();
      return;
    }
    setConfirming(true);
  };

  const confirm = () => {
    onClose();
    onUnmatch();
  };

  const options: { action: Action; icon: React.ComponentProps<typeof Feather>["name"]; label: string; sub: string }[] = [
    { action: "unmatch", icon: "user-x", label: `Unmatch ${name}`, sub: "End the chat. You won't see each other again." },
    { action: "report", icon: "flag", label: `Report ${name}`, sub: "Tell us about a problem. This also unmatches you." },
  ];

  return (
    <Modal transparent animationType="fade" visible={visible} onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Close menu" />
      <View style={[styles.sheet, { backgroundColor: colors.background, paddingBottom: insets.bottom + 16 }]}>
        {confirming ? (
          <View style={styles.confirm}>
            <Text style={[styles.confirmTitle, { color: colors.foreground }]}>
              {UNMATCH_CONFIRM.title.replace("{name}", name)}
            </Text>
            <Text style={[styles.confirmBody, { color: colors.mutedForeground }]}>
              {UNMATCH_CONFIRM.body.replace(/\{name\}/g, name)}
            </Text>
            <TouchableOpacity
              onPress={confirm}
              style={[styles.confirmBtn, { backgroundColor: colors.destructive }]}
              activeOpacity={0.85}
            >
              <Text style={[styles.confirmBtnText, { color: colors.destructiveForeground }]}>
                {UNMATCH_CONFIRM.button}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setConfirming(false)} style={styles.cancelBtn}>
              <Text style={[styles.cancelText, { color: colors.mutedForeground }]}>Cancel</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            {options.map((o) => (
              <TouchableOpacity
                key={o.action}
                onPress={() => choose(o.action)}
                style={[styles.option, { borderBottomColor: colors.border }]}
                activeOpacity={0.7}
              >
                <Feather name={o.icon} size={18} color={colors.destructive} />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.optionText, { color: colors.destructive }]}>{o.label}</Text>
                  <Text style={[styles.optionSub, { color: colors.mutedForeground }]}>{o.sub}</Text>
                </View>
              </TouchableOpacity>
            ))}
            <TouchableOpacity onPress={onClose} style={styles.cancelBtn}>
              <Text style={[styles.cancelText, { color: colors.mutedForeground }]}>Cancel</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.45)" },
  sheet: { borderTopLeftRadius: 20, borderTopRightRadius: 20, paddingTop: 8, paddingHorizontal: 16 },
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    height: 68,
    paddingHorizontal: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  optionText: { fontSize: 16, fontWeight: "600" },
  optionSub: { fontSize: 13, marginTop: 2 },
  confirm: { paddingTop: 12, gap: 10 },
  confirmTitle: { fontSize: 20, fontWeight: "800" },
  confirmBody: { fontSize: 15, lineHeight: 22 },
  confirmBtn: { marginTop: 8, height: 50, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  confirmBtnText: { fontSize: 16, fontWeight: "600" },
  cancelBtn: { height: 48, alignItems: "center", justifyContent: "center" },
  cancelText: { fontSize: 15, fontWeight: "500" },
});
