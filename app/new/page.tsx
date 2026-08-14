"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { addDoc, collection, serverTimestamp, Timestamp } from "firebase/firestore";
import { useAuth } from "@/lib/auth-context";
import { db } from "@/lib/firebase";
import { getSupabase } from "@/lib/supabase";

type Result = {
  id: string;
  recipient: string;
  openAt: string;
  photoUrls: string[];
};

function fileExtension(file: File) {
  const name = file.name;
  const dot = name.lastIndexOf(".");
  if (dot === -1) return "bin";
  return name.slice(dot + 1).toLowerCase() || "bin";
}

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

export default function NewCapsulePage() {
  const { user } = useAuth();
  const [recipient, setRecipient] = useState("");
  const [letter, setLetter] = useState("");
  const [openAt, setOpenAt] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [progress, setProgress] = useState("");
  const [result, setResult] = useState<Result | null>(null);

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
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!user) {
      alert("로그인 먼저!");
      return;
    }

    setSubmitting(true);
    setProgress(
      files.length > 0 ? `사진 올리는 중 (0/${files.length})` : "캡슐 묻는 중",
    );

    try {
      const supabase = getSupabase();
      const timestamp = Date.now();
      const photoPaths: string[] = [];
      const photoUrls: string[] = [];

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const path = `${user.uid}/${timestamp}-${i}.${fileExtension(file)}`;

        const { error } = await supabase.storage
          .from("capsules")
          .upload(path, file, {
            cacheControl: "3600",
            upsert: false,
            contentType: file.type || "application/octet-stream",
          });

        if (error) {
          throw error;
        }

        const { data } = supabase.storage.from("capsules").getPublicUrl(path);
        photoPaths.push(path);
        photoUrls.push(data.publicUrl);
        setProgress(`사진 올리는 중 (${i + 1}/${files.length})`);
      }

      setProgress("캡슐 저장하는 중");

      const docRef = await addDoc(collection(db, "capsules"), {
        uid: user.uid,
        recipient,
        letter,
        openAt: Timestamp.fromDate(new Date(openAt)),
        photoUrls,
        photoPaths,
        photoCount: photoUrls.length,
        createdAt: serverTimestamp(),
      });

      setResult({ id: docRef.id, recipient, openAt, photoUrls });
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

  if (result) {
    return (
      <main className="mx-auto flex w-full max-w-lg flex-1 flex-col px-6 py-12">
        <div className="rounded-3xl border border-emerald-100 bg-emerald-50/70 px-8 py-10 text-center">
          <p className="text-sm font-medium text-emerald-600">캡슐을 묻었어요</p>
          <h1 className="mt-3 text-2xl font-semibold text-slate-800">
            {result.recipient}님에게
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            {formatOpenAt(result.openAt)}에 열 수 있어요
          </p>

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
      </main>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-lg flex-1 flex-col px-6 py-12">
      <h1 className="text-3xl font-semibold tracking-tight text-slate-800">
        캡슐 묻기
      </h1>

      <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-5">
        <label className="flex flex-col gap-2 text-sm text-slate-600">
          받는 사람
          <input
            type="text"
            value={recipient}
            onChange={(event) => setRecipient(event.target.value)}
            required
            disabled={submitting}
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-800 outline-none focus:border-slate-400 disabled:bg-slate-50"
          />
        </label>

        <label className="flex flex-col gap-2 text-sm text-slate-600">
          편지
          <textarea
            value={letter}
            onChange={(event) => setLetter(event.target.value)}
            required
            rows={6}
            disabled={submitting}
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

        {submitting && progress ? (
          <p className="text-center text-sm text-slate-500">{progress}</p>
        ) : null}
      </form>
    </main>
  );
}
