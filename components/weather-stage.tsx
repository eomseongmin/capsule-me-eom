"use client";

import type { ReactNode } from "react";
import { SkyCapsuleDecor } from "@/components/sky-capsule-decor";
import { WeatherSky } from "@/components/weather-sky";
import type { CapsuleWeather } from "@/lib/kma";

export function WeatherStage({
  weather,
  children,
  className = "",
}: {
  weather: CapsuleWeather | null;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`relative flex min-h-[calc(100vh-4.5rem)] flex-1 flex-col overflow-hidden ${className}`}>
      <WeatherSky weather={weather} />
      <SkyCapsuleDecor weather={weather} />
      <div className="relative z-10 flex flex-1 flex-col">{children}</div>
    </div>
  );
}
