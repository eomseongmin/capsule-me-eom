"use client";

import { LiveWeather } from "@/components/live-weather";
import { useLiveWeather } from "@/lib/use-live-weather";

export function HomeWeather() {
  const { weather, loading, error, refresh } = useLiveWeather();

  return (
    <LiveWeather
      variant="banner"
      weather={weather}
      loading={loading}
      error={error}
      onRetry={() => void refresh()}
    />
  );
}
