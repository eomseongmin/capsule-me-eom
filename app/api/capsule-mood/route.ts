import { NextRequest } from "next/server";
import { createCapsuleMood } from "@/lib/gemini";
import type { CapsuleWeather } from "@/lib/kma";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      weather?: CapsuleWeather | null;
      recipient?: string;
      letter?: string;
    };

    const mood = await createCapsuleMood({
      weather: body.weather,
      recipient: body.recipient,
      letter: body.letter,
    });

    return Response.json(mood);
  } catch (error) {
    console.error(error);
    return Response.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "캡슐 분위기를 만들지 못했습니다.",
      },
      { status: 500 },
    );
  }
}
