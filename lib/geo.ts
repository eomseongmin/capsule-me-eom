export const SEOUL = {
  lat: 37.5665,
  lng: 126.978,
  name: "서울특별시 중구",
};

export type LocationSource = "gps" | "fallback";

type NominatimAddress = {
  state?: string;
  province?: string;
  city?: string;
  town?: string;
  village?: string;
  county?: string;
  borough?: string;
  city_district?: string;
  suburb?: string;
  neighbourhood?: string;
  quarter?: string;
};

type NominatimResponse = {
  display_name?: string;
  address?: NominatimAddress;
};

function uniqueJoin(parts: Array<string | undefined>) {
  return [...new Set(parts.map((part) => part?.trim()).filter(Boolean))].join(
    " ",
  );
}

export function formatNominatimAddress(data: NominatimResponse) {
  const address = data.address ?? {};
  const region = address.state || address.province || address.city;
  const district =
    address.borough ||
    address.city_district ||
    address.county ||
    address.town ||
    address.village ||
    address.suburb;
  const neighborhood = address.neighbourhood || address.quarter || address.suburb;

  const compact = uniqueJoin(
    region === district ? [region, neighborhood] : [region, district],
  );

  if (compact) return compact;

  return (
    data.display_name
      ?.split(",")
      .slice(0, 2)
      .map((part) => part.trim())
      .join(" ") ?? null
  );
}

export async function reverseGeocode(lat: number, lng: number) {
  const url = new URL("https://nominatim.openstreetmap.org/reverse");
  url.searchParams.set("lat", String(lat));
  url.searchParams.set("lon", String(lng));
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("accept-language", "ko");
  url.searchParams.set("zoom", "14");
  url.searchParams.set("addressdetails", "1");

  const response = await fetch(url, {
    cache: "no-store",
    headers: {
      Accept: "application/json",
      "User-Agent": "capsule-me-eom/1.0 (time-capsule weather snapshot)",
    },
    signal: AbortSignal.timeout(3500),
  });

  if (!response.ok) return null;

  const data = (await response.json()) as NominatimResponse;
  return formatNominatimAddress(data);
}

export function fallbackLocationName(source: LocationSource) {
  return source === "fallback" ? `${SEOUL.name} · 기본 위치` : "현재 위치";
}
