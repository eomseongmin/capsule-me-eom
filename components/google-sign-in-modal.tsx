"use client";

import { FirebaseError } from "firebase/app";
import { useEffect, useState } from "react";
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

export function GoogleSignInButton({
  pending,
  label = "Google로 계속하기",
  onClick,
}: {
  pending: boolean;
  label?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={pending}
      className="inline-flex w-full items-center justify-center gap-3 rounded-full border border-slate-200 bg-white px-6 py-3.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
    >
      <GoogleIcon />
      {pending ? "로그인 중..." : label}
    </button>
  );
}

export function GoogleSignInModal({
  open,
  title = "캡슐을 묻으려면 로그인이 필요해요",
  description = "적은 내용은 그대로 두고, 구글로 로그인한 뒤 바로 묻을 수 있어요.",
  closeLabel = "조금 더 적어볼게요",
  onClose,
  onSignedIn,
}: {
  open: boolean;
  title?: string;
  description?: string;
  closeLabel?: string;
  onClose: () => void;
  onSignedIn: () => Promise<void> | void;
}) {
  const { signInWithGoogle } = useAuth();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) return;
    setPending(false);
    setError(null);
  }, [open]);

  if (!open) return null;

  async function handleGoogleSignIn() {
    setError(null);
    setPending(true);

    try {
      await signInWithGoogle();
      await onSignedIn();
    } catch (nextError) {
      setError(authErrorMessage(nextError));
    } finally {
      setPending(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-6 py-8 backdrop-blur-sm"
      onClick={pending ? undefined : onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="google-sign-in-title"
        className="w-full max-w-sm rounded-3xl border border-white/80 bg-white px-6 py-8 text-center shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <h2
          id="google-sign-in-title"
          className="text-lg font-semibold text-slate-800"
        >
          {title}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-500">
          {description}
        </p>

        <div className="mt-6">
          <GoogleSignInButton pending={pending} onClick={handleGoogleSignIn} />
        </div>

        {error ? <p className="mt-3 text-sm text-rose-500">{error}</p> : null}

        <button
          type="button"
          onClick={onClose}
          disabled={pending}
          className="mt-4 text-sm text-slate-400 underline-offset-4 transition hover:text-slate-600 hover:underline disabled:opacity-50"
        >
          {closeLabel}
        </button>
      </div>
    </div>
  );
}
