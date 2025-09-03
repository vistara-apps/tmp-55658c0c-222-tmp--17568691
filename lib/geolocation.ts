/**
 * Geolocation Service
 * 
 * This module handles geolocation functionality, including
 * getting user location, calculating distances, and location-based filtering.
 */

/**
 * Get user's current location
 */
export function getUserLocation(): Promise<{ lat: number; lng: number }> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by your browser'));
      return;
    }
    
    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
      },
      (error) => {
        console.error('Error getting user location:', error);
        reject(error);
      },
      { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
    );
  });
}

/**
 * Calculate distance between two points
 */
export function calculateDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371; // Radius of the earth in km
  const dLat = deg2rad(lat2 - lat1);
  const dLng = deg2rad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c; // Distance in km
  return distance;
}

/**
 * Convert degrees to radians
 */
function deg2rad(deg: number): number {
  return deg * (Math.PI / 180);
}

/**
 * Format distance for display
 */
export function formatDistance(distance: number): string {
  if (distance < 1) {
    return `${Math.round(distance * 1000)}m`;
  }
  
  return `${distance.toFixed(1)}km`;
}

/**
 * Check if a location is within a specified radius
 */
export function isLocationWithinRadius(
  centerLat: number,
  centerLng: number,
  locationLat: number,
  locationLng: number,
  radiusKm: number
): boolean {
  const distance = calculateDistance(centerLat, centerLng, locationLat, locationLng);
  return distance <= radiusKm;
}

/**
 * Get a bounding box for a location and radius
 */
export function getBoundingBox(
  lat: number,
  lng: number,
  radiusKm: number
): {
  north: number;
  south: number;
  east: number;
  west: number;
} {
  const earthRadiusKm = 6371;
  
  // Convert radius from km to radians
  const radiusRad = radiusKm / earthRadiusKm;
  
  // Convert lat/lng to radians
  const latRad = deg2rad(lat);
  const lngRad = deg2rad(lng);
  
  // Calculate min/max lat/lng
  const minLat = latRad - radiusRad;
  const maxLat = latRad + radiusRad;
  
  // Calculate min/max lng
  const deltaLng = Math.asin(Math.sin(radiusRad) / Math.cos(latRad));
  const minLng = lngRad - deltaLng;
  const maxLng = lngRad + deltaLng;
  
  // Convert back to degrees
  return {
    north: rad2deg(maxLat),
    south: rad2deg(minLat),
    east: rad2deg(maxLng),
    west: rad2deg(minLng),
  };
}

/**
 * Convert radians to degrees
 */
function rad2deg(rad: number): number {
  return rad * (180 / Math.PI);
}

