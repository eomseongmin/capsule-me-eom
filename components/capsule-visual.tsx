"use client";

import { useId } from "react";
import type { CapsuleMood, CapsuleShape } from "@/lib/capsule-mood";
import { skyKindFromWeather, type CapsuleWeather } from "@/lib/kma";

type CapsuleVisualProps = {
  mood: CapsuleMood;
  weather?: CapsuleWeather | null;
  size?: number;
  tilt?: number;
  glow?: boolean;
  className?: string;
};

function SunBody({ fill, accent }: { fill: string; accent: string }) {
  const rays = Array.from({ length: 8 }, (_, i) => i);

  return (
    <g>
      {rays.map((i) => {
        const angle = (i / 8) * Math.PI * 2 - Math.PI / 2;
        return (
          <line
            key={i}
            x1={50 + Math.cos(angle) * 28}
            y1={50 + Math.sin(angle) * 28}
            x2={50 + Math.cos(angle) * 46}
            y2={50 + Math.sin(angle) * 46}
            stroke={accent}
            strokeWidth="5"
            strokeLinecap="round"
          />
        );
      })}
      <circle cx="50" cy="50" r="24" fill={fill} />
      <rect x="44" y="8" width="12" height="10" rx="3" fill="#f5e6c8" />
      <circle cx="42" cy="42" r="8" fill="white" opacity="0.45" />
    </g>
  );
}

function CloudBody({ fill, accent, secondary }: { fill: string; accent: string; secondary: string }) {
  return (
    <g>
      <ellipse cx="36" cy="56" rx="18" ry="16" fill={fill} />
      <ellipse cx="52" cy="46" rx="22" ry="20" fill={fill} />
      <ellipse cx="70" cy="58" rx="16" ry="14" fill={fill} />
      <ellipse cx="52" cy="64" rx="28" ry="14" fill={secondary} />
      <rect x="46" y="18" width="10" height="16" rx="4" fill={accent} />
      <rect x="44" y="12" width="14" height="8" rx="3" fill="#f5e6c8" />
    </g>
  );
}

function RainBody({ fill, accent }: { fill: string; accent: string }) {
  return (
    <g>
      <path
        d="M50 14 C22 42 18 68 50 90 C82 68 78 42 50 14 Z"
        fill={fill}
        stroke={accent}
        strokeWidth="2.5"
      />
      <rect x="45" y="6" width="10" height="10" rx="3" fill="#f5e6c8" />
      <ellipse cx="40" cy="48" rx="6" ry="12" fill="white" opacity="0.28" />
    </g>
  );
}

function SnowBody({ fill, accent }: { fill: string; accent: string }) {
  return (
    <g>
      <polygon
        points="50,10 80,28 80,64 50,90 20,64 20,28"
        fill={fill}
        stroke={accent}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <g stroke="white" strokeWidth="2.4" strokeLinecap="round" opacity="0.9">
        <line x1="50" y1="26" x2="50" y2="74" />
        <line x1="30" y1="50" x2="70" y2="50" />
        <line x1="34" y1="34" x2="66" y2="66" />
        <line x1="66" y1="34" x2="34" y2="66" />
      </g>
      <circle cx="50" cy="50" r="5" fill="white" opacity="0.85" />
    </g>
  );
}

function WindBody({ fill, accent }: { fill: string; accent: string }) {
  return (
    <g>
      <ellipse cx="52" cy="52" rx="40" ry="20" fill={fill} />
      <rect x="8" y="44" width="12" height="16" rx="6" fill="#f5e6c8" />
      <path
        d="M22 40 C40 24 68 28 86 42"
        fill="none"
        stroke={accent}
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        d="M24 62 C48 74 72 64 86 54"
        fill="none"
        stroke="white"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.75"
      />
    </g>
  );
}

function StormBody({ fill, accent }: { fill: string; accent: string }) {
  return (
    <g>
      <path
        d="M58 8 L28 50 H48 L34 92 L78 40 H56 Z"
        fill={fill}
        stroke={accent}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M54 18 L38 46 H52 L42 78"
        fill="none"
        stroke="white"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.7"
      />
    </g>
  );
}

function MistBody({ fill, accent, secondary }: { fill: string; accent: string; secondary: string }) {
  return (
    <g>
      <rect x="32" y="10" width="36" height="36" rx="18" fill={accent} />
      <rect x="32" y="38" width="36" height="52" rx="18" fill={fill} />
      <rect x="29" y="42" width="42" height="10" rx="4" fill={secondary} />
      <rect x="44" y="4" width="12" height="10" rx="3" fill="#f5e6c8" />
      <ellipse cx="42" cy="58" rx="6" ry="16" fill="white" opacity="0.32" />
    </g>
  );
}

function ShapeBody({
  shape,
  fill,
  accent,
  secondary,
}: {
  shape: CapsuleShape;
  fill: string;
  accent: string;
  secondary: string;
}) {
  switch (shape) {
    case "sun":
      return <SunBody fill={fill} accent={accent} />;
    case "cloud":
      return <CloudBody fill={fill} accent={accent} secondary={secondary} />;
    case "rain":
      return <RainBody fill={fill} accent={accent} />;
    case "snow":
      return <SnowBody fill={fill} accent={accent} />;
    case "wind":
      return <WindBody fill={fill} accent={accent} />;
    case "storm":
      return <StormBody fill={fill} accent={accent} />;
    default:
      return <MistBody fill={fill} accent={accent} secondary={secondary} />;
  }
}

export function CapsuleVisual({
  mood,
  weather,
  size = 96,
  tilt = 0,
  glow = false,
  className = "",
}: CapsuleVisualProps) {
  const reactId = useId().replace(/:/g, "");
  const gradientId = `capsule-fill-${reactId}`;
  const sky = skyKindFromWeather(weather);

  return (
    <div
      className={`relative ${className}`}
      style={{
        width: size,
        height: size,
        transform: `rotate(${tilt}deg)`,
        filter: glow ? `drop-shadow(0 0 16px ${mood.accent})` : undefined,
      }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={mood.primary} />
            <stop offset="100%" stopColor={mood.secondary} />
          </linearGradient>
        </defs>
        <ShapeBody
          shape={mood.shape}
          fill={`url(#${gradientId})`}
          accent={mood.accent}
          secondary={mood.secondary}
        />
      </svg>
      {(sky === "rain" || sky === "storm") && (
        <>
          <span className="rain-drop absolute left-[32%] top-[8%] h-3 w-px bg-white/80" />
          <span className="rain-drop absolute left-[58%] top-[16%] h-4 w-px bg-white/70" />
        </>
      )}
    </div>
  );
}
