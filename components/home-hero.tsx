"use client";

import Image from "next/image";
import Link from "next/link";
import { CapsuleCompose } from "@/components/capsule-compose";
import { CapsuleShapeRow } from "@/components/capsule-shape-row";
import { useAuth } from "@/lib/auth-context";
import { useCapsuleCount } from "@/lib/use-capsule-count";

function CapsuleCountLine({
  count,
  loading,
}: {
  count: number | null;
  loading: boolean;
}) {
  if (loading) {
    return (
      <p className="mt-6 text-sm text-slate-400">묻힌 캡슐을 세고 있어요</p>
    );
  }

  if (count == null) return null;

  if (count === 0) {
    return (
      <p className="mt-6 text-sm text-slate-500">
        아직 묻힌 캡슐이 없어요. 첫 번째 캡슐을 남겨보세요
      </p>
    );
  }

  return (
    <p className="mt-6 text-sm text-slate-500">
      지금까지{" "}
      <span className="font-semibold tabular-nums text-slate-800">
        {count.toLocaleString("ko-KR")}
      </span>
      개의 캡슐이 묻혔어요
    </p>
  );
}

export function HomeHero() {
  const { user, loading, logout } = useAuth();
  const { count, loading: countLoading } = useCapsuleCount();

  async function handleLogout() {
    await logout();
  }

  return (
    <main className="w-full max-w-md rounded-3xl border border-white/80 bg-white/85 px-8 py-12 text-center shadow-xl shadow-sky-100/70 backdrop-blur-sm">
      <CapsuleShapeRow size={34} className="mb-6" />
      <p className="mb-4 text-xs text-slate-400">
        날씨에 따라 햇살, 구름, 빗방울, 눈꽃처럼 모양이 달라져요
      </p>
      <h1 className="text-5xl font-semibold tracking-tight text-slate-800 sm:text-6xl">
        캡슐 미
      </h1>
      <p className="mt-5 text-base leading-relaxed text-slate-500 sm:text-lg">
        사진과 편지를 묻고, 열람일에 함께 열어요
      </p>
      <CapsuleCountLine count={count} loading={countLoading} />

      {loading ? (
        <p className="mt-10 text-sm text-slate-400">로그인 상태를 확인하고 있어요</p>
      ) : user ? (
        <div className="mt-10 flex flex-col items-center gap-4">
          <div className="flex items-center gap-3">
            {user.photoURL ? (
              <Image
                src={user.photoURL}
                alt=""
                width={40}
                height={40}
                className="h-10 w-10 rounded-full"
                referrerPolicy="no-referrer"
              />
            ) : null}
            <p className="text-sm text-slate-600">
              {user.displayName ?? user.email}님, 안녕하세요
            </p>
          </div>
          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center rounded-full bg-slate-800 px-8 py-3.5 text-sm font-medium text-white transition hover:bg-slate-700"
          >
            캡슐 보관함
          </Link>
          <Link
            href="/new"
            className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-8 py-3.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            캡슐 묻으러 가기
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="text-sm text-slate-400 underline-offset-4 transition hover:text-slate-600 hover:underline"
          >
            로그아웃
          </button>
        </div>
      ) : (
        <CapsuleCompose variant="home" />
      )}
    </main>
  );
}
