import { useAuth as useClerkAuth, useUser } from "@clerk/expo";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { setAuthTokenGetter } from "@workspace/api-client-react";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { Platform } from "react-native";

import { MOCK_HOME_CITY } from "@/constants/mockData";
import type { ProfileBasics } from "@/constants/profileFields";
import type { PromptAnswer } from "@/constants/prompts";

export type VerificationStatus = "none" | "pending" | "verified";

export interface AuthUser {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  age: number;
  birthday?: string;
  gender?: string;
  lookingFor?: string[];
  bio: string;
  images: string[];
  interests: string[];
  occupation: string;
  matchNote?: string;
  verificationStatus?: VerificationStatus;
  latitude?: number;
  longitude?: number;
  /** Where they're based, "City, ST". Changeable once a month. */
  homeCity?: string;
  /** 3 prompt answers, chosen at sign-up and editable on Profile. */
  prompts?: PromptAnswer[];
  homeCityChangedAt?: number;
  /** Paused: hidden from Discover; matches and chats are kept. */
  paused?: boolean;
  /** Optional Basics answers shown on the profile's Basics card. */
  basics?: ProfileBasics;
}

/** Optional answer to "Why are you leaving?" (matches the API's enum). */
export type DeleteReason =
  | "met_on_finiti"
  | "met_elsewhere"
  | "taking_break"
  | "not_enough_people"
  | "not_for_me"
  | "other";

interface AuthContextType {
  user: AuthUser | null;
  isLoading: boolean;
  verificationStatus: VerificationStatus;
  logout: () => Promise<void>;
  updateUser: (data: Partial<AuthUser>) => void;
  saveProfile: (userId: string, data: Partial<AuthUser>) => Promise<void>;
  updateVerification: (status: VerificationStatus) => void;
  /** Hide or show the profile on Discover. Throws if the server refuses. */
  setPaused: (paused: boolean) => Promise<void>;
  /** Delete the account and everything in it, then sign out. Throws on failure. */
  deleteAccount: (reason?: DeleteReason) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

function profileKey(userId: string) {
  return `spark_profile_${userId}`;
}

function verificationKey(userId: string) {
  return `spark_verification_${userId}`;
}

function apiBase(): string {
  if (Platform.OS === "web") return "/api";
  const domain = process.env.EXPO_PUBLIC_DOMAIN;
  return domain ? `https://${domain}/api` : "/api";
}

async function apiFetch(
  path: string,
  token: string,
  options?: RequestInit,
): Promise<Response> {
  return fetch(`${apiBase()}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options?.headers,
    },
  });
}

function toApiPayload(data: Partial<AuthUser>) {
  return {
    name: data.name,
    age: data.age,
    birthday: data.birthday,
    gender: data.gender,
    lookingFor: data.lookingFor,
    bio: data.bio,
    photos: data.images,
    interests: data.interests,
    occupation: data.occupation,
    basics: data.basics,
    ...(data.latitude !== undefined ? { latitude: data.latitude } : {}),
    ...(data.longitude !== undefined ? { longitude: data.longitude } : {}),
  };
}

// The API names the photo list `photos` and uses null for unset fields;
// the app's AuthUser uses `images` and undefined.
function fromApiProfile(data: Record<string, unknown>): Partial<AuthUser> {
  const { photos, age, birthday, gender, ...rest } = data;
  return {
    ...rest,
    images: Array.isArray(photos) ? photos : [],
    age: typeof age === "number" ? age : undefined,
    birthday: typeof birthday === "string" ? birthday : undefined,
    gender: typeof gender === "string" ? gender : undefined,
  } as Partial<AuthUser>;
}

// Reads a locally cached profile. Older builds cached the raw API shape
// (with `photos`), so normalize that too. Corrupt cache entries read as null.
function parseCachedProfile(raw: string | null): Partial<AuthUser> | null {
  if (!raw) return null;
  try {
    const data = JSON.parse(raw);
    if (!data || typeof data !== "object") return null;
    return "photos" in data && !("images" in data) ? fromApiProfile(data) : data;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { user: clerkUser, isLoaded } = useUser();
  const { signOut, getToken } = useClerkAuth();
  const [profile, setProfile] = useState<Partial<AuthUser> | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [verificationStatus, setVerificationStatusState] = useState<VerificationStatus>("none");

  useEffect(() => {
    setAuthTokenGetter(getToken);
    return () => setAuthTokenGetter(null);
  }, [getToken]);

  useEffect(() => {
    if (!isLoaded) return;

    if (!clerkUser?.id) {
      setProfile(null);
      setProfileLoading(false);
      return;
    }

    const userId = clerkUser.id;

    // Load verification status independently from profile
    AsyncStorage.getItem(verificationKey(userId)).then((stored) => {
      if (stored === "pending" || stored === "verified") {
        setVerificationStatusState(stored as VerificationStatus);
      }
    });

    const loadProfile = async () => {
      setProfileLoading(true);
      try {
        const token = await getToken();
        if (token) {
          const res = await apiFetch("/profiles/me", token);

          if (res.ok) {
            const data = fromApiProfile(await res.json());
            setProfile(data);
            await AsyncStorage.setItem(profileKey(userId), JSON.stringify(data));
            return;
          }

          if (res.status === 404) {
            const raw = await AsyncStorage.getItem(profileKey(userId));
            if (raw) {
              const local: Partial<AuthUser> = JSON.parse(raw);
              setProfile(local);
              apiFetch("/profiles/me", token, {
                method: "PUT",
                body: JSON.stringify(toApiPayload(local)),
              }).catch(() => {});
            } else {
              setProfile(null);
            }
            return;
          }
        }

        const raw = await AsyncStorage.getItem(profileKey(userId));
        setProfile(parseCachedProfile(raw));
      } catch {
        const raw = await AsyncStorage.getItem(profileKey(userId));
        setProfile(parseCachedProfile(raw));
      } finally {
        setProfileLoading(false);
      }
    };

    loadProfile();
  }, [clerkUser?.id, isLoaded]); // eslint-disable-line react-hooks/exhaustive-deps

  const user: AuthUser | null = clerkUser
    ? {
        id: clerkUser.id,
        email: clerkUser.primaryEmailAddress?.emailAddress,
        name:
          profile?.name ||
          [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ") ||
          clerkUser.username ||
          clerkUser.primaryEmailAddress?.emailAddress?.split("@")[0] ||
          "",
        phone: profile?.phone ?? clerkUser.primaryPhoneNumber?.phoneNumber,
        age: profile?.age ?? 25,
        birthday: profile?.birthday,
        gender: profile?.gender,
        lookingFor: profile?.lookingFor ?? ["Everyone"],
        bio: profile?.bio ?? "",
        images: profile?.images ?? (clerkUser.imageUrl ? [clerkUser.imageUrl] : []),
        interests: profile?.interests ?? [],
        occupation: profile?.occupation ?? "",
        matchNote: profile?.matchNote,
        homeCity: profile?.homeCity,
        prompts: profile?.prompts,
        homeCityChangedAt: profile?.homeCityChangedAt,
        paused: profile?.paused ?? false,
        basics: profile?.basics,
        verificationStatus,
      }
    : null;

  const isLoading = !isLoaded || (!!clerkUser && profileLoading);

  const updateVerification = useCallback(
    (status: VerificationStatus) => {
      if (!clerkUser?.id) return;
      setVerificationStatusState(status);
      AsyncStorage.setItem(verificationKey(clerkUser.id), status);
    },
    [clerkUser?.id],
  );

  const saveProfile = useCallback(
    async (userId: string, data: Partial<AuthUser>) => {
      const merged = { ...(profile || {}), ...data };
      setProfile(merged);
      await AsyncStorage.setItem(profileKey(userId), JSON.stringify(merged));
      try {
        const token = await getToken();
        if (token) {
          await apiFetch("/profiles/me", token, {
            method: "PUT",
            body: JSON.stringify(toApiPayload(merged)),
          });
        }
      } catch {
        // Network error — local save succeeded
      }
    },
    [profile, getToken], // eslint-disable-line react-hooks/exhaustive-deps
  );

  const logout = async () => {
    await signOut();
    setProfile(null);
    setProfileLoading(true);
    setVerificationStatusState("none");
  };

  const setPaused = useCallback(
    async (paused: boolean) => {
      if (!clerkUser?.id) return;
      const token = await getToken();
      if (!token) throw new Error("Not signed in");
      const res = await apiFetch("/profiles/me/pause", token, {
        method: "PUT",
        body: JSON.stringify({ paused }),
      });
      if (!res.ok) throw new Error("Couldn't update your account");
      setProfile((prev) => {
        const next = { ...(prev || {}), paused };
        AsyncStorage.setItem(profileKey(clerkUser.id), JSON.stringify(next));
        return next;
      });
    },
    [clerkUser?.id, getToken],
  );

  const deleteAccount = useCallback(
    async (reason?: DeleteReason) => {
      const token = await getToken();
      if (!token) throw new Error("Not signed in");
      const res = await apiFetch("/profiles/me", token, {
        method: "DELETE",
        body: JSON.stringify(reason ? { reason } : {}),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.error ?? "Couldn't delete your account. Please try again.");
      }
      // Everything this app kept on the phone goes too.
      await AsyncStorage.clear();
      await signOut().catch(() => {});
      setProfile(null);
      setProfileLoading(true);
      setVerificationStatusState("none");
    },
    [getToken, signOut],
  );

  const updateUser = useCallback(
    (data: Partial<AuthUser>) => {
      if (!clerkUser?.id) return;
      const updated = { ...(profile || {}), ...data };
      setProfile(updated);
      AsyncStorage.setItem(profileKey(clerkUser.id), JSON.stringify(updated));
      getToken().then((token) => {
        if (!token) return;
        apiFetch("/profiles/me", token, {
          method: "PUT",
          body: JSON.stringify(toApiPayload(updated)),
        }).catch(() => {});
      });
    },
    [profile, clerkUser?.id, getToken], // eslint-disable-line react-hooks/exhaustive-deps
  );

  return (
    <AuthContext.Provider
      value={{ user, isLoading, verificationStatus, logout, updateUser, saveProfile, updateVerification, setPaused, deleteAccount }}
    >
      {children}
    </AuthContext.Provider>
  );
}

const DEMO_USER_ID = "demo-user";

const DEMO_PROFILE: AuthUser = {
  id: DEMO_USER_ID,
  name: "Alex",
  email: "alex@example.com",
  age: 27,
  gender: "Non-binary",
  lookingFor: ["Everyone"],
  bio: "Just exploring the app in demo mode.",
  images: [
    "https://randomuser.me/api/portraits/lego/1.jpg",
    "https://randomuser.me/api/portraits/lego/2.jpg",
    "https://randomuser.me/api/portraits/lego/3.jpg",
  ],
  interests: ["Music", "Hiking", "Coffee"],
  occupation: "Designer",
  homeCity: MOCK_HOME_CITY,
  prompts: [
    { question: "My ideal Sunday is...", answer: "A slow coffee and a long walk with no plans." },
    { question: "I geek out on...", answer: "Film cameras and finding the best bagel in town." },
    { question: "A perfect first date...", answer: "Sunrise hike, then pancakes we definitely earned." },
  ],
};

// Stands in for AuthProvider when DEMO_MODE is on: no Clerk, no API calls.
// The profile lives only in local storage; signing out resets it.
export function DemoAuthProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<Partial<AuthUser>>(DEMO_PROFILE);
  const [isLoading, setIsLoading] = useState(true);
  const [verificationStatus, setVerificationStatusState] = useState<VerificationStatus>("none");

  useEffect(() => {
    Promise.all([
      AsyncStorage.getItem(profileKey(DEMO_USER_ID)),
      AsyncStorage.getItem(verificationKey(DEMO_USER_ID)),
    ])
      .then(([rawProfile, storedVerification]) => {
        if (rawProfile) setProfile({ ...DEMO_PROFILE, ...JSON.parse(rawProfile) });
        if (storedVerification === "pending" || storedVerification === "verified") {
          setVerificationStatusState(storedVerification);
        }
      })
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);

  const updateUser = useCallback(
    (data: Partial<AuthUser>) => {
      const updated = { ...profile, ...data };
      setProfile(updated);
      AsyncStorage.setItem(profileKey(DEMO_USER_ID), JSON.stringify(updated));
    },
    [profile],
  );

  const saveProfile = useCallback(
    async (_userId: string, data: Partial<AuthUser>) => {
      const merged = { ...profile, ...data };
      setProfile(merged);
      await AsyncStorage.setItem(profileKey(DEMO_USER_ID), JSON.stringify(merged));
    },
    [profile],
  );

  const updateVerification = useCallback((status: VerificationStatus) => {
    setVerificationStatusState(status);
    AsyncStorage.setItem(verificationKey(DEMO_USER_ID), status);
  }, []);

  const logout = async () => {
    await AsyncStorage.multiRemove([profileKey(DEMO_USER_ID), verificationKey(DEMO_USER_ID)]);
    setProfile(DEMO_PROFILE);
    setVerificationStatusState("none");
  };

  const setPaused = useCallback(
    async (paused: boolean) => {
      updateUser({ paused });
    },
    [updateUser],
  );

  // Demo: wipe everything on this device and start over with the demo profile.
  const deleteAccount = async (_reason?: DeleteReason) => {
    await AsyncStorage.clear();
    setProfile(DEMO_PROFILE);
    setVerificationStatusState("none");
  };

  const user: AuthUser = { ...DEMO_PROFILE, ...profile, id: DEMO_USER_ID, verificationStatus };

  return (
    <AuthContext.Provider
      value={{ user, isLoading, verificationStatus, logout, updateUser, saveProfile, updateVerification, setPaused, deleteAccount }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
