import * as Location from 'expo-location';

const DELIVERY_RADIUS_KM = 10;

export async function requestLocationPermission() {
  const { status } = await Location.requestForegroundPermissionsAsync();
  return status === 'granted';
}

export async function getCurrentLocation() {
  const hasPermission = await requestLocationPermission();
  if (!hasPermission) {
    return null;
  }
  const location = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.Balanced,
  });
  return {
    latitude: location.coords.latitude,
    longitude: location.coords.longitude,
  };
}

export function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(deg) {
  return deg * (Math.PI / 180);
}

export function isWithinDeliveryRadius(userLat, userLon, restLat, restLon) {
  return calculateDistance(userLat, userLon, restLat, restLon) <= DELIVERY_RADIUS_KM;
}

export function sortByDistance(restaurants, userLat, userLon) {
  return [...restaurants]
    .map((r) => ({
      ...r,
      distance: calculateDistance(userLat, userLon, r.latitude, r.longitude),
    }))
    .sort((a, b) => a.distance - b.distance);
}
