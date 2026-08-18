export const CAPSULE_SHAPES = [
  "sun",
  "cloud",
  "rain",
  "snow",
  "wind",
  "mist",
  "storm",
] as const;

export type CapsuleShape = (typeof CAPSULE_SHAPES)[number];

export type CapsuleMood = {
  phrase: string;
  keywords: string[];
  shape: CapsuleShape;
  primary: string;
  secondary: string;
  accent: string;
  mood: string;
};

const SHAPE_SET = new Set<string>(CAPSULE_SHAPES);

function hexOr(value: unknown, fallback: string) {
  if (typeof value !== "string") return fallback;
  return /^#([0-9a-fA-F]{6})$/.test(value) ? value : fallback;
}

export function isCapsuleShape(value: string): value is CapsuleShape {
  return SHAPE_SET.has(value);
}

export function parseCapsuleMood(value: unknown): CapsuleMood | null {
  if (!value || typeof value !== "object") return null;

  const data = value as Record<string, unknown>;
  const phrase = String(data.phrase ?? "").trim();
  const shape = String(data.shape ?? "");
  const keywords = Array.isArray(data.keywords)
    ? data.keywords.map(String).map((item) => item.trim()).filter(Boolean).slice(0, 5)
    : [];

  if (!phrase || !isCapsuleShape(shape)) return null;

  return {
    phrase,
    keywords,
    shape,
    primary: hexOr(data.primary, "#7dd3fc"),
    secondary: hexOr(data.secondary, "#fecdd3"),
    accent: hexOr(data.accent, "#fef3c7"),
    mood: String(data.mood ?? "").trim() || "그날의 공기",
  };
}

export function fallbackMoodFromWeather(condition?: string | null): CapsuleMood {
  const text = condition ?? "";

  if (text.includes("눈")) {
    return {
      phrase: "하얀 하루를 함께 묻어 두었어요",
      keywords: ["눈", "고요"],
      shape: "snow",
      primary: "#e0f2fe",
      secondary: "#f8fafc",
      accent: "#bae6fd",
      mood: "차갑고 맑은",
    };
  }

  if (text.includes("뇌우") || text.includes("폭풍") || text.includes("번개")) {
    return {
      phrase: "거친 하루의 빛을 캡슐에 남겼어요",
      keywords: ["번개", "하늘"],
      shape: "storm",
      primary: "#818cf8",
      secondary: "#1e1b4b",
      accent: "#fde68a",
      mood: "강렬한",
    };
  }

  if (text.includes("비") || text.includes("빗")) {
    return {
      phrase: "비 내리는 마음을 캡슐에 담았어요",
      keywords: ["비", "생각"],
      shape: "rain",
      primary: "#38bdf8",
      secondary: "#1e3a5f",
      accent: "#7dd3fc",
      mood: "촉촉한",
    };
  }

  if (text.includes("흐림") || text.includes("구름")) {
    return {
      phrase: "구름 낀 하루의 공기를 남겨 두었어요",
      keywords: ["구름", "하루"],
      shape: "cloud",
      primary: "#94a3b8",
      secondary: "#e2e8f0",
      accent: "#cbd5e1",
      mood: "부드러운",
    };
  }

  if (text.includes("맑")) {
    return {
      phrase: "햇살 좋은 날을 오래 간직해요",
      keywords: ["햇살", "오늘"],
      shape: "sun",
      primary: "#fbbf24",
      secondary: "#fb7185",
      accent: "#fde68a",
      mood: "따뜻하고 밝은",
    };
  }

  if (text.includes("바람") || text.includes("강풍")) {
    return {
      phrase: "스쳐 간 바람을 함께 담아 두었어요",
      keywords: ["바람", "오늘"],
      shape: "wind",
      primary: "#67e8f9",
      secondary: "#a5b4fc",
      accent: "#e0f2fe",
      mood: "가벼운",
    };
  }

  return {
    phrase: "오늘의 공기를 함께 묻어 두었어요",
    keywords: ["오늘", "기억"],
    shape: "mist",
    primary: "#7dd3fc",
    secondary: "#fda4af",
    accent: "#fde68a",
    mood: "잔잔한",
  };
}

const SAMPLE_BY_SHAPE: Record<CapsuleShape, CapsuleMood> = {
  sun: {
    phrase: "햇살 좋은 날을 오래 간직해요",
    keywords: ["햇살"],
    shape: "sun",
    primary: "#fbbf24",
    secondary: "#fb7185",
    accent: "#fde68a",
    mood: "따뜻하고 밝은",
  },
  cloud: {
    phrase: "구름 낀 하루의 공기를 남겨 두었어요",
    keywords: ["구름"],
    shape: "cloud",
    primary: "#94a3b8",
    secondary: "#e2e8f0",
    accent: "#cbd5e1",
    mood: "부드러운",
  },
  rain: {
    phrase: "비 내리는 마음을 캡슐에 담았어요",
    keywords: ["비"],
    shape: "rain",
    primary: "#38bdf8",
    secondary: "#1e3a5f",
    accent: "#7dd3fc",
    mood: "촉촉한",
  },
  snow: {
    phrase: "하얀 하루를 함께 묻어 두었어요",
    keywords: ["눈"],
    shape: "snow",
    primary: "#e0f2fe",
    secondary: "#f8fafc",
    accent: "#bae6fd",
    mood: "차갑고 맑은",
  },
  wind: {
    phrase: "스쳐 간 바람을 함께 담아 두었어요",
    keywords: ["바람"],
    shape: "wind",
    primary: "#67e8f9",
    secondary: "#a5b4fc",
    accent: "#e0f2fe",
    mood: "가벼운",
  },
  storm: {
    phrase: "거친 하루의 빛을 캡슐에 남겼어요",
    keywords: ["번개"],
    shape: "storm",
    primary: "#818cf8",
    secondary: "#1e1b4b",
    accent: "#fde68a",
    mood: "강렬한",
  },
  mist: {
    phrase: "오늘의 공기를 함께 묻어 두었어요",
    keywords: ["안개"],
    shape: "mist",
    primary: "#7dd3fc",
    secondary: "#fda4af",
    accent: "#fde68a",
    mood: "잔잔한",
  },
};

export function sampleMoodForShape(shape: CapsuleShape): CapsuleMood {
  return SAMPLE_BY_SHAPE[shape];
}

export const SAMPLE_CAPSULE_MOODS: CapsuleMood[] = CAPSULE_SHAPES.map(
  (shape) => SAMPLE_BY_SHAPE[shape],
);
