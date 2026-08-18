"use client";

import { HomeHero } from "@/components/home-hero";
import { LiveWeather } from "@/components/live-weather";
import { WeatherStage } from "@/components/weather-stage";
import { useLiveWeather } from "@/lib/use-live-weather";

export default function Home() {
  const { weather, loading, error, refresh } = useLiveWeather();

  return (
    <WeatherStage weather={weather}>
      <div className="flex flex-1 flex-col items-center justify-start gap-6 px-6 py-10 sm:py-14">
        <LiveWeather
          variant="banner"
          weather={weather}
          loading={loading}
          error={error}
          onRetry={() => void refresh()}
        />
        <HomeHero />
      </div>
    </WeatherStage>
  );
}
