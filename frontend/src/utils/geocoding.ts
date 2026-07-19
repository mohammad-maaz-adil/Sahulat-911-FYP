/**
 * Geocoding Service
 * 
 * Provides geocoding functionality to convert location names to coordinates
 * Uses OpenStreetMap Nominatim API (no API key required)
 * Supports both forward geocoding (name -> coordinates) and reverse geocoding (coordinates -> name)
 */

export interface GeocodingResult {
  lat: number;
  lon: number;
  display_name: string;
  address?: {
    road?: string;
    suburb?: string;
    city?: string;
    state?: string;
    country?: string;
  };
}

/**
 * Convert a location name to coordinates using Nominatim geocoding
 * @param locationName - The location name to geocode (e.g., "Jinnah Hospital Karachi")
 * @returns Promise with coordinates and full address, or null if not found
 */
export const geocodeLocation = async (locationName: string): Promise<GeocodingResult | null> => {
  try {
    // Nominatim API requires a user agent
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?` +
      `q=${encodeURIComponent(locationName)}&` +
      `format=json&` +
      `addressdetails=1&` +
      `limit=1&` +
      `countrycodes=pk`, // Restrict to Pakistan for better results
      {
        headers: {
          'User-Agent': 'Sahulat911-Emergency-System/1.0'
        }
      }
    );

    if (!response.ok) {
      console.error('Geocoding API error:', response.statusText);
      return null;
    }

    const data = await response.json();
    
    if (data && data.length > 0) {
      const result = data[0];
      return {
        lat: parseFloat(result.lat),
        lon: parseFloat(result.lon),
        display_name: result.display_name,
        address: result.address
      };
    }
    
    return null;
  } catch (error) {
    console.error('Geocoding error:', error);
    return null;
  }
};

/**
 * Convert coordinates to a location name using reverse geocoding
 * @param lat - Latitude
 * @param lon - Longitude
 * @returns Promise with location name, or null if not found
 */
export const reverseGeocode = async (lat: number, lon: number): Promise<string | null> => {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?` +
      `lat=${lat}&` +
      `lon=${lon}&` +
      `format=json&` +
      `addressdetails=1`,
      {
        headers: {
          'User-Agent': 'Sahulat911-Emergency-System/1.0'
        }
      }
    );

    if (!response.ok) {
      console.error('Reverse geocoding API error:', response.statusText);
      return null;
    }

    const data = await response.json();
    
    if (data && data.display_name) {
      return data.display_name;
    }
    
    return null;
  } catch (error) {
    console.error('Reverse geocoding error:', error);
    return null;
  }
};

/**
 * Check if a string is in coordinate format (lat, lng)
 * @param input - The input string to check
 * @returns true if the string matches coordinate format
 */
export const isCoordinateFormat = (input: string): boolean => {
  const coordPattern = /^-?\d+(\.\d+)?,\s*-?\d+(\.\d+)?$/;
  return coordPattern.test(input.trim());
};
