"use client";

import { CapsuleVisual } from "@/components/capsule-visual";
import { SAMPLE_CAPSULE_MOODS } from "@/lib/capsule-mood";
import type { CapsuleWeather } from "@/lib/kma";

const PLACEMENTS = [
  { left: "6%", top: "16%", size: 78, tilt: -14, delay: "0s" },
  { left: "78%", top: "12%", size: 92, tilt: 10, delay: "-1.4s" },
  { left: "4%", top: "58%", size: 70, tilt: 8, delay: "-2.2s" },
  { left: "82%", top: "52%", size: 84, tilt: -8, delay: "-0.6s" },
  { left: "12%", top: "82%", size: 64, tilt: 12, delay: "-3s" },
  { left: "70%", top: "78%", size: 72, tilt: -16, delay: "-1.8s" },
  { left: "46%", top: "8%", size: 56, tilt: 6, delay: "-2.6s" },
];

export function SkyCapsuleDecor({
  weather,
}: {
  weather?: CapsuleWeather | null;
}) {
  return (
    <div
      className="pointer-events-none absolute inset-0 z-[1] overflow-hidden"
      aria-hidden="true"
    >
      {SAMPLE_CAPSULE_MOODS.map((mood, index) => {
        const place = PLACEMENTS[index];
        if (!place) return null;

        return (
          <div
            key={mood.shape}
            className="capsule-float absolute opacity-90"
            style={{
              left: place.left,
              top: place.top,
              animationDelay: place.delay,
              animationDuration: `${5 + (index % 3)}s`,
            }}
          >
            <CapsuleVisual
              mood={mood}
              weather={weather}
              size={place.size}
              tilt={place.tilt}
            />
          </div>
        );
      })}
    </div>
  );
}
