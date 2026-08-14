"use client";

import { FirebaseError } from "firebase/app";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/lib/auth-context";

function authErrorMessage(error: unknown) {
  if (error instanceof FirebaseError) {
    switch (error.code) {
      case "auth/popup-closed-by-user":
      case "auth/cancelled-popup-request":
        return "로그인이 취소되었습니다.";
      case "auth/unauthorized-domain":
        return "이 도메인은 Firebase 인증에 허용되지 않았습니다.";
      default:
        return "로그인에 실패했습니다. 잠시 후 다시 시도해 주세요.";
    }
  }

  return "로그인에 실패했습니다. 잠시 후 다시 시도해 주세요.";
}

function GoogleIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5">
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </svg>
  );
}

export function HomeHero() {
  const { user, loading, signInWithGoogle, logout } = useAuth();
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleGoogleSignIn() {
    setError(null);
    setPending(true);

    try {
      await signInWithGoogle();
      router.push("/dashboard");
    } catch (nextError) {
      setError(authErrorMessage(nextError));
    } finally {
      setPending(false);
    }
  }

  async function handleLogout() {
    setError(null);
    await logout();
  }

  return (
    <main className="w-full max-w-md rounded-3xl border border-white/80 bg-white/85 px-8 py-14 text-center shadow-xl shadow-sky-100/70 backdrop-blur-sm">
      <h1 className="text-5xl font-semibold tracking-tight text-slate-800 sm:text-6xl">
        캡슐 미
      </h1>
      <p className="mt-5 text-base leading-relaxed text-slate-500 sm:text-lg">
        사진과 편지를 묻고, 열람일에 함께 열어요
      </p>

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
        <div className="mt-10 flex flex-col items-center gap-4">
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={pending}
            className="inline-flex items-center justify-center gap-3 rounded-full border border-slate-200 bg-white px-6 py-3.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <GoogleIcon />
            {pending ? "로그인 중..." : "Google로 시작하기"}
          </button>
          {error ? <p className="text-sm text-rose-500">{error}</p> : null}
        </div>
      )}
    </main>
  );
}
