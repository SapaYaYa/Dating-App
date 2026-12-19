import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import { Image, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

import { PositiveChips } from "@/components/PositiveBadges";
import type { Profile } from "@/constants/mockData";
import type { LikeTarget } from "@/constants/prompts";
import { LikeHeart } from "@/components/BrandArt";
import { basicsDisplay } from "@/constants/profileFields";
import { PHOTO_VERIFICATION_ENABLED } from "@/constants/verification";
import { useColors } from "@/hooks/useColors";
import { formatProfileDistance } from "@/utils/discoverFilters";

type Block =
  | { kind: "photo"; index: number; uri: string }
  | { kind: "basics" }
  | { kind: "prompt"; index: number; question: string; answer: string };

/** Photo, basics, then prompts and photos alternating, like Hinge. */
export function profileBlocks(profile: Profile): Block[] {
  const blocks: Block[] = [];
  const photos = profile.images.map((uri, index) => ({ kind: "photo" as const, index, uri }));
  const prompts = profile.prompts.map((p, index) => ({ kind: "prompt" as const, index, ...p }));
  if (photos[0]) blocks.push(photos[0]);
  blocks.push({ kind: "basics" });
  let pi = 1;
  let qi = 0;
  while (pi < photos.length || qi < prompts.length) {
    if (qi < prompts.length) blocks.push(prompts[qi++]);
    if (pi < photos.length) blocks.push(photos[pi++]);
  }
  return blocks;
}

interface Props {
  profile: Profile;
  /** A Community board you're both in, shown as "Both in ...". */
  sharedBoard?: { title: string; emoji: string };
  /** Shows a heart on each photo and answer. Leave out for a read-only view. */
  onLike?: (target: LikeTarget) => void;
  /** Hide the distance row, e.g. for a like from another city. */
  hideDistance?: boolean;
  /** Liking opens a comment box right under the liked photo or answer. */
  inline?: {
    target: LikeTarget | null;
    likesLeft: number;
    /** A comment kept while an ad played. */
    initialNote?: string;
    onSend: (note: string) => void;
    onCancel: () => void;
    adsLeft?: number;
    onWatchAd?: (note: string) => void;
  };
  /** True while paused: hearts are gray and can't send likes. */
  likesOff?: boolean;
}

/** The comment box under a liked photo or answer, with the out-of-likes states. */
function InlineComposer({ name, likesLeft, initialNote = "", onSend, onCancel, adsLeft = 0, onWatchAd }: { name: string; likesLeft: number; initialNote?: string; onSend: (n: string) => void; onCancel: () => void; adsLeft?: number; onWatchAd?: (n: string) => void }) {
  const colors = useColors();
  const [note, setNote] = React.useState(initialNote);
  const out = likesLeft <= 0;
  return (
    <View style={[styles.composer, { backgroundColor: colors.card, borderColor: colors.primary }]}>
      <TextInput
        value={note}
        onChangeText={(t) => setNote(t.slice(0, 140))}
        placeholder={`Add a comment for ${name} (optional)`}
        placeholderTextColor={colors.mutedForeground}
        multiline
        style={[styles.composerInput, { color: colors.foreground, backgroundColor: colors.background, borderColor: colors.border }, ({ outlineStyle: "none" } as any)]}
        accessibilityLabel="Comment"
      />
      <View style={styles.composerRow}>
        <Text style={{ fontSize: 12, color: colors.mutedForeground, flex: 1 }}>{note.length}/140</Text>
        <TouchableOpacity onPress={onCancel} style={{ paddingHorizontal: 12, height: 40, justifyContent: "center" }}>
          <Text style={{ fontSize: 14, fontWeight: "600", color: colors.mutedForeground }}>Cancel</Text>
        </TouchableOpacity>
        {out ? (
          adsLeft > 0 ? (
            <TouchableOpacity onPress={() => onWatchAd?.(note)} style={[styles.composerSend, { backgroundColor: colors.brand, flexDirection: "row", gap: 6, alignItems: "center" }]}>
              <Feather name="play-circle" size={16} color={colors.brandForeground} />
              <Text style={{ fontSize: 14, fontWeight: "700", color: colors.brandForeground }}>Watch ad for 3 likes</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity onPress={() => router.push("/(tabs)/challenges")} style={[styles.composerSend, { backgroundColor: colors.brand }]}>
              <Text style={{ fontSize: 14, fontWeight: "700", color: colors.brandForeground }}>See challenges</Text>
            </TouchableOpacity>
          )
        ) : (
        <TouchableOpacity onPress={() => onSend(note)} style={[styles.composerSend, { backgroundColor: colors.primary }]}>
          <Text style={{ fontSize: 14, fontWeight: "700", color: colors.primaryForeground }}>{note.trim() ? "Send with comment" : "Send like"}</Text>
        </TouchableOpacity>
        )}
      </View>
      {out && (
        <Text style={{ fontSize: 13, lineHeight: 18, color: colors.mutedForeground }}>
          {adsLeft > 0
            ? "You're out of likes. Watch a short ad for 3 more, or complete a challenge. Your comment stays here."
            : "You're out of likes for today. They come back at midnight, or complete a challenge for more."}
        </Text>
      )}
    </View>
  );
}


/** A person's full profile, one block after another, for scrolling. */
export function ProfileScroll({ profile, sharedBoard, onLike, hideDistance, inline, likesOff }: Props) {
  const colors = useColors();

  const isSel = (t: LikeTarget) => !!inline?.target && inline.target.kind === t.kind && inline.target.index === t.index;
  const after = (t: LikeTarget, el: React.ReactElement) =>
    isSel(t) ? (
      <View key={el.key ?? undefined} style={{ gap: 8 }}>
        {el}
        <InlineComposer name={profile.name} likesLeft={inline!.likesLeft} initialNote={inline!.initialNote} onSend={inline!.onSend} onCancel={inline!.onCancel} adsLeft={inline!.adsLeft} onWatchAd={inline!.onWatchAd} />
      </View>
    ) : el;
  const heart = (target: LikeTarget, label: string, onPhoto: boolean) =>
    onLike ? (
      <TouchableOpacity
        onPress={() => onLike(target)}
        style={[
          styles.heart,
          onPhoto ? styles.heartOnPhoto : styles.heartOnPrompt,
          { backgroundColor: isSel(target) ? colors.primary : colors.background, borderColor: colors.border },
        ]}
        accessibilityRole="button"
        accessibilityLabel={label}
        activeOpacity={0.8}
      >
        {likesOff ? <Feather name="heart" size={onPhoto ? 24 : 22} color={colors.mutedForeground} /> : isSel(target) ? <Feather name="heart" size={onPhoto ? 24 : 22} color={colors.primaryForeground} /> : <LikeHeart size={onPhoto ? 32 : 28} fill={colors.ice} heart={colors.accent} shadow={false} />}
      </TouchableOpacity>
    ) : null;

  return (
    <View style={styles.list}>
      <Text style={[styles.name, { color: colors.foreground }]} numberOfLines={1}>
        {profile.name}
      </Text>
      {profileBlocks(profile).map((block) => {
        if (block.kind === "photo") {
          return after(block, (
            <View key={`photo-${block.index}`} style={styles.photoWrap}>
              <Image source={{ uri: block.uri }} style={styles.photo} />
              {heart(block, `Like ${profile.name}'s photo ${block.index + 1}`, true)}
            </View>
          ));
        }
        if (block.kind === "prompt") {
          return after(block, (
            <View key={`prompt-${block.index}`} style={[styles.prompt, { backgroundColor: colors.card }]}>
              <Text style={[styles.question, { color: colors.mutedForeground }]}>{block.question}</Text>
              <Text style={[styles.answer, { color: colors.foreground }]}>{block.answer}</Text>
              {heart(block, `Like ${profile.name}'s answer: ${block.question}`, false)}
            </View>
          ));
        }
        const showVerified = PHOTO_VERIFICATION_ENABLED && profile.verified;
        const basics = basicsDisplay(profile.basics);
        return (
          <React.Fragment key="basics">
          {profile.bio ? (
            <View style={[styles.basics, { borderColor: colors.border }]}>
              <Text style={[styles.bio, { color: colors.foreground, marginTop: 0 }]}>{profile.bio}</Text>
            </View>
          ) : null}
          <View style={[styles.basics, { borderColor: colors.border }]}>
            <PositiveChips badges={profile.badges} />
            {(showVerified || sharedBoard) && (
              <View style={styles.tags}>
                {showVerified && (
                  <View style={[styles.tag, { backgroundColor: colors.superLike }]}>
                    <Feather name="check-circle" size={13} color="#fff" />
                    <Text style={styles.tagText}>Verified</Text>
                  </View>
                )}
                {sharedBoard && (
                  <View style={[styles.tag, { backgroundColor: colors.secondary }]}>
                    <Text style={styles.tagEmoji}>{sharedBoard.emoji}</Text>
                    <Text style={[styles.tagText, { color: colors.foreground }]}>Both in {sharedBoard.title}</Text>
                  </View>
                )}
              </View>
            )}
            <Row icon="calendar" text={`${profile.age} years old`} />
            <Row icon="home" text={`Lives in ${profile.homeCity}`} />
            {!hideDistance && <Row icon="map-pin" text={formatProfileDistance(profile)} />}
            <Row icon="briefcase" text={profile.occupation} />
            {basics.rows.map(({ icon, text }) => <Row key={text} icon={icon} text={text} />)}
            {basics.pills.length > 0 && (
              <View style={styles.tags}>
                {basics.pills.map((t) => (
                  <View key={t} style={[styles.interest, { borderWidth: 1, borderColor: colors.border }]}>
                    <Text style={[styles.interestText, { color: colors.foreground }]}>{t}</Text>
                  </View>
                ))}
              </View>
            )}
            {profile.interests.length > 0 && <Text style={{ fontSize: 13, fontWeight: "700", color: colors.mutedForeground, marginTop: 4 }}>Interests</Text>}
            {profile.interests.length > 0 && (
              <View style={styles.tags}>
                {profile.interests.map((interest) => (
                  <View key={interest} style={[styles.interest, { backgroundColor: colors.secondary }]}>
                    <Text style={[styles.interestText, { color: colors.foreground }]}>{interest}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>
          </React.Fragment>
        );
      })}
    </View>
  );
}

function Row({ icon, text }: { icon: React.ComponentProps<typeof Feather>["name"]; text: string }) {
  const colors = useColors();
  return (
    <View style={styles.row}>
      <Feather name={icon} size={15} color={colors.mutedForeground} />
      <Text style={[styles.rowText, { color: colors.foreground }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 14 },
  photoWrap: { position: "relative" },
  photo: { width: "100%", height: 440, borderRadius: 18 },
  nameOverlay: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    padding: 18,
    paddingRight: 80,
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 18,
    backgroundColor: "rgba(0,0,0,0.35)",
  },
  name: { fontSize: 28, fontWeight: "800", paddingHorizontal: 4, marginBottom: -4 },
  heart: {
    position: "absolute",
    right: 14,
    bottom: 14,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: StyleSheet.hairlineWidth,
  },
  heartOnPhoto: {
    width: 52,
    height: 52,
    borderRadius: 26,
    shadowColor: "#000",
    shadowOpacity: 0.18,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  heartOnPrompt: { width: 48, height: 48, borderRadius: 24 },
  prompt: { borderRadius: 18, paddingHorizontal: 22, paddingTop: 22, paddingBottom: 72, gap: 8 },
  question: { fontSize: 14, fontWeight: "600" },
  answer: { fontSize: 23, lineHeight: 30, fontWeight: "700" },
  composer: { borderRadius: 18, borderWidth: 1.5, padding: 12, gap: 10 },
  composerInput: { minHeight: 64, borderRadius: 12, borderWidth: 1, padding: 10, fontSize: 15, textAlignVertical: "top" },
  composerRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  composerSend: { height: 40, paddingHorizontal: 16, borderRadius: 20, justifyContent: "center" },
  basics: { borderRadius: 18, borderWidth: 1, padding: 16, gap: 10 },
  tags: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  tag: { flexDirection: "row", alignItems: "center", gap: 5, borderRadius: 14, paddingHorizontal: 10, paddingVertical: 5 },
  tagEmoji: { fontSize: 13 },
  tagText: { color: "#fff", fontSize: 12, fontWeight: "700" },
  row: { flexDirection: "row", alignItems: "center", gap: 10 },
  rowText: { fontSize: 15, flexShrink: 1 },
  bio: { fontSize: 15, lineHeight: 22, marginTop: 4 },
  interest: { borderRadius: 14, paddingHorizontal: 12, paddingVertical: 6 },
  interestText: { fontSize: 13, fontWeight: "500" },
});
