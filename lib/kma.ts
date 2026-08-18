import type { LocationSource } from "@/lib/geo";

export type { LocationSource };

export type CapsuleWeather = {
  condition: string;
  temperature: number | null;
  humidity: number | null;
  windSpeed: number | null;
  precipitationType: number | null;
  sky: number | null;
  rainfall: string | null;
  nx: number;
  ny: number;
  baseDate: string;
  baseTime: string;
  lat: number | null;
  lng: number | null;
  locationName: string | null;
  locationSource: LocationSource | null;
};

export type KmaItem = {
  category?: string;
  obsrValue?: string;
  fcstValue?: string;
  fcstDate?: string;
  fcstTime?: string;
};

const RE = 6371.00877;
const GRID = 5.0;
const SLAT1 = 30.0;
const SLAT2 = 60.0;
const OLON = 126.0;
const OLAT = 38.0;
const XO = 43;
const YO = 136;
const DEGRAD = Math.PI / 180.0;

export function latLngToGrid(lat: number, lng: number) {
  const re = RE / GRID;
  const slat1 = SLAT1 * DEGRAD;
  const slat2 = SLAT2 * DEGRAD;
  const olon = OLON * DEGRAD;
  const olat = OLAT * DEGRAD;

  let sn =
    Math.tan(Math.PI * 0.25 + slat2 * 0.5) /
    Math.tan(Math.PI * 0.25 + slat1 * 0.5);
  sn = Math.log(Math.cos(slat1) / Math.cos(slat2)) / Math.log(sn);
  let sf = Math.tan(Math.PI * 0.25 + slat1 * 0.5);
  sf = (Math.pow(sf, sn) * Math.cos(slat1)) / sn;
  let ro = Math.tan(Math.PI * 0.25 + olat * 0.5);
  ro = (re * sf) / Math.pow(ro, sn);

  let ra = Math.tan(Math.PI * 0.25 + lat * DEGRAD * 0.5);
  ra = (re * sf) / Math.pow(ra, sn);
  let theta = lng * DEGRAD - olon;
  if (theta > Math.PI) theta -= 2.0 * Math.PI;
  if (theta < -Math.PI) theta += 2.0 * Math.PI;
  theta *= sn;

  return {
    nx: Math.floor(ra * Math.sin(theta) + XO + 0.5),
    ny: Math.floor(ro - ra * Math.cos(theta) + YO + 0.5),
  };
}

export function kstParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  const get = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value ?? 0);

  return {
    year: get("year"),
    month: get("month"),
    day: get("day"),
    hour: get("hour"),
    minute: get("minute"),
  };
}

function pad2(value: number) {
  return String(value).padStart(2, "0");
}

function shiftHour(
  year: number,
  month: number,
  day: number,
  hour: number,
  delta: number,
) {
  const utc = Date.UTC(year, month - 1, day, hour + delta);
  const shifted = new Date(utc);

  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth() + 1,
    day: shifted.getUTCDate(),
    hour: shifted.getUTCHours(),
  };
}

export function ncstBaseDateTime(now = new Date()) {
  const kst = kstParts(now);
  const shifted =
    kst.minute < 10
      ? shiftHour(kst.year, kst.month, kst.day, kst.hour, -1)
      : kst;

  return {
    baseDate: `${shifted.year}${pad2(shifted.month)}${pad2(shifted.day)}`,
    baseTime: `${pad2(shifted.hour)}00`,
  };
}

export function fcstBaseDateTime(now = new Date()) {
  const kst = kstParts(now);
  const shifted =
    kst.minute < 45
      ? shiftHour(kst.year, kst.month, kst.day, kst.hour, -1)
      : kst;

  return {
    baseDate: `${shifted.year}${pad2(shifted.month)}${pad2(shifted.day)}`,
    baseTime: `${pad2(shifted.hour)}30`,
  };
}

function toNumber(value: string | undefined) {
  if (value == null || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function skyLabel(sky: number | null) {
  switch (sky) {
    case 1:
      return "맑음";
    case 3:
      return "구름많음";
    case 4:
      return "흐림";
    default:
      return null;
  }
}

function precipitationLabel(pty: number | null) {
  switch (pty) {
    case 1:
      return "비";
    case 2:
      return "비/눈";
    case 3:
      return "눈";
    case 5:
      return "빗방울";
    case 6:
      return "진눈깨비";
    case 7:
      return "눈날림";
    default:
      return null;
  }
}

export function weatherCondition(pty: number | null, sky: number | null) {
  return precipitationLabel(pty) ?? skyLabel(sky) ?? "날씨 정보 없음";
}

export function formatWeatherSummary(weather: CapsuleWeather | null | undefined) {
  if (!weather) return null;

  const parts = [weather.condition];
  if (weather.temperature != null) parts.push(`${weather.temperature}°C`);
  if (weather.humidity != null) parts.push(`습도 ${weather.humidity}%`);
  if (weather.locationName) parts.push(weather.locationName);
  return parts.join(" · ");
}

export function weatherEmoji(weather: Pick<CapsuleWeather, "precipitationType" | "sky">) {
  switch (weather.precipitationType) {
    case 1:
    case 5:
      return "🌧️";
    case 2:
    case 6:
      return "🌨️";
    case 3:
    case 7:
      return "❄️";
    default:
      break;
  }

  switch (weather.sky) {
    case 1:
      return "☀️";
    case 3:
      return "⛅";
    case 4:
      return "☁️";
    default:
      return "🌤️";
  }
}

export type SkyKind = "sun" | "cloud" | "rain" | "snow" | "storm" | "mist";

export function skyKindFromWeather(
  weather: Pick<CapsuleWeather, "precipitationType" | "sky" | "condition"> | null | undefined,
): SkyKind {
  if (!weather) return "mist";

  switch (weather.precipitationType) {
    case 1:
    case 5:
      return "rain";
    case 2:
    case 6:
      return "storm";
    case 3:
    case 7:
      return "snow";
    default:
      break;
  }

  if (weather.condition.includes("비")) return "rain";
  if (weather.condition.includes("눈")) return "snow";
  if (weather.condition.includes("흐림")) return "cloud";
  if (weather.condition.includes("구름")) return "cloud";
  if (weather.condition.includes("맑")) return "sun";

  switch (weather.sky) {
    case 1:
      return "sun";
    case 3:
      return "cloud";
    case 4:
      return "mist";
    default:
      return "mist";
  }
}

export function hasRainfall(rainfall: string | null | undefined) {
  if (!rainfall) return false;
  return rainfall !== "강수없음" && rainfall !== "0" && rainfall !== "0mm";
}

function valuesByCategory(items: KmaItem[]) {
  const map = new Map<string, string>();

  for (const item of items) {
    if (!item.category) continue;
    const value = item.obsrValue ?? item.fcstValue;
    if (value != null) map.set(item.category, value);
  }

  return map;
}

export function parseWeather(
  items: KmaItem[],
  extras: {
    nx: number;
    ny: number;
    baseDate: string;
    baseTime: string;
    lat?: number | null;
    lng?: number | null;
    locationName?: string | null;
    locationSource?: LocationSource | null;
  },
): CapsuleWeather {
  const values = valuesByCategory(items);
  const precipitationType = toNumber(values.get("PTY"));
  const sky = toNumber(values.get("SKY"));

  return {
    condition: weatherCondition(precipitationType, sky),
    temperature: toNumber(values.get("T1H")),
    humidity: toNumber(values.get("REH")),
    windSpeed: toNumber(values.get("WSD")),
    precipitationType,
    sky,
    rainfall: values.get("RN1") ?? null,
    nx: extras.nx,
    ny: extras.ny,
    baseDate: extras.baseDate,
    baseTime: extras.baseTime,
    lat: extras.lat ?? null,
    lng: extras.lng ?? null,
    locationName: extras.locationName ?? null,
    locationSource: extras.locationSource ?? null,
  };
}

export function parseWeatherFromUnknown(value: unknown): CapsuleWeather | null {
  if (!value || typeof value !== "object") return null;

  const data = value as Record<string, unknown>;
  const condition = String(data.condition ?? "").trim();
  if (!condition) return null;

  const locationSource =
    data.locationSource === "gps" || data.locationSource === "fallback"
      ? data.locationSource
      : null;

  return {
    condition,
    temperature:
      typeof data.temperature === "number" ? data.temperature : null,
    humidity: typeof data.humidity === "number" ? data.humidity : null,
    windSpeed: typeof data.windSpeed === "number" ? data.windSpeed : null,
    precipitationType:
      typeof data.precipitationType === "number"
        ? data.precipitationType
        : null,
    sky: typeof data.sky === "number" ? data.sky : null,
    rainfall: typeof data.rainfall === "string" ? data.rainfall : null,
    nx: Number(data.nx ?? 0),
    ny: Number(data.ny ?? 0),
    baseDate: String(data.baseDate ?? ""),
    baseTime: String(data.baseTime ?? ""),
    lat: typeof data.lat === "number" ? data.lat : null,
    lng: typeof data.lng === "number" ? data.lng : null,
    locationName:
      typeof data.locationName === "string" && data.locationName.trim()
        ? data.locationName
        : null,
    locationSource,
  };
}
