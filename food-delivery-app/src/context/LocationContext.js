import React, { createContext, useContext, useState } from 'react';
import { getCurrentLocation } from '../utils/location';

const LocationContext = createContext();

const DEFAULT_LOCATION = {
  latitude: 37.7849,
  longitude: -122.4094,
};

export function LocationProvider({ children }) {
  const [userLocation, setUserLocation] = useState(null);
  const [locationError, setLocationError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const requestLocation = async () => {
    setIsLoading(true);
    setLocationError(null);
    try {
      const location = await getCurrentLocation();
      if (location) {
        setUserLocation(location);
        return location;
      } else {
        setLocationError('Location permission denied');
        setUserLocation(DEFAULT_LOCATION);
        return DEFAULT_LOCATION;
      }
    } catch (error) {
      setLocationError('Could not get location');
      setUserLocation(DEFAULT_LOCATION);
      return DEFAULT_LOCATION;
    } finally {
      setIsLoading(false);
    }
  };

  const getLocation = () => userLocation || DEFAULT_LOCATION;

  return (
    <LocationContext.Provider
      value={{
        userLocation,
        locationError,
        isLoading,
        requestLocation,
        getLocation,
        hasLocation: !!userLocation,
      }}
    >
      {children}
    </LocationContext.Provider>
  );
}

export function useLocation() {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error('useLocation must be used within a LocationProvider');
  }
  return context;
}
