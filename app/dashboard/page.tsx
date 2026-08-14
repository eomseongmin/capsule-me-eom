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
import { useAuth } from "@/lib/auth-context";
import {
  formatCapsuleDate,
  isCapsuleOpen,
  remainingLabel,
  toDate,
  type Capsule,
} from "@/lib/capsules";
import { db } from "@/lib/firebase";

type Filter = "all" | "mine" | "open" | "locked";

const filters: { id: Filter; label: string }[] = [
  { id: "all", label: "전체" },
  { id: "mine", label: "내가 묻은" },
  { id: "open", label: "열 수 있음" },
  { id: "locked", label: "잠김" },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const [capsules, setCapsules] = useState<Capsule[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [now, setNow] = useState(() => new Date());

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
          } satisfies Capsule;
        });

        setCapsules(next);
        setLoading(false);
        setError(null);
      },
      (nextError) => {
        console.error(nextError);
        setError(
          "캡슐 목록을 불러오지 못했어요. Firestore 규칙과 인덱스(createdAt)를 확인해 주세요.",
        );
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
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-800">
            캡슐 보관함
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            묻힌 캡슐을 한눈에 보고, 열람일이 된 캡슐을 열어보세요
          </p>
        </div>
        <Link
          href="/new"
          className="inline-flex items-center justify-center rounded-full bg-slate-800 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-700"
        >
          캡슐 묻기
        </Link>
      </div>

      <div className="mt-8 flex flex-wrap gap-2">
        {filters.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setFilter(item.id)}
            className={`rounded-full px-4 py-2 text-sm transition ${
              filter === item.id
                ? "bg-slate-800 text-white"
                : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"
            }`}
          >
            {item.label}
            <span className="ml-2 text-xs opacity-70">{counts[item.id]}</span>
          </button>
        ))}
      </div>

      {loading ? (
        <p className="mt-16 text-center text-sm text-slate-400">
          캡슐을 불러오는 중...
        </p>
      ) : error ? (
        <p className="mt-16 text-center text-sm text-rose-500">{error}</p>
      ) : filtered.length === 0 ? (
        <div className="mt-16 rounded-3xl border border-dashed border-slate-200 bg-white/70 px-8 py-14 text-center">
          <p className="text-base text-slate-600">아직 볼 캡슐이 없어요</p>
          <p className="mt-2 text-sm text-slate-400">
            첫 캡슐을 묻으면 여기에서 바로 확인할 수 있어요
          </p>
          <Link
            href="/new"
            className="mt-6 inline-flex rounded-full bg-slate-800 px-5 py-2.5 text-sm font-medium text-white"
          >
            첫 캡슐 묻기
          </Link>
        </div>
      ) : (
        <ul className="mt-8 grid gap-4 sm:grid-cols-2">
          {filtered.map((capsule) => {
            const open = isCapsuleOpen(capsule.openAt, now);
            const cover = capsule.photoUrls[0];

            return (
              <li key={capsule.id}>
                <Link
                  href={`/capsule/${capsule.id}`}
                  className="group flex h-full gap-4 rounded-3xl border border-white/80 bg-white/80 p-4 shadow-sm shadow-sky-100/50 transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-gradient-to-br from-sky-100 to-rose-100">
                    {cover && open ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={cover}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-2xl text-slate-300">
                        {open ? "○" : "●"}
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="truncate text-lg font-semibold text-slate-800">
                        {capsule.recipient}
                      </h2>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${
                          open
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {open ? "열림" : "잠김"}
                      </span>
                    </div>

                    <p className="mt-1 text-sm text-slate-500">
                      {open
                        ? "지금 열어볼 수 있어요"
                        : remainingLabel(capsule.openAt, now)}
                    </p>
                    <p className="mt-3 text-xs text-slate-400">
                      열람일 {formatCapsuleDate(capsule.openAt)}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      사진 {capsule.photoCount}장 · 묻은 날{" "}
                      {formatCapsuleDate(capsule.createdAt, "방금")}
                    </p>
                    {user && capsule.uid === user.uid ? (
                      <p className="mt-2 text-xs font-medium text-sky-600">
                        내가 묻은 캡슐
                      </p>
                    ) : null}
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
