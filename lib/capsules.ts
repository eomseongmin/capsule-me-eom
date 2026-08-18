import type { Timestamp } from "firebase/firestore";
import type { CapsuleWeather } from "@/lib/kma";
import type { CapsuleMood } from "@/lib/capsule-mood";

export type { CapsuleWeather };

export type Capsule = {
  id: string;
  uid: string;
  recipient: string;
  letter: string;
  openAt: Date;
  photoUrls: string[];
  photoPaths: string[];
  photoCount: number;
  createdAt: Date | null;
  weather: CapsuleWeather | null;
  mood: CapsuleMood | null;
};

export function toDate(value: Timestamp | Date | string | null | undefined) {
  if (!value) return null;
  if (value instanceof Date) return value;
  if (typeof value === "string") {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  }
  if (typeof value.toDate === "function") {
    return value.toDate();
  }
  return null;
}

export function formatCapsuleDate(value: Date | null, fallback = "-") {
  if (!value) return fallback;

  return value.toLocaleString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function isCapsuleOpen(openAt: Date, now = new Date()) {
  return openAt.getTime() <= now.getTime();
}

export function remainingLabel(openAt: Date, now = new Date()) {
  const diff = openAt.getTime() - now.getTime();

  if (diff <= 0) return "지금 열 수 있어요";

  const minutes = Math.ceil(diff / (1000 * 60));
  if (minutes < 60) return `${minutes}분 남음`;

  const hours = Math.ceil(minutes / 60);
  if (hours < 24) return `${hours}시간 남음`;

  const days = Math.ceil(hours / 24);
  return `${days}일 남음`;
}

export function ddayLift(openAt: Date, now = new Date()) {
  const days = (openAt.getTime() - now.getTime()) / 86_400_000;
  if (days <= 0) return 1;
  return 1 / (1 + days / 18);
}

export function hashString(input: string) {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function countdownParts(openAt: Date, now = new Date()) {
  const diff = Math.max(0, openAt.getTime() - now.getTime());
  const totalSeconds = Math.floor(diff / 1000);

  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

export function buriedProgress(
  createdAt: Date | null,
  openAt: Date,
  now = new Date(),
) {
  if (!createdAt) return 0;

  const total = openAt.getTime() - createdAt.getTime();
  if (total <= 0) return 1;

  const elapsed = now.getTime() - createdAt.getTime();
  return Math.min(1, Math.max(0, elapsed / total));
}
