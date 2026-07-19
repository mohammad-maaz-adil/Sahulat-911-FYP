// ============================================
// Sahulat 911 - Location Utilities
// Uses expo-location for GPS access
// ============================================

import * as Location from 'expo-location';

/**
 * Request location permissions
 * @returns {boolean} Whether permission was granted
 */
export const requestLocationPermission = async () => {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    return status === 'granted';
  } catch (error) {
    console.error('Location permission error:', error);
    return false;
  }
};

/**
 * Get current GPS position
 * @returns {{ latitude: number, longitude: number, address: string } | null}
 */
export const getCurrentLocation = async () => {
  try {
    const hasPermission = await requestLocationPermission();
    if (!hasPermission) {
      return null;
    }

    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
      timeout: 8000,
    });

    const { latitude, longitude } = location.coords;

    // Try reverse geocoding for human-readable address
    let address = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
    try {
      const [result] = await Location.reverseGeocodeAsync({ latitude, longitude });
      if (result) {
        const parts = [
          result.street,
          result.district,
          result.city,
          result.region,
        ].filter(Boolean);
        address = parts.join(', ') || address;
      }
    } catch (geoError) {
      // Reverse geocoding failed — fall back to coordinates
      console.warn('Reverse geocoding failed:', geoError);
    }

    return {
      latitude,
      longitude,
      address,
      coordinates: [latitude, longitude],
    };
  } catch (error) {
    console.error('Get location error:', error);
    return null;
  }
};

/**
 * Check if location services are enabled on device
 */
export const isLocationEnabled = async () => {
  try {
    const enabled = await Location.hasServicesEnabledAsync();
    return enabled;
  } catch {
    return false;
  }
};

/**
 * Default fallback coordinates (Karachi, Pakistan)
 */
export const DEFAULT_LOCATION = {
  latitude: 24.8607,
  longitude: 67.0011,
  address: 'Karachi, Pakistan',
  coordinates: [24.8607, 67.0011],
};
