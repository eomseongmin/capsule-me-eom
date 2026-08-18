"use client";

import { useMemo } from "react";
import { skyKindFromWeather, type CapsuleWeather, type SkyKind } from "@/lib/kma";

const SKY: Record<
  SkyKind,
  { from: string; via: string; to: string; label: string }
> = {
  sun: {
    from: "#7dd3fc",
    via: "#fde68a",
    to: "#fb7185",
    label: "맑은 하늘",
  },
  cloud: {
    from: "#94a3b8",
    via: "#cbd5e1",
    to: "#e2e8f0",
    label: "구름 낀 하늘",
  },
  rain: {
    from: "#0f172a",
    via: "#334155",
    to: "#64748b",
    label: "비 오는 하늘",
  },
  snow: {
    from: "#1e293b",
    via: "#64748b",
    to: "#e2e8f0",
    label: "눈 내리는 하늘",
  },
  storm: {
    from: "#020617",
    via: "#1e293b",
    to: "#475569",
    label: "폭풍 하늘",
  },
  mist: {
    from: "#bae6fd",
    via: "#e2e8f0",
    to: "#fecdd3",
    label: "잔잔한 하늘",
  },
};

function range(count: number) {
  return Array.from({ length: count }, (_, i) => i);
}

export function WeatherSky({
  weather,
  className = "",
}: {
  weather: CapsuleWeather | null;
  className?: string;
}) {
  const kind = skyKindFromWeather(weather);
  const theme = SKY[kind];
  const drops = useMemo(() => range(kind === "storm" ? 42 : 28), [kind]);
  const flakes = useMemo(() => range(26), []);
  const clouds = useMemo(() => range(5), []);

  return (
    <div
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
      aria-hidden="true"
    >
      <div
        className="absolute inset-0 transition-colors duration-1000"
        style={{
          background: `linear-gradient(180deg, ${theme.from} 0%, ${theme.via} 48%, ${theme.to} 100%)`,
        }}
      />

      {kind === "sun" ? (
        <>
          <div className="sun-core absolute left-1/2 top-16 h-40 w-40 -translate-x-1/2 rounded-full bg-amber-200/80 blur-2xl" />
          <div className="sun-rays absolute left-1/2 top-10 h-56 w-56 -translate-x-1/2 rounded-full" />
        </>
      ) : null}

      {kind === "storm" ? <div className="lightning absolute inset-0" /> : null}

      {(kind === "cloud" || kind === "mist" || kind === "rain" || kind === "storm") &&
        clouds.map((i) => (
          <div
            key={`cloud-${i}`}
            className="cloud absolute rounded-full bg-white/35 blur-md"
            style={{
              width: `${140 + i * 36}px`,
              height: `${46 + i * 10}px`,
              top: `${8 + i * 14}%`,
              animationDuration: `${28 + i * 7}s`,
              animationDelay: `${i * -6}s`,
              opacity: 0.35 + i * 0.08,
            }}
          />
        ))}

      {(kind === "rain" || kind === "storm") &&
        drops.map((i) => (
          <span
            key={`rain-${i}`}
            className="rain-drop absolute top-[-10%] w-px bg-sky-100/70"
            style={{
              left: `${(i * 17) % 100}%`,
              height: `${12 + (i % 8)}px`,
              animationDuration: `${0.7 + (i % 5) * 0.15}s`,
              animationDelay: `${(i % 9) * -0.2}s`,
            }}
          />
        ))}

      {kind === "snow" &&
        flakes.map((i) => (
          <span
            key={`snow-${i}`}
            className="snow-flake absolute rounded-full bg-white"
            style={{
              left: `${(i * 13) % 100}%`,
              width: `${4 + (i % 4)}px`,
              height: `${4 + (i % 4)}px`,
              animationDuration: `${6 + (i % 7)}s`,
              animationDelay: `${(i % 8) * -0.8}s`,
              opacity: 0.55 + (i % 3) * 0.15,
            }}
          />
        ))}

      <p className="absolute bottom-4 left-1/2 -translate-x-1/2 text-[11px] tracking-wide text-white/70">
        {theme.label}
        {weather?.temperature != null ? ` · ${weather.temperature}°` : ""}
      </p>
    </div>
  );
}
