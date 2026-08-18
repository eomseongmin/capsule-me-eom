"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { doc, getDoc, type Timestamp } from "firebase/firestore";
import { CapsuleVisual } from "@/components/capsule-visual";
import { BuriedWeather } from "@/components/live-weather";
import { WeatherSky } from "@/components/weather-sky";
import { useAuth } from "@/lib/auth-context";
import {
  buriedProgress,
  countdownParts,
  formatCapsuleDate,
  isCapsuleOpen,
  toDate,
  type Capsule,
} from "@/lib/capsules";
import { db } from "@/lib/firebase";
import { parseWeatherFromUnknown } from "@/lib/kma";
import { parseCapsuleMood } from "@/lib/capsule-mood";

type CapsulePageProps = {
  params: Promise<{ id: string }>;
};

function CountdownCell({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex min-w-16 flex-col items-center rounded-2xl bg-white/70 px-3 py-3">
      <span className="text-2xl font-semibold tabular-nums text-slate-800">
        {String(value).padStart(2, "0")}
      </span>
      <span className="mt-1 text-[11px] text-slate-400">{label}</span>
    </div>
  );
}

export default function CapsulePage({ params }: CapsulePageProps) {
  const { user } = useAuth();
  const [id, setId] = useState<string | null>(null);
  const [capsule, setCapsule] = useState<Capsule | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    let active = true;

    params.then((value) => {
      if (active) setId(value.id);
    });

    return () => {
      active = false;
    };
  }, [params]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!id) return;

    let active = true;

    async function load() {
      setLoading(true);
      setError(null);

      try {
        const snapshot = await getDoc(doc(db, "capsules", id!));

        if (!snapshot.exists()) {
          if (active) {
            setCapsule(null);
            setError("캡슐을 찾을 수 없어요.");
          }
          return;
        }

        const data = snapshot.data();
        const openAt =
          toDate(data.openAt as Timestamp | Date | string | null) ?? new Date(0);

        if (active) {
          setCapsule({
            id: snapshot.id,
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
            createdAt: toDate(
              data.createdAt as Timestamp | Date | string | null,
            ),
            weather: parseWeatherFromUnknown(data.weather),
            mood: parseCapsuleMood(data.mood),
          });
        }
      } catch (nextError) {
        console.error(nextError);
        if (active) {
          setError("캡슐을 불러오지 못했어요.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    load();

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <main className="mx-auto flex w-full max-w-2xl flex-1 items-center justify-center px-6 py-16">
        <p className="text-sm text-slate-400">캡슐을 여는 중...</p>
      </main>
    );
  }

  if (error || !capsule) {
    return (
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-6 py-16 text-center">
        <p className="text-base text-slate-600">{error ?? "캡슐이 없어요"}</p>
        <Link
          href="/dashboard"
          className="mt-6 rounded-full bg-slate-800 px-5 py-2.5 text-sm font-medium text-white"
        >
          캡슐 보관함으로
        </Link>
      </main>
    );
  }

  const unlocked = isCapsuleOpen(capsule.openAt, now);
  const mine = user?.uid === capsule.uid;
  const countdown = countdownParts(capsule.openAt, now);
  const progress = buriedProgress(capsule.createdAt, capsule.openAt, now);

  return (
    <main className="relative min-h-[calc(100vh-4.5rem)] flex-1 overflow-hidden">
      <WeatherSky weather={capsule.weather} />
      <div className="relative z-10 mx-auto w-full max-w-2xl px-6 py-10">
      <Link
        href="/dashboard"
        className="text-sm text-white/80 transition hover:text-white"
      >
        ← 캡슐 보관함
      </Link>

      <article className="mt-6 overflow-hidden rounded-[2rem] border border-white/80 bg-white/85 shadow-sm shadow-sky-100/60">
        <header
          className="px-8 py-10 text-center"
          style={{
            background: capsule.mood
              ? `linear-gradient(160deg, ${capsule.mood.accent} 0%, ${capsule.mood.primary}33 55%, ${capsule.mood.secondary}55 100%)`
              : undefined,
          }}
        >
          {capsule.mood ? (
            <div className="mb-4 flex justify-center">
              <CapsuleVisual
                mood={capsule.mood}
                weather={capsule.weather}
                size={140}
                glow={unlocked}
              />
            </div>
          ) : null}
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span
              className={`rounded-full px-3 py-1 text-xs font-medium ${
                unlocked
                  ? "bg-emerald-100/80 text-emerald-700"
                  : "bg-amber-100/80 text-amber-700"
              }`}
            >
              {unlocked ? "열린 캡슐" : "잠긴 캡슐"}
            </span>
            {mine ? (
              <span className="rounded-full bg-sky-100/80 px-3 py-1 text-xs font-medium text-sky-700">
                내가 묻은 캡슐
              </span>
            ) : null}
          </div>

          <p className="mt-6 text-sm text-slate-500">To.</p>
          <h1 className="mt-1 text-4xl font-semibold tracking-tight text-slate-800">
            {capsule.recipient}
          </h1>
          <p className="mt-4 text-sm text-slate-500">
            열람일 {formatCapsuleDate(capsule.openAt)}
          </p>
          <BuriedWeather weather={capsule.weather} />
          {capsule.mood?.keywords.length ? (
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {capsule.mood.keywords.map((keyword) => (
                <span
                  key={keyword}
                  className="rounded-full bg-white/70 px-3 py-1 text-xs font-medium text-slate-600"
                >
                  #{keyword}
                </span>
              ))}
            </div>
          ) : null}
        </header>

        <div className="px-8 py-10">
          {unlocked ? (
            <>
              {capsule.mood?.phrase ? (
                <p className="mb-6 text-center text-base font-medium text-slate-600">
                  “{capsule.mood.phrase}”
                </p>
              ) : null}
              <p className="whitespace-pre-wrap text-base leading-relaxed text-slate-700">
                {capsule.letter}
              </p>

              {capsule.photoUrls.length > 0 ? (
                <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {capsule.photoUrls.map((src) => (
                    <a
                      key={src}
                      href={src}
                      target="_blank"
                      rel="noreferrer"
                      className="group overflow-hidden rounded-2xl"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={src}
                        alt=""
                        className="aspect-square w-full object-cover transition group-hover:scale-105"
                      />
                    </a>
                  ))}
                </div>
              ) : (
                <p className="mt-8 text-sm text-slate-400">
                  첨부된 사진이 없어요
                </p>
              )}

              <p className="mt-10 text-center text-xs text-slate-400">
                묻은 날 {formatCapsuleDate(capsule.createdAt, "기록 없음")}
              </p>
            </>
          ) : (
            <div className="text-center">
              <p className="text-lg font-medium text-slate-700">
                아직 기간이 남았어요
              </p>
              <p className="mt-2 text-sm text-slate-500">
                열람일이 되면 편지와 사진이 열립니다
              </p>

              <div className="mt-8 flex justify-center gap-2">
                <CountdownCell value={countdown.days} label="일" />
                <CountdownCell value={countdown.hours} label="시간" />
                <CountdownCell value={countdown.minutes} label="분" />
                <CountdownCell value={countdown.seconds} label="초" />
              </div>

              <div className="mx-auto mt-8 h-1.5 w-full max-w-sm overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-sky-400 to-rose-400 transition-all duration-1000"
                  style={{ width: `${Math.round(progress * 100)}%` }}
                />
              </div>

              <div className="mt-8 flex flex-wrap justify-center gap-4 text-xs text-slate-400">
                <span>사진 {capsule.photoCount}장 함께 묻힘</span>
                <span>
                  묻은 날 {formatCapsuleDate(capsule.createdAt, "기록 없음")}
                </span>
              </div>
            </div>
          )}
        </div>
      </article>
      </div>
    </main>
  );
}
