"use client";

import { CapsuleCompose } from "@/components/capsule-compose";
import { WeatherStage } from "@/components/weather-stage";
import { useLiveWeather } from "@/lib/use-live-weather";

export default function NewCapsulePage() {
  const { weather } = useLiveWeather();

  return (
    <WeatherStage weather={weather}>
      <main className="mx-auto flex w-full max-w-lg flex-1 flex-col px-6 py-12">
        <div className="rounded-[2rem] border border-white/80 bg-white/88 px-6 py-8 shadow-xl shadow-sky-100/40 backdrop-blur-sm sm:px-8">
          <CapsuleCompose variant="page" />
        </div>
      </main>
    </WeatherStage>
  );
}
