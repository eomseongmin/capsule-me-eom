"use client";

import {
  hasRainfall,
  weatherEmoji,
  type CapsuleWeather,
} from "@/lib/kma";

type LiveWeatherProps = {
  weather: CapsuleWeather | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  variant?: "banner" | "card";
  caption?: string;
};

function PinIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-3.5 w-3.5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M12 21s7-5.4 7-11a7 7 0 1 0-14 0c0 5.6 7 11 7 11z" />
      <circle cx="12" cy="10" r="2.2" />
    </svg>
  );
}

function weatherTint(weather: CapsuleWeather | null) {
  if (!weather) return "from-sky-100/80 to-rose-50/70";

  switch (weather.precipitationType) {
    case 1:
    case 5:
      return "from-sky-200/80 to-slate-100/80";
    case 2:
    case 6:
      return "from-slate-200/90 to-sky-100/80";
    case 3:
    case 7:
      return "from-sky-100/90 to-white";
    default:
      break;
  }

  switch (weather.sky) {
    case 1:
      return "from-amber-100/90 to-sky-100/80";
    case 3:
      return "from-sky-100/90 to-slate-100/80";
    case 4:
      return "from-slate-200/80 to-sky-100/70";
    default:
      return "from-sky-100/80 to-rose-50/70";
  }
}

function LocationLine({ weather }: { weather: CapsuleWeather }) {
  return (
    <p className="flex min-w-0 items-center gap-1 text-slate-500">
      <PinIcon />
      <span className="truncate">
        {weather.locationName ?? "현재 위치"}
        {weather.locationSource === "fallback" &&
        !weather.locationName?.includes("기본")
          ? " · 기본 위치"
          : null}
      </span>
    </p>
  );
}

function MetricChips({ weather }: { weather: CapsuleWeather }) {
  const chips = [
    weather.humidity != null ? `습도 ${weather.humidity}%` : null,
    weather.windSpeed != null ? `바람 ${weather.windSpeed}m/s` : null,
    hasRainfall(weather.rainfall) ? `강수 ${weather.rainfall}` : null,
  ].filter(Boolean);

  if (chips.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-1.5">
      {chips.map((chip) => (
        <span
          key={chip}
          className="rounded-full bg-white/70 px-2.5 py-1 text-[11px] text-slate-500"
        >
          {chip}
        </span>
      ))}
    </div>
  );
}

export function LiveWeather({
  weather,
  loading,
  error,
  onRetry,
  variant = "card",
  caption,
}: LiveWeatherProps) {
  const tint = weatherTint(weather);
  const isBanner = variant === "banner";

  if (error && !weather) {
    return (
      <div
        className={`w-full ${
          isBanner ? "max-w-md" : ""
        } rounded-3xl border border-white/80 bg-white/80 px-5 py-4 text-center shadow-sm shadow-sky-100/50`}
      >
        <p className="text-sm text-slate-500">날씨를 불러오지 못했어요</p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-2 text-sm font-medium text-sky-700 underline-offset-2 hover:underline"
        >
          다시 불러오기
        </button>
      </div>
    );
  }

  if (loading && !weather) {
    return (
      <div
        className={`w-full animate-pulse ${
          isBanner ? "max-w-md rounded-full px-5 py-3" : "rounded-3xl px-5 py-5"
        } border border-white/80 bg-white/70 shadow-sm shadow-sky-100/40`}
      >
        <p className="text-center text-sm text-slate-400">
          지금 날씨와 위치를 불러오는 중
        </p>
      </div>
    );
  }

  if (!weather) return null;

  if (isBanner) {
    return (
      <div
        className={`flex w-full max-w-md items-center gap-3 rounded-full border border-white/80 bg-gradient-to-r ${tint} px-4 py-2.5 shadow-sm shadow-sky-100/60`}
      >
        <span className="text-2xl leading-none" aria-hidden="true">
          {weatherEmoji(weather)}
        </span>
        <div className="min-w-0 flex-1 text-left">
          <p className="flex flex-wrap items-baseline gap-x-2 text-slate-800">
            {weather.temperature != null ? (
              <span className="text-lg font-semibold tabular-nums">
                {weather.temperature}°
              </span>
            ) : null}
            <span className="text-sm">{weather.condition}</span>
          </p>
          <div className="mt-0.5 truncate text-xs">
            <LocationLine weather={weather} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <section
      className={`overflow-hidden rounded-3xl border border-white/80 bg-gradient-to-br ${tint} px-5 py-5 shadow-sm shadow-sky-100/50`}
    >
      <div className="flex items-start gap-4">
        <span className="text-4xl leading-none" aria-hidden="true">
          {weatherEmoji(weather)}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium tracking-wide text-slate-500">
            지금 여기
          </p>
          <div className="mt-1 flex flex-wrap items-baseline gap-x-2">
            {weather.temperature != null ? (
              <p className="text-3xl font-semibold tabular-nums tracking-tight text-slate-800">
                {weather.temperature}°
              </p>
            ) : null}
            <p className="text-base text-slate-700">{weather.condition}</p>
          </div>
          <div className="mt-2 text-sm">
            <LocationLine weather={weather} />
          </div>
          <div className="mt-3">
            <MetricChips weather={weather} />
          </div>
        </div>
        <button
          type="button"
          onClick={onRetry}
          className="shrink-0 rounded-full bg-white/70 px-3 py-1 text-[11px] text-slate-500 transition hover:bg-white hover:text-slate-700"
        >
          새로고침
        </button>
      </div>
      {caption ? (
        <p className="mt-4 text-xs text-slate-500">{caption}</p>
      ) : null}
    </section>
  );
}

export function BuriedWeather({ weather }: { weather: CapsuleWeather | null }) {
  if (!weather) return null;

  return (
    <div className="mt-4 inline-flex flex-col items-center gap-1 text-sm text-slate-500">
      <p className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
        <span aria-hidden="true">{weatherEmoji(weather)}</span>
        <span>묻은 날 {weather.condition}</span>
        {weather.temperature != null ? <span>{weather.temperature}°</span> : null}
        {weather.humidity != null ? <span>습도 {weather.humidity}%</span> : null}
      </p>
      {weather.locationName ? (
        <p className="inline-flex items-center gap-1 text-xs">
          <PinIcon />
          {weather.locationName}
        </p>
      ) : null}
    </div>
  );
}
