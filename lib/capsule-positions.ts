const STORAGE_KEY = "capsule-me:positions:v1";

export type CapsulePosition = {
  left: number;
  top: number;
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function clampCapsulePosition(left: number, top: number): CapsulePosition {
  return {
    left: clamp(left, 6, 94),
    top: clamp(top, 4, 82),
  };
}

export function loadCapsulePositions(): Record<string, CapsulePosition> {
  if (typeof window === "undefined") return {};

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};

    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const next: Record<string, CapsulePosition> = {};

    for (const [id, value] of Object.entries(parsed)) {
      if (!value || typeof value !== "object") continue;
      const data = value as Record<string, unknown>;
      if (typeof data.left !== "number" || typeof data.top !== "number") continue;
      next[id] = clampCapsulePosition(data.left, data.top);
    }

    return next;
  } catch {
    return {};
  }
}

export function saveCapsulePosition(id: string, left: number, top: number) {
  if (typeof window === "undefined") return;

  const next = loadCapsulePositions();
  next[id] = clampCapsulePosition(left, top);
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
}
