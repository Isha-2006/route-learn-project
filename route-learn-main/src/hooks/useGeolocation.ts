import { useEffect, useState } from 'react';

export interface GeoState {
  position: { lat: number; lng: number } | null;
  error: string | null;
  loading: boolean;
}

export function useGeolocation(enabled: boolean = true): GeoState {
  const [state, setState] = useState<GeoState>({ position: null, error: null, loading: enabled });

  useEffect(() => {
    if (!enabled) return;
    if (!('geolocation' in navigator)) {
      setState({ position: null, error: 'Geolocation not supported', loading: false });
      return;
    }
    const watchId = navigator.geolocation.watchPosition(
      (pos) => setState({
        position: { lat: pos.coords.latitude, lng: pos.coords.longitude },
        error: null,
        loading: false,
      }),
      (err) => setState({ position: null, error: err.message, loading: false }),
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 15000 }
    );
    return () => navigator.geolocation.clearWatch(watchId);
  }, [enabled]);

  return state;
}
