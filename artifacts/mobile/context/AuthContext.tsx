import AsyncStorage from "@react-native-async-storage/async-storage";
import { onIdTokenChanged, signOut, type User as FirebaseUser } from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

import { auth, db } from "@/lib/firebase";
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
}

interface AuthContextType {
  user: AuthUser | null;
  isLoading: boolean;
  verificationStatus: VerificationStatus;
  logout: () => Promise<void>;
  updateUser: (data: Partial<AuthUser>) => void;
  saveProfile: (userId: string, data: Partial<AuthUser>) => Promise<void>;
  updateVerification: (status: VerificationStatus) => void;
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
  return { ...(rest as Partial<AuthUser>), images: (photos as string[] | undefined) ?? [] };
}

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
        const raw = await AsyncStorage.getItem(profileKey(userId));
        if (raw) {
          const local: Partial<AuthUser> = JSON.parse(raw);
          setProfile(local);
          writeProfile(userId, local).catch(() => {});
        } else {
          setProfile(null);
        }
      } catch {
        // Offline: fall back to the local cache.
        const raw = await AsyncStorage.getItem(profileKey(userId));
        if (!cancelled) setProfile(raw ? JSON.parse(raw) : null);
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
        refreshLocation,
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
