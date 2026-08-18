import { GoogleGenAI, Type } from "@google/genai";
import {
  CAPSULE_SHAPES,
  fallbackMoodFromWeather,
  parseCapsuleMood,
  type CapsuleMood,
} from "@/lib/capsule-mood";
import type { CapsuleWeather } from "@/lib/kma";

type MoodRequest = {
  weather?: CapsuleWeather | null;
  recipient?: string;
  letter?: string;
};

function weatherLines(weather?: CapsuleWeather | null) {
  if (!weather) return "날씨 정보 없음";

  return [
    `날씨: ${weather.condition}`,
    weather.temperature != null ? `기온: ${weather.temperature}°C` : null,
    weather.humidity != null ? `습도: ${weather.humidity}%` : null,
    weather.windSpeed != null ? `풍속: ${weather.windSpeed}m/s` : null,
  ]
    .filter(Boolean)
    .join("\n");
}

export async function createCapsuleMood({
  weather,
  recipient,
  letter,
}: MoodRequest): Promise<CapsuleMood> {
  const fallback = fallbackMoodFromWeather(weather?.condition);
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) return fallback;

  try {
    const ai = new GoogleGenAI({ apiKey });
  const prompt = `너는 타임캡슐 디자이너이자 카피라이터야.
아래 날씨와 편지를 보고 JSON만 답해.

날씨:
${weatherLines(weather)}

받는 사람: ${recipient || "친구"}
편지:
${letter || "(내용 없음)"}

규칙:
- phrase: 그날의 날씨 분위기를 담은 한국어 한 문장. 편지 내용을 직접 인용하지 마.
- keywords: 편지를 직접 인용하지 않는 힌트 단어 3~5개. 열어보기 전에 '아하' 하게. 문장 금지, 단어만.
- shape: 캡슐 실루엣. 날씨에 맞게 고르고, 매번 같은 값만 쓰지 마.
  sun=둥근 햇살, cloud=구름, rain=물방울, snow=육각 결정, wind=가로로 긴 바람, mist=알약형 병, storm=번개
  맑음→sun, 구름/흐림→cloud, 비→rain, 눈→snow, 강풍→wind, 안개→mist, 뇌우/폭풍→storm
- primary, secondary, accent: 날씨 분위기의 hex 색상 (#RRGGBB)
- mood: 두세 단어의 분위기 표현`;

  const response = await ai.models.generateContent({
    model: "gemini-3.6-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          phrase: { type: Type.STRING },
          keywords: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          shape: { type: Type.STRING, enum: [...CAPSULE_SHAPES] },
          primary: { type: Type.STRING },
          secondary: { type: Type.STRING },
          accent: { type: Type.STRING },
          mood: { type: Type.STRING },
        },
        required: [
          "phrase",
          "keywords",
          "shape",
          "primary",
          "secondary",
          "accent",
          "mood",
        ],
      },
    },
  });

    return parseCapsuleMood(JSON.parse(response.text ?? "{}")) ?? fallback;
  } catch (error) {
    console.error(error);
    return fallback;
  }
}
