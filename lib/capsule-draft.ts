const DRAFT_KEY = "capsule-me-eom:draft";

export type CapsuleDraft = {
  recipient: string;
  letter: string;
  openAt: string;
};

export function saveCapsuleDraft(draft: CapsuleDraft) {
  if (typeof window === "undefined") return;

  sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
}

export function loadCapsuleDraft(): CapsuleDraft | null {
  if (typeof window === "undefined") return null;

  const raw = sessionStorage.getItem(DRAFT_KEY);
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as Partial<CapsuleDraft>;
    return {
      recipient: String(parsed.recipient ?? ""),
      letter: String(parsed.letter ?? ""),
      openAt: String(parsed.openAt ?? ""),
    };
  } catch {
    return null;
  }
}

export function clearCapsuleDraft() {
  if (typeof window === "undefined") return;

  sessionStorage.removeItem(DRAFT_KEY);
}
