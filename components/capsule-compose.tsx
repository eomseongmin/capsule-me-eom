"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { BuriedWeather, LiveWeather } from "@/components/live-weather";
import { CapsuleShapeRow } from "@/components/capsule-shape-row";
import { CapsuleVisual } from "@/components/capsule-visual";
import { GoogleSignInModal } from "@/components/google-sign-in-modal";
import { useAuth } from "@/lib/auth-context";
import {
  clearCapsuleDraft,
  loadCapsuleDraft,
  saveCapsuleDraft,
} from "@/lib/capsule-draft";
import { fallbackMoodFromWeather } from "@/lib/capsule-mood";
import { createCapsule, type CreatedCapsule } from "@/lib/create-capsule";
import { auth } from "@/lib/firebase";
import { useLiveWeather } from "@/lib/use-live-weather";

function formatOpenAt(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function CapsuleCompose({
  variant = "page",
}: {
  variant?: "home" | "page";
}) {
  const compact = variant === "home";
  const { user } = useAuth();
  const {
    weather: liveWeather,
    loading: weatherLoading,
    error: weatherError,
    refresh: refreshWeather,
  } = useLiveWeather();
  const [recipient, setRecipient] = useState("");
  const [letter, setLetter] = useState("");
  const [openAt, setOpenAt] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [progress, setProgress] = useState("");
  const [result, setResult] = useState<CreatedCapsule | null>(null);
  const [loginOpen, setLoginOpen] = useState(false);
  const [draftReady, setDraftReady] = useState(false);
  const submitAfterLogin = useRef(false);

  useEffect(() => {
    const draft = loadCapsuleDraft();
    if (draft) {
      setRecipient(draft.recipient);
      setLetter(draft.letter);
      setOpenAt(draft.openAt);
    }
    setDraftReady(true);
  }, []);

  useEffect(() => {
    if (!draftReady) return;
    saveCapsuleDraft({ recipient, letter, openAt });
  }, [draftReady, recipient, letter, openAt]);

  useEffect(() => {
    const urls = files.map((file) => URL.createObjectURL(file));
    setPreviews(urls);
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [files]);

  function resetForm() {
    setRecipient("");
    setLetter("");
    setOpenAt("");
    setFiles([]);
    setResult(null);
    clearCapsuleDraft();
  }

  async function submitCapsule(uid: string) {
    setSubmitting(true);
    setProgress(
      files.length > 0 ? `사진 올리는 중 (0/${files.length})` : "캡슐 묻는 중",
    );

    try {
      const created = await createCapsule({
        uid,
        recipient,
        letter,
        openAt,
        files,
        weather: liveWeather,
        refreshWeather,
        onProgress: setProgress,
      });

      clearCapsuleDraft();
      setResult(created);
    } catch (error) {
      console.error(error);
      alert(
        error instanceof Error
          ? error.message
          : "업로드에 실패했습니다. 잠시 후 다시 시도해 주세요.",
      );
    } finally {
      setSubmitting(false);
      setProgress("");
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const uid = user?.uid ?? auth.currentUser?.uid;
    if (!uid) {
      saveCapsuleDraft({ recipient, letter, openAt });
      submitAfterLogin.current = true;
      setLoginOpen(true);
      return;
    }

    await submitCapsule(uid);
  }

  async function handleSignedIn() {
    setLoginOpen(false);

    const uid = auth.currentUser?.uid;
    if (!uid || !submitAfterLogin.current) return;

    submitAfterLogin.current = false;
    await submitCapsule(uid);
  }

  const previewMood = fallbackMoodFromWeather(liveWeather?.condition);

  if (result) {
    return (
      <div>
        <div
          className={
            compact
              ? "rounded-2xl border border-emerald-100 bg-emerald-50/70 px-5 py-8 text-center"
              : "rounded-3xl border border-emerald-100 bg-emerald-50/70 px-8 py-10 text-center"
          }
        >
          <p className="text-sm font-medium text-emerald-600">캡슐을 묻었어요</p>
          <h2 className="mt-3 text-2xl font-semibold text-slate-800">
            {result.recipient}님에게
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            {formatOpenAt(result.openAt)}에 열 수 있어요
          </p>
          <BuriedWeather weather={result.weather} />

          {result.mood ? (
            <div className="mt-6 flex justify-center">
              <CapsuleVisual mood={result.mood} size={compact ? 96 : 120} />
            </div>
          ) : null}
          {result.mood?.keywords.length ? (
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {result.mood.keywords.map((keyword) => (
                <span
                  key={keyword}
                  className="rounded-full bg-white px-3 py-1 text-xs text-slate-500"
                >
                  #{keyword}
                </span>
              ))}
            </div>
          ) : null}

          {result.photoUrls.length > 0 ? (
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {result.photoUrls.map((src) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={src}
                  src={src}
                  alt=""
                  className="h-20 w-20 rounded-2xl object-cover"
                />
              ))}
            </div>
          ) : null}

          <p className="mt-6 text-xs text-slate-400">캡슐 번호 {result.id}</p>
        </div>

        <div className="mt-6 flex flex-col gap-3">
          <Link
            href={`/capsule/${result.id}`}
            className="rounded-full bg-slate-800 px-6 py-3.5 text-center text-sm font-medium text-white transition hover:bg-slate-700"
          >
            캡슐 보러 가기
          </Link>
          <Link
            href="/dashboard"
            className="rounded-full border border-slate-200 px-6 py-3.5 text-center text-sm font-medium text-slate-600 transition hover:bg-slate-50"
          >
            캡슐 보관함에서 보기
          </Link>
          <button
            type="button"
            onClick={resetForm}
            className="rounded-full border border-transparent px-6 py-3.5 text-sm font-medium text-slate-400 transition hover:text-slate-600"
          >
            캡슐 하나 더 묻기
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      {compact ? null : (
        <>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-800">
            캡슐 묻기
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            {user
              ? "지금 이 날씨와 위치가 캡슐에 함께 묻혀요"
              : "먼저 적어보고, 묻을 때 로그인하면 돼요"}
          </p>

          <CapsuleShapeRow size={40} className="mt-6" />
          <p className="mt-3 text-center text-xs text-slate-400">
            캡슐 모양은 그날의 날씨와 기분에 따라 달라져요
          </p>

          <div className="mt-6">
            <LiveWeather
              weather={liveWeather}
              loading={weatherLoading}
              error={weatherError}
              onRetry={() => void refreshWeather()}
              caption={
                liveWeather?.locationSource === "fallback"
                  ? "위치 권한을 허용하면 내 동네 날씨로 보여요"
                  : "지금 이 순간이 캡슐에 함께 묻혀요"
              }
            />
          </div>
        </>
      )}

      <form
        onSubmit={handleSubmit}
        className={`flex flex-col gap-5 ${compact ? "mt-8 text-left" : "mt-8"}`}
      >
        <div className="flex flex-col items-center">
          <CapsuleVisual
            mood={previewMood}
            weather={liveWeather}
            size={compact ? 88 : 112}
          />
          <p className="mt-2 text-xs text-slate-400">
            {liveWeather
              ? "오늘 날씨로 담기는 캡슐 모양"
              : "날씨를 불러오면 캡슐 모양이 보여요"}
          </p>
        </div>
        <label className="flex flex-col gap-2 text-sm text-slate-600">
          받는 사람
          <input
            type="text"
            value={recipient}
            onChange={(event) => setRecipient(event.target.value)}
            required
            disabled={submitting}
            placeholder="미래의 나, 친구, 가족..."
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-800 outline-none focus:border-slate-400 disabled:bg-slate-50"
          />
        </label>

        <label className="flex flex-col gap-2 text-sm text-slate-600">
          편지
          <textarea
            value={letter}
            onChange={(event) => setLetter(event.target.value)}
            required
            rows={compact ? 4 : 6}
            disabled={submitting}
            placeholder="지금 이 순간의 마음을 남겨보세요"
            className="resize-y rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-800 outline-none focus:border-slate-400 disabled:bg-slate-50"
          />
        </label>

        <label className="flex flex-col gap-2 text-sm text-slate-600">
          열람일
          <input
            type="datetime-local"
            value={openAt}
            onChange={(event) => setOpenAt(event.target.value)}
            required
            disabled={submitting}
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-800 outline-none focus:border-slate-400 disabled:bg-slate-50"
          />
        </label>

        <label className="flex flex-col gap-2 text-sm text-slate-600">
          사진
          <input
            type="file"
            accept="image/*"
            multiple
            disabled={submitting}
            onChange={(event) => {
              const next = event.target.files
                ? Array.from(event.target.files)
                : [];
              setFiles(next);
            }}
            className="text-sm text-slate-500 file:mr-3 file:rounded-full file:border-0 file:bg-slate-800 file:px-4 file:py-2 file:text-sm file:font-medium file:text-white"
          />
        </label>

        {previews.length > 0 ? (
          <div className="flex flex-wrap gap-3">
            {previews.map((src, index) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={`${src}-${index}`}
                src={src}
                alt=""
                className="h-24 w-24 rounded-2xl object-cover"
              />
            ))}
          </div>
        ) : null}

        <button
          type="submit"
          disabled={submitting}
          className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-slate-800 px-6 py-3.5 text-sm font-medium text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              묻는중...
            </>
          ) : (
            "캡슐묻기"
          )}
        </button>

        {compact && !user ? (
          <p className="text-center text-xs text-slate-400">
            적어보는 건 로그인 없이 가능해요. 묻을 때 구글 로그인이 나와요.
          </p>
        ) : null}

        {submitting && progress ? (
          <p className="text-center text-sm text-slate-500">{progress}</p>
        ) : null}
      </form>

      <GoogleSignInModal
        open={loginOpen}
        onClose={() => {
          submitAfterLogin.current = false;
          setLoginOpen(false);
        }}
        onSignedIn={handleSignedIn}
      />
    </div>
  );
}
