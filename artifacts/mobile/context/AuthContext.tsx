import AsyncStorage from "@react-native-async-storage/async-storage";
import { onIdTokenChanged, signOut, type User as FirebaseUser } from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { httpsCallable } from "firebase/functions";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

import { MOCK_HOME_CITY } from "@/constants/mockData";
import type { ProfileBasics } from "@/constants/profileFields";
import type { PromptAnswer } from "@/constants/prompts";
import { auth, db, functions } from "@/lib/firebase";
import { syncMyLocation, type LocationResult } from "@/lib/location";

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

/** Optional answer to "Why are you leaving?" (matches the deleteAccount function). */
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
  /** Reads the device location and saves it for nearby matching. */
  refreshLocation: (opts?: { prompt?: boolean }) => Promise<LocationResult>;
}

const AuthContext = createContext<AuthContextType | null>(null);

function profileKey(userId: string) {
  return `spark_profile_${userId}`;
}

function verificationKey(userId: string) {
  return `spark_verification_${userId}`;
}

/** Firestore stores photos as `photos`; the app uses `images`. */
function fromFirestore(data: Record<string, unknown>): Partial<AuthUser> {
  const { photos, createdAt: _c, updatedAt: _u, ...rest } = data;
  return { ...(rest as Partial<AuthUser>), images: Array.isArray(photos) ? (photos as string[]) : [] };
}

/**
 * The profile fields the app writes. `paused` is written by setPaused only,
 * and fields the server owns (createdAt, moderation) are never sent.
 */
function toFirestore(data: Partial<AuthUser>) {
  const payload: Record<string, unknown> = {
    name: data.name,
    age: data.age,
    birthday: data.birthday,
    gender: data.gender,
    lookingFor: data.lookingFor,
    bio: data.bio,
    photos: data.images,
    interests: data.interests,
    occupation: data.occupation,
    matchNote: data.matchNote,
    homeCity: data.homeCity,
    homeCityChangedAt: data.homeCityChangedAt,
    prompts: data.prompts,
    basics: data.basics,
    updatedAt: serverTimestamp(),
  };
  // Firestore rejects `undefined` field values.
  for (const key of Object.keys(payload)) {
    if (payload[key] === undefined) delete payload[key];
  }
  return payload;
}

async function writeProfile(userId: string, data: Partial<AuthUser>) {
  await setDoc(doc(db, "profiles", userId), toFirestore(data), { merge: true });
}

// Reads a locally cached profile. Older builds cached the raw server shape
// (with `photos`), so normalize that too. Corrupt cache entries read as null.
function parseCachedProfile(raw: string | null): Partial<AuthUser> | null {
  if (!raw) return null;
  try {
    const data = JSON.parse(raw);
    if (!data || typeof data !== "object") return null;
    return "photos" in data && !("images" in data) ? fromFirestore(data) : data;
  } catch {
    return null;
  }
}

const deleteAccountFn = httpsCallable<{ reason?: DeleteReason }, { ok: true }>(
  functions,
  "deleteAccount",
);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [authLoaded, setAuthLoaded] = useState(false);
  const [profile, setProfile] = useState<Partial<AuthUser> | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [verificationStatus, setVerificationStatusState] = useState<VerificationStatus>("none");

  useEffect(() => {
    // onIdTokenChanged (not onAuthStateChanged) so we also hear about the token
    // refresh the register screen forces after the user verifies their email.
    return onIdTokenChanged(auth, (u) => {
      // Treat unverified email accounts as signed out; the register and login
      // screens handle the verification step.
      setFirebaseUser(u && u.emailVerified ? u : null);
      setAuthLoaded(true);
    });
  }, []);

  useEffect(() => {
    if (!authLoaded) return;

    if (!firebaseUser) {
      setProfile(null);
      setProfileLoading(false);
      return;
    }

    const userId = firebaseUser.uid;
    let cancelled = false;

    AsyncStorage.getItem(verificationKey(userId)).then((stored) => {
      if (!cancelled && (stored === "pending" || stored === "verified")) {
        setVerificationStatusState(stored as VerificationStatus);
      }
    });

    const loadProfile = async () => {
      setProfileLoading(true);
      try {
        const snap = await getDoc(doc(db, "profiles", userId));
        if (cancelled) return;
        if (snap.exists()) {
          const data = fromFirestore(snap.data());
          setProfile(data);
          await AsyncStorage.setItem(profileKey(userId), JSON.stringify(data));
          return;
        }
        // No remote profile yet: push any locally cached one.
        const local = parseCachedProfile(await AsyncStorage.getItem(profileKey(userId)));
        setProfile(local);
        if (local) writeProfile(userId, local).catch(() => {});
      } catch {
        // Offline: fall back to the local cache.
        const local = parseCachedProfile(await AsyncStorage.getItem(profileKey(userId)));
        if (!cancelled) setProfile(local);
      } finally {
        if (!cancelled) setProfileLoading(false);
      }
    };

    loadProfile();
    // Keep location fresh without prompting; the Discover screen prompts.
    syncMyLocation(userId, { prompt: false }).catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [firebaseUser?.uid, authLoaded]); // eslint-disable-line react-hooks/exhaustive-deps

  const user: AuthUser | null = firebaseUser
    ? {
        id: firebaseUser.uid,
        email: firebaseUser.email ?? undefined,
        name:
          profile?.name ||
          firebaseUser.displayName ||
          firebaseUser.email?.split("@")[0] ||
          "",
        phone: profile?.phone ?? firebaseUser.phoneNumber ?? undefined,
        age: profile?.age ?? 25,
        birthday: profile?.birthday,
        gender: profile?.gender,
        lookingFor: profile?.lookingFor ?? ["Everyone"],
        bio: profile?.bio ?? "",
        images: profile?.images?.length
          ? profile.images
          : firebaseUser.photoURL
            ? [firebaseUser.photoURL]
            : [],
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

  const isLoading = !authLoaded || (!!firebaseUser && profileLoading);

  const updateVerification = useCallback(
    (status: VerificationStatus) => {
      if (!firebaseUser) return;
      setVerificationStatusState(status);
      AsyncStorage.setItem(verificationKey(firebaseUser.uid), status);
    },
    [firebaseUser],
  );

  const saveProfile = useCallback(
    async (userId: string, data: Partial<AuthUser>) => {
      const merged = { ...(profile || {}), ...data };
      setProfile(merged);
      await AsyncStorage.setItem(profileKey(userId), JSON.stringify(merged));
      try {
        await writeProfile(userId, merged);
      } catch {
        // Network error — local save succeeded; Firestore retries when online.
      }
    },
    [profile],
  );

  const logout = async () => {
    await signOut(auth);
    setProfile(null);
    setProfileLoading(true);
    setVerificationStatusState("none");
  };

  const setPaused = useCallback(
    async (paused: boolean) => {
      if (!firebaseUser) return;
      const userId = firebaseUser.uid;
      await setDoc(
        doc(db, "profiles", userId),
        { paused, updatedAt: serverTimestamp() },
        { merge: true },
      );
      setProfile((prev) => {
        const next = { ...(prev || {}), paused };
        AsyncStorage.setItem(profileKey(userId), JSON.stringify(next));
        return next;
      });
    },
    [firebaseUser],
  );

  const deleteAccount = useCallback(async (reason?: DeleteReason) => {
    try {
      // Deletes the Firestore data, photos and the sign-in account itself.
      await deleteAccountFn(reason ? { reason } : {});
    } catch (err) {
      const message = err instanceof Error && err.message ? err.message : "";
      throw new Error(message || "Couldn't delete your account. Please try again.");
    }
    // Everything this app kept on the phone goes too.
    await AsyncStorage.clear();
    await signOut(auth).catch(() => {});
    setProfile(null);
    setProfileLoading(true);
    setVerificationStatusState("none");
  }, []);

  const updateUser = useCallback(
    (data: Partial<AuthUser>) => {
      if (!firebaseUser) return;
      const updated = { ...(profile || {}), ...data };
      setProfile(updated);
      AsyncStorage.setItem(profileKey(firebaseUser.uid), JSON.stringify(updated));
      writeProfile(firebaseUser.uid, updated).catch(() => {});
    },
    [profile, firebaseUser],
  );

  const refreshLocation = useCallback(
    async (opts?: { prompt?: boolean }): Promise<LocationResult> => {
      if (!firebaseUser) return { status: "error", message: "Not signed in" };
      return syncMyLocation(firebaseUser.uid, opts);
    },
    [firebaseUser],
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        verificationStatus,
        logout,
        updateUser,
        saveProfile,
        updateVerification,
        setPaused,
        deleteAccount,
        refreshLocation,
      }}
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

// Stands in for AuthProvider when DEMO_MODE is on: no Firebase calls.
// The profile lives only in local storage; signing out resets it.
// Demo mode never reads the phone's location.
async function demoRefreshLocation(): Promise<LocationResult> {
  return { status: "denied" };
}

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
      value={{
        user,
        isLoading,
        verificationStatus,
        logout,
        updateUser,
        saveProfile,
        updateVerification,
        setPaused,
        deleteAccount,
        refreshLocation: demoRefreshLocation,
      }}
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
