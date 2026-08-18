"use client";

import { CapsuleVisual } from "@/components/capsule-visual";
import { SAMPLE_CAPSULE_MOODS } from "@/lib/capsule-mood";

export function CapsuleShapeRow({
  size = 36,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  return (
    <div className={`flex items-end justify-center gap-1 ${className}`}>
      {SAMPLE_CAPSULE_MOODS.map((mood, index) => (
        <CapsuleVisual
          key={mood.shape}
          mood={mood}
          size={size + (index % 3) * 4}
          tilt={(index - 3) * 4}
        />
      ))}
    </div>
  );
}
