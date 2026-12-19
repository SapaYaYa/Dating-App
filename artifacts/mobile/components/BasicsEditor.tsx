import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

import { OPTS } from "@/components/FilterModal";
import type { ProfileBasics } from "@/constants/profileFields";
import { useColors } from "@/hooks/useColors";

const HEIGHTS = Array.from({ length: 29 }, (_, i) => { const t = 56 + i; return `${Math.floor(t / 12)}'${t % 12}"`; });
type Q = { key: string; label: string; opts?: string[]; multi?: boolean; smoking?: boolean; text?: boolean };
const GROUPS: { title: string; qs: Q[] }[] = [
  { title: "About you", qs: [
    { key: "job", label: "Job", text: true },
    { key: "education", label: "Education", opts: OPTS.educationLevel },
    { key: "height", label: "Height", opts: HEIGHTS },
    { key: "ethnicity", label: "Ethnicity", opts: OPTS.ethnicity, multi: true },
    { key: "orientation", label: "Sexual orientation", opts: OPTS.sexualOrientation },
    { key: "body", label: "Body type", opts: OPTS.bodyType },
    { key: "tattoos", label: "Tattoos", opts: OPTS.tattoos },
    { key: "piercings", label: "Piercings", opts: OPTS.piercings },
  ]},
  { title: "Dating and family", qs: [
    { key: "goal", label: "Looking for", opts: OPTS.datingGoals, multi: true },
    { key: "intimacy", label: "Intimacy", opts: OPTS.intimacyPreferences },
    { key: "family", label: "Family plans", opts: OPTS.familyPlans },
    { key: "kids", label: "Has kids", opts: OPTS.hasKids },
  ]},
  { title: "Lifestyle", qs: [
    { key: "drinking", label: "Drinking", opts: OPTS.drinking },
    { key: "smoking", label: "Smoking", smoking: true },
    { key: "fitness", label: "Working out", opts: OPTS.fitness },
    { key: "diet", label: "Eating habits", opts: OPTS.diet, multi: true },
    { key: "pets", label: "Pets", opts: OPTS.pets, multi: true },
  ]},
  { title: "Beliefs and personality", qs: [
    { key: "religion", label: "Religion", opts: OPTS.religion },
    { key: "politics", label: "Political views", opts: OPTS.politicalViews },
    { key: "zodiac", label: "Zodiac sign", opts: OPTS.zodiac },
    { key: "personality", label: "Personality", opts: OPTS.personalityType, multi: true },
  ]},
  { title: "How you connect", qs: [
    { key: "comm", label: "Communication style", opts: OPTS.communicationStyle, multi: true },
    { key: "conflict", label: "Conflict style", opts: OPTS.conflictResolution },
    { key: "chores", label: "Household chores", opts: OPTS.householdChores, multi: true },
  ]},
];
const SMOKE = ["Cigarettes", "Marijuana", "Hookah", "Vaping"];
/** The Basics questions on Edit profile. Every answer is optional. */
export function BasicsEditor({ value: vals, onChange }: { value: ProfileBasics; onChange: (next: ProfileBasics) => void }) {
  const colors = useColors();
  const [open, setOpen] = useState<Q | null>(null);
  const [draft, setDraft] = useState<string[]>([]);
  const show = (q: Q) => { setDraft(vals[q.key] ?? []); setOpen(q); };
  const summary = (q: Q) => {
    const v = vals[q.key] ?? [];
    if (q.smoking) return v.includes("None") ? "Doesn't smoke" : v.map((x) => x.split(":")[0]).join(", ");
    return v.join(", ");
  };
  return (
    <View style={{ gap: 18 }}>
      <View style={{ gap: 4 }}>
        <Text style={{ fontSize: 17, fontWeight: "800", color: colors.foreground }}>Basics</Text>
        <Text style={{ fontSize: 13, lineHeight: 18, color: colors.mutedForeground }}>
          All optional. Anything you skip stays off your profile. Your age, home city and distance fill in on their own.
        </Text>
      </View>
      {GROUPS.map((g) => (
        <View key={g.title} style={{ gap: 8 }}>
          <Text style={{ fontSize: 13, fontWeight: "700", color: colors.mutedForeground }}>{g.title}</Text>
          <View style={[s.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {g.qs.map((q, i) => {
              const sum = summary(q);
              return (
                <TouchableOpacity key={q.key} onPress={() => show(q)} style={[s.row, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border }]}>
                  <Text style={[s.rowLabel, { color: colors.foreground }]}>{q.label}</Text>
                  <Text numberOfLines={1} style={[s.rowVal, { color: sum ? colors.mutedForeground : colors.primary, fontWeight: sum ? "400" : "600" }]}>{sum || "Add"}</Text>
                  <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      ))}
      <Modal visible={!!open} transparent animationType="slide" onRequestClose={() => setOpen(null)}>
        <Pressable style={s.backdrop} onPress={() => setOpen(null)} />
        {open && (
          <View style={[s.sheet, { backgroundColor: colors.background }]}>
            <View style={[s.grab, { backgroundColor: colors.border }]} />
            <Text style={{ fontSize: 20, fontWeight: "800", color: colors.foreground }}>{open.label}</Text>
            <Text style={{ fontSize: 13, color: colors.mutedForeground, marginTop: 4 }}>
              {open.multi ? "Pick all that fit. " : ""}People can filter by this. Clear it to keep it off your profile.
            </Text>
            <ScrollView style={{ maxHeight: 420, marginTop: 14 }} contentContainerStyle={{ gap: 14 }}>
              {open.text ? (
                <TextInput value={draft[0] ?? ""} onChangeText={(t) => setDraft([t])} style={[s.input, { backgroundColor: colors.input, color: colors.foreground }, { outlineStyle: "none" } as object]}
                  accessibilityLabel={open.label}
                  maxLength={60} />
              ) : open.smoking ? (
                <>
                  <Text style={{ fontSize: 14, fontWeight: "700", color: colors.foreground }}>What do you smoke? Pick all that fit.</Text>
                  <View style={s.chips}>
                    {[...SMOKE, "I don't smoke"].map((kind) => {
                      const none = kind === "I don't smoke";
                      const on = none ? draft.includes("None") : draft.some((x) => x.startsWith(kind + ":"));
                      return (
                        <TouchableOpacity key={kind} onPress={() => setDraft(none ? (on ? [] : ["None"]) : on ? draft.filter((x) => !x.startsWith(kind + ":")) : [...draft.filter((x) => x !== "None"), kind + ":Socially"])} style={[s.chip, { backgroundColor: on ? colors.primary : colors.secondary }]}>
                          <Text style={[s.chipText, { color: on ? colors.primaryForeground : colors.foreground }]}>{kind}</Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                  {draft.filter((x) => x !== "None").map((entry) => {
                    const [kind, freq] = entry.split(":");
                    return (
                      <View key={kind} style={{ gap: 8 }}>
                        <Text style={{ fontSize: 14, fontWeight: "700", color: colors.foreground }}>How often: {kind.toLowerCase()}</Text>
                        <View style={s.chips}>
                          {OPTS.smokingFreq.filter((o) => o !== "Never").map((o) => {
                            const on = freq === o;
                            return (
                              <TouchableOpacity key={o} onPress={() => setDraft(draft.map((x) => (x === entry ? `${kind}:${o}` : x)))} style={[s.chip, { backgroundColor: on ? colors.primary : colors.secondary }]}>
                                <Text style={[s.chipText, { color: on ? colors.primaryForeground : colors.foreground }]}>{o}</Text>
                              </TouchableOpacity>
                            );
                          })}
                        </View>
                      </View>
                    );
                  })}
                </>
              ) : (
                <View style={s.chips}>
                  {open.opts!.map((o) => {
                    const on = draft.includes(o);
                    return (
                      <TouchableOpacity key={o} onPress={() => setDraft(open.multi ? (on ? draft.filter((x) => x !== o) : [...draft, o]) : on ? [] : [o])} style={[s.chip, { backgroundColor: on ? colors.primary : colors.secondary }]}>
                        <Text style={[s.chipText, { color: on ? colors.primaryForeground : colors.foreground }]}>{o}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}
            </ScrollView>
            <View style={{ flexDirection: "row", gap: 10, marginTop: 18 }}>
              <TouchableOpacity onPress={() => setDraft([])} style={[s.btn, { backgroundColor: colors.secondary, flex: 1 }]}>
                <Text style={{ fontSize: 15, fontWeight: "600", color: colors.foreground }}>Clear</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => { onChange({ ...vals, [open.key]: draft.map((x) => x.trim()).filter(Boolean) }); setOpen(null); }} style={[s.btn, { backgroundColor: colors.primary, flex: 2 }]}>
                <Text style={{ fontSize: 15, fontWeight: "600", color: colors.primaryForeground }}>Done</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  card: { borderRadius: 14, borderWidth: 1, overflow: "hidden" },
  row: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 14, minHeight: 48 },
  rowLabel: { fontSize: 15, fontWeight: "500" },
  rowVal: { flex: 1, textAlign: "right", fontSize: 14 },
  backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.45)" },
  sheet: { borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: 20, paddingBottom: 34 },
  grab: { width: 40, height: 5, borderRadius: 3, alignSelf: "center", marginBottom: 14 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { minHeight: 40, paddingHorizontal: 14, borderRadius: 20, justifyContent: "center" },
  chipText: { fontSize: 14, fontWeight: "600" },
  input: { height: 48, borderRadius: 12, paddingHorizontal: 12, fontSize: 15 },
  btn: { height: 50, borderRadius: 14, alignItems: "center", justifyContent: "center" },
});
