import * as Location from "expo-location";
import { Platform } from "react-native";

export async function ensureLocationPermission() {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== "granted") {
    throw new Error(
      "Location permission was denied. Please enable GPS location access in your device or browser settings."
    );
  }
  return true;
}

export async function getCurrentGpsCoordinates() {
  await ensureLocationPermission();

  try {
    const pos = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
    return {
      latitude: pos.coords.latitude,
      longitude: pos.coords.longitude,
      accuracy: pos.coords.accuracy ?? null,
    };
  } catch (err) {
    if (Platform.OS !== "web") {
      const last = await Location.getLastKnownPositionAsync();
      if (last?.coords) {
        return {
          latitude: last.coords.latitude,
          longitude: last.coords.longitude,
          accuracy: last.coords.accuracy ?? null,
        };
      }
    }
    throw err;
  }
}

export async function reverseGeocodeCoords(latitude, longitude, geoapifyKey = "") {
  // 1. Geoapify reverse geocoding (works across Android, iOS, and Web using existing key)
  if (geoapifyKey) {
    try {
      const url = `https://api.geoapify.com/v1/geocode/reverse?lat=${encodeURIComponent(
        latitude
      )}&lon=${encodeURIComponent(longitude)}&apiKey=${encodeURIComponent(geoapifyKey)}`;
      const res = await fetch(url);
      const data = await res.json();
      const formatted = data?.features?.[0]?.properties?.formatted;
      if (formatted) return formatted;
    } catch {
      // Fallback below
    }
  }

  // 2. Native OS reverse geocoder (Android & iOS, zero API key)
  if (Platform.OS !== "web") {
    try {
      const results = await Location.reverseGeocodeAsync({ latitude, longitude });
      if (results && results.length > 0) {
        const place = results[0];
        const parts = [
          place.name,
          place.street,
          place.district || place.subregion,
          place.city,
          place.region,
          place.postalCode,
        ].filter(Boolean);
        if (parts.length > 0) {
          return [...new Set(parts)].join(", ");
        }
      }
    } catch {
      // Fallback below
    }
  }

  // 3. OpenStreetMap Nominatim fallback (works on Web & mobile, zero API key)
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?lat=${encodeURIComponent(
      latitude
    )}&lon=${encodeURIComponent(longitude)}&format=json`;
    const res = await fetch(url, { headers: { "Accept-Language": "en" } });
    const data = await res.json();
    if (data?.display_name) return data.display_name;
  } catch {
    // Final coordinate fallback
  }

  return `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
}

export async function watchGpsPosition(onLocation, onError) {
  await ensureLocationPermission();
  return await Location.watchPositionAsync(
    {
      accuracy: Location.Accuracy.High,
      timeInterval: 5000,
      distanceInterval: 10,
    },
    (pos) => {
      onLocation({
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
        accuracy: pos.coords.accuracy ?? null,
      });
    },
    (errMsg) => {
      if (onError) onError(errMsg);
    }
  );
}
