import { defaultLocationState } from "../contants.ts";
import { useEffect, useState } from "react";

import type { LocationOptions, LocationState } from "@/types";

export default function useLocation({ enableHighAccuracy, maximumAge, timeout }: LocationOptions): LocationState {
  const [location, setLocation] = useState<LocationState>(defaultLocationState);

  function handleSuccess({ coords, timestamp }: GeolocationPosition): void {
    setLocation({
      error: null,
      locatedAt: timestamp,
      coords: {
        speed: coords.speed,
        heading: coords.heading,
        accuracy: coords.accuracy,
        latitude: coords.latitude,
        altitude: coords.altitude,
        longitude: coords.longitude,
        altitudeAccuracy: coords.altitudeAccuracy,
      },
    });
  }

  function handleError({ message }: GeolocationPositionError): void {
    setLocation((prevState) => ({
      ...prevState,
      error: message,
    }));
  }

  useEffect(() => {
    // Ensuring this runs only in a client-side environment
    if (typeof window === "undefined" || !("geolocation" in navigator)) {
      setLocation((prevState) => ({
        ...prevState,
        error: "Geolocation is not supported by your browser or not available in the current environment",
      }));
      return;
    }

    const watcher = navigator.geolocation.watchPosition(handleSuccess, handleError, {
      enableHighAccuracy: enableHighAccuracy || false,
      timeout: timeout || Infinity,
      maximumAge: maximumAge || 0,
    });

    return () => navigator.geolocation.clearWatch(watcher);
  }, [enableHighAccuracy, timeout, maximumAge]);

  return location;
}
