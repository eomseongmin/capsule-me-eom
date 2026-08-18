"use client";

import { useCallback, useEffect, useState } from "react";
import { SEOUL, type LocationSource } from "@/lib/geo";
import type { CapsuleWeather } from "@/lib/kma";

function getCoords() {
  return new Promise<{ lat: number; lng: number; source: LocationSource }>(
    (resolve) => {
      if (!navigator.geolocation) {
        resolve({ ...SEOUL, source: "fallback" });
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) =>
          resolve({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            source: "gps",
          }),
        () => resolve({ ...SEOUL, source: "fallback" }),
        { enableHighAccuracy: false, timeout: 4000, maximumAge: 10 * 60 * 1000 },
      );
    },
  );
}

export function useLiveWeather() {
  const [weather, setWeather] = useState<CapsuleWeather | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const { lat, lng, source } = await getCoords();
      const response = await fetch(
        `/api/weather?lat=${lat}&lng=${lng}&source=${source}`,
      );
      const data = (await response.json()) as CapsuleWeather & {
        error?: string;
      };

      if (!response.ok || data.error) {
        throw new Error(data.error ?? "날씨 정보를 가져오지 못했습니다.");
      }

      setWeather(data);
      return data;
    } catch (nextError) {
      const message =
        nextError instanceof Error
          ? nextError.message
          : "날씨 정보를 가져오지 못했습니다.";
      setError(message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
    const timer = window.setInterval(() => void refresh(), 10 * 60 * 1000);
    return () => window.clearInterval(timer);
  }, [refresh]);

  return { weather, loading, error, refresh };
}
