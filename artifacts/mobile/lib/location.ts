import * as Location from "expo-location";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { geohashForLocation } from "geofire-common";

import { db } from "@/lib/firebase";

export type LocationResult =
  | { status: "ok"; latitude: number; longitude: number }
  | { status: "denied" }
  | { status: "error"; message: string };

/**
 * Rounds a coordinate to 3 decimal places (~110 m). Matching only needs
 * kilometre accuracy, so we never store a user's exact position.
 */
function coarsen(value: number): number {
  return Math.round(value * 1000) / 1000;
}

/**
 * Reads the device's current position (asking for permission if needed) and
 * saves it to `locations/{uid}`. That document is private: Firestore rules let
 * only its owner read or write it, and the `nearbyProfiles` Cloud Function
 * reads it with admin access to find matches nearby. Other users only ever see
 * a rounded distance, never coordinates.
 *
 * Pass `prompt: false` to update silently only when permission was already
 * granted (e.g. on app start), without showing the system dialog.
 */
export async function syncMyLocation(
  uid: string,
  { prompt = true }: { prompt?: boolean } = {},
): Promise<LocationResult> {
  try {
    let { status } = await Location.getForegroundPermissionsAsync();
    if (status !== "granted" && prompt) {
      ({ status } = await Location.requestForegroundPermissionsAsync());
    }
    if (status !== "granted") return { status: "denied" };

    const pos = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
    const latitude = coarsen(pos.coords.latitude);
    const longitude = coarsen(pos.coords.longitude);

    await setDoc(doc(db, "locations", uid), {
      latitude,
      longitude,
      geohash: geohashForLocation([latitude, longitude]),
      updatedAt: serverTimestamp(),
    });

    return { status: "ok", latitude, longitude };
  } catch (err) {
    return {
      status: "error",
      message: err instanceof Error ? err.message : "Could not get your location.",
    };
  }
}
