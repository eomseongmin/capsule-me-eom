"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  collection,
  onSnapshot,
  orderBy,
  query,
  type Timestamp,
} from "firebase/firestore";
import { CapsuleVisual } from "@/components/capsule-visual";
import { DraggableCapsule } from "@/components/draggable-capsule";
import { WeatherSky } from "@/components/weather-sky";
import { fallbackMoodFromWeather, parseCapsuleMood } from "@/lib/capsule-mood";
import {
  loadCapsulePositions,
  saveCapsulePosition,
  type CapsulePosition,
} from "@/lib/capsule-positions";
import { useAuth } from "@/lib/auth-context";
import {
  ddayLift,
  hashString,
  isCapsuleOpen,
  remainingLabel,
  toDate,
  type Capsule,
} from "@/lib/capsules";
import { db } from "@/lib/firebase";
import { parseWeatherFromUnknown } from "@/lib/kma";
import { useLiveWeather } from "@/lib/use-live-weather";

type Filter = "all" | "mine" | "open" | "locked";

const filters: { id: Filter; label: string }[] = [
  { id: "all", label: "전체" },
  { id: "mine", label: "내가 묻은" },
  { id: "open", label: "열 수 있음" },
  { id: "locked", label: "잠김" },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const { weather: liveWeather } = useLiveWeather();
  const [capsules, setCapsules] = useState<Capsule[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [now, setNow] = useState(() => new Date());
  const [activeId, setActiveId] = useState<string | null>(null);
  const [positions, setPositions] = useState<Record<string, CapsulePosition>>(
    {},
  );

  useEffect(() => {
    setPositions(loadCapsulePositions());
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const capsulesQuery = query(
      collection(db, "capsules"),
      orderBy("createdAt", "desc"),
    );

    const unsubscribe = onSnapshot(
      capsulesQuery,
      (snapshot) => {
        const next = snapshot.docs.map((doc) => {
          const data = doc.data();
          const openAt =
            toDate(data.openAt as Timestamp | Date | string | null) ??
            new Date(0);

          return {
            id: doc.id,
            uid: String(data.uid ?? ""),
            recipient: String(data.recipient ?? "이름 없음"),
            letter: String(data.letter ?? ""),
            openAt,
            photoUrls: Array.isArray(data.photoUrls)
              ? data.photoUrls.map(String)
              : [],
            photoPaths: Array.isArray(data.photoPaths)
              ? data.photoPaths.map(String)
              : [],
            photoCount: Number(data.photoCount ?? data.photoUrls?.length ?? 0),
            createdAt: toDate(data.createdAt as Timestamp | Date | string | null),
            weather: parseWeatherFromUnknown(data.weather),
            mood: parseCapsuleMood(data.mood),
          } satisfies Capsule;
        });

        setCapsules(next);
        setLoading(false);
        setError(null);
      },
      (nextError) => {
        console.error(nextError);
        setError("캡슐 목록을 불러오지 못했어요.");
        setLoading(false);
      },
    );

    return unsubscribe;
  }, []);

  const filtered = useMemo(() => {
    return capsules.filter((capsule) => {
      const open = isCapsuleOpen(capsule.openAt, now);
      if (filter === "mine") return user ? capsule.uid === user.uid : false;
      if (filter === "open") return open;
      if (filter === "locked") return !open;
      return true;
    });
  }, [capsules, filter, now, user]);

  const floats = useMemo(() => {
    return filtered.map((capsule, index) => {
      const hash = hashString(capsule.id);
      const lift = ddayLift(capsule.openAt, now);
      const open = isCapsuleOpen(capsule.openAt, now);
      const mood =
        capsule.mood ?? fallbackMoodFromWeather(capsule.weather?.condition);
      const left = 6 + ((hash % 860) / 10);
      const top = 8 + (1 - lift) * 68 + ((hash >> 9) % 9) - 4;
      const size = 78 + Math.round(lift * 52) + (hash % 12);
      const tilt = ((hash >> 4) % 17) - 8;
      const delay = ((hash % 18) / 10) * -1;

      return {
        capsule,
        mood,
        open,
        lift,
        hash,
        left: Math.min(88, Math.max(4, left + (index % 3) * 1.4)),
        top: Math.min(78, Math.max(4, top)),
        size,
        tilt,
        delay,
      };
    });
  }, [filtered, now]);

  const counts = useMemo(
    () => ({
      all: capsules.length,
      mine: user ? capsules.filter((c) => c.uid === user.uid).length : 0,
      open: capsules.filter((c) => isCapsuleOpen(c.openAt, now)).length,
      locked: capsules.filter((c) => !isCapsuleOpen(c.openAt, now)).length,
    }),
    [capsules, now, user],
  );

  return (
    <main className="relative min-h-[calc(100vh-4.5rem)] overflow-hidden">
      <WeatherSky weather={liveWeather} />

      <div className="relative z-10 px-6 pt-6">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-white drop-shadow">
              캡슐 보관함
            </h1>
            <p className="mt-2 text-sm text-white/80">
              D-Day가 가까운 캡슐일수록 더 높이 떠 있어요. 드래그해서 옮겨 보세요
            </p>
          </div>
          <Link
            href="/new"
            className="inline-flex items-center justify-center rounded-full bg-white/90 px-5 py-2.5 text-sm font-medium text-slate-800 shadow-sm transition hover:bg-white"
          >
            캡슐 묻기
          </Link>
        </div>

        <div className="mx-auto mt-5 flex w-full max-w-5xl flex-wrap gap-2">
          {filters.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={`rounded-full px-4 py-2 text-sm backdrop-blur-md transition ${
                filter === item.id
                  ? "bg-white text-slate-800"
                  : "bg-white/25 text-white hover:bg-white/40"
              }`}
            >
              {item.label}
              <span className="ml-2 text-xs opacity-70">{counts[item.id]}</span>
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <p className="relative z-10 mt-24 text-center text-sm text-white/80">
          캡슐이 하늘로 떠오르는 중...
        </p>
      ) : error ? (
        <p className="relative z-10 mt-24 text-center text-sm text-rose-100">
          {error}
        </p>
      ) : floats.length === 0 ? (
        <div className="relative z-10 mx-auto mt-24 max-w-md rounded-3xl bg-white/80 px-8 py-12 text-center">
          <p className="text-base text-slate-600">아직 떠 있는 캡슐이 없어요</p>
          <Link
            href="/new"
            className="mt-6 inline-flex rounded-full bg-slate-800 px-5 py-2.5 text-sm font-medium text-white"
          >
            첫 캡슐 묻기
          </Link>
        </div>
      ) : (
        <div className="relative z-10 h-[calc(100vh-11rem)] w-full">
          {floats.map((item) => {
            const placed = positions[item.capsule.id];
            const left = placed?.left ?? item.left;
            const top = placed?.top ?? item.top;

            return (
              <DraggableCapsule
                key={item.capsule.id}
                id={item.capsule.id}
                href={`/capsule/${item.capsule.id}`}
                left={left}
                top={top}
                size={item.size}
                zIndex={item.open ? 20 : 10}
                delay={item.delay}
                duration={4.6 + (item.hash % 3)}
                onDrag={(id, nextLeft, nextTop) => {
                  setPositions((prev) => ({
                    ...prev,
                    [id]: { left: nextLeft, top: nextTop },
                  }));
                }}
                onDrop={(id, nextLeft, nextTop) => {
                  saveCapsulePosition(id, nextLeft, nextTop);
                }}
                onHover={setActiveId}
                label={
                  <div
                    className={`pointer-events-none absolute left-1/2 top-full mt-1 w-40 -translate-x-1/2 rounded-2xl bg-white/90 px-3 py-2 text-center shadow-lg transition ${
                      activeId === item.capsule.id
                        ? "opacity-100"
                        : "opacity-0 group-hover:opacity-100"
                    }`}
                  >
                    <p className="truncate text-sm font-medium text-slate-800">
                      {item.capsule.recipient}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      {item.open
                        ? "지금 열 수 있어요"
                        : remainingLabel(item.capsule.openAt, now)}
                    </p>
                    {item.mood.keywords[0] ? (
                      <p className="mt-1 truncate text-[11px] text-slate-400">
                        #{item.mood.keywords.slice(0, 2).join(" #")}
                      </p>
                    ) : null}
                  </div>
                }
              >
                <CapsuleVisual
                  mood={item.mood}
                  weather={item.capsule.weather}
                  size={item.size}
                  tilt={item.tilt}
                  glow={item.open || item.lift > 0.72}
                />
              </DraggableCapsule>
            );
          })}
        </div>
      )}
    </main>
  );
}
