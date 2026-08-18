import { NextRequest } from "next/server";
import {
  fallbackLocationName,
  reverseGeocode,
  SEOUL,
  type LocationSource,
} from "@/lib/geo";
import {
  fcstBaseDateTime,
  latLngToGrid,
  ncstBaseDateTime,
  parseWeather,
  type KmaItem,
} from "@/lib/kma";

type KmaResponse = {
  response?: {
    header?: { resultCode?: string; resultMsg?: string };
    body?: {
      items?: { item?: KmaItem | KmaItem[] };
    };
  };
};

function itemsFromResponse(data: KmaResponse) {
  const item = data.response?.body?.items?.item;
  if (!item) return [];
  return Array.isArray(item) ? item : [item];
}

function encodedServiceKey(raw: string) {
  try {
    return encodeURIComponent(decodeURIComponent(raw));
  } catch {
    return encodeURIComponent(raw);
  }
}

async function fetchKma(path: string, params: Record<string, string>) {
  const serviceKey = process.env.KMA_SERVICE_KEY;

  if (!serviceKey) {
    throw new Error("KMA_SERVICE_KEY가 없습니다.");
  }

  const search = new URLSearchParams({
    pageNo: "1",
    numOfRows: "1000",
    dataType: "JSON",
    ...params,
  });

  const url = `https://apis.data.go.kr/1360000/VilageFcstInfoService_2.0/${path}?serviceKey=${encodedServiceKey(serviceKey)}&${search.toString()}`;
  const response = await fetch(url, { cache: "no-store" });

  if (!response.ok) {
    throw new Error(`기상청 API 오류 (${response.status})`);
  }

  const data = (await response.json()) as KmaResponse;
  const resultCode = data.response?.header?.resultCode;

  if (resultCode && resultCode !== "00") {
    throw new Error(data.response?.header?.resultMsg ?? "기상청 API 오류");
  }

  return itemsFromResponse(data);
}

export async function GET(request: NextRequest) {
  try {
    const lat = Number(request.nextUrl.searchParams.get("lat") ?? SEOUL.lat);
    const lng = Number(request.nextUrl.searchParams.get("lng") ?? SEOUL.lng);
    const sourceParam = request.nextUrl.searchParams.get("source");
    const locationSource: LocationSource =
      sourceParam === "fallback" ? "fallback" : "gps";
    const { nx, ny } = latLngToGrid(lat, lng);
    const ncst = ncstBaseDateTime();
    const fcst = fcstBaseDateTime();

    const [ncstItems, fcstItems, locationName] = await Promise.all([
      fetchKma("getUltraSrtNcst", {
        base_date: ncst.baseDate,
        base_time: ncst.baseTime,
        nx: String(nx),
        ny: String(ny),
      }),
      fetchKma("getUltraSrtFcst", {
        base_date: fcst.baseDate,
        base_time: fcst.baseTime,
        nx: String(nx),
        ny: String(ny),
      }).catch(() => [] as KmaItem[]),
      reverseGeocode(lat, lng).catch(() => null),
    ]);

    const nearestFcst = fcstItems.filter(
      (item) => item.fcstDate === ncst.baseDate && item.fcstTime === ncst.baseTime,
    );

    const weather = parseWeather([...ncstItems, ...nearestFcst], {
      nx,
      ny,
      baseDate: ncst.baseDate,
      baseTime: ncst.baseTime,
      lat,
      lng,
      locationName: locationName ?? fallbackLocationName(locationSource),
      locationSource,
    });

    return Response.json(weather);
  } catch (error) {
    console.error(error);
    return Response.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "날씨 정보를 가져오지 못했습니다.",
      },
      { status: 500 },
    );
  }
}
