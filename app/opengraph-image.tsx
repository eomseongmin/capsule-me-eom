import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { SITE_NAME, SITE_TAGLINE } from "@/lib/site";

export const alt = `${SITE_NAME} — ${SITE_TAGLINE}`;
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

const pretendard = await readFile(
  join(process.cwd(), "assets/fonts/Pretendard-SemiBold.woff"),
);

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          background: "linear-gradient(180deg, #7dd3fc 0%, #e0f2fe 46%, #f8fafc 100%)",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 72,
            left: 96,
            width: 180,
            height: 180,
            borderRadius: 999,
            background: "rgba(255,255,255,0.45)",
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: 48,
            right: 140,
            width: 120,
            height: 120,
            borderRadius: 999,
            background: "rgba(255,255,255,0.35)",
            display: "flex",
          }}
        />
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 18,
            marginBottom: 36,
          }}
        >
          <div
            style={{
              width: 54,
              height: 54,
              borderRadius: 999,
              background: "#fde68a",
              display: "flex",
            }}
          />
          <div
            style={{
              width: 54,
              height: 54,
              borderRadius: 999,
              background: "#e2e8f0",
              display: "flex",
            }}
          />
          <div
            style={{
              width: 54,
              height: 54,
              borderRadius: 999,
              background: "#93c5fd",
              display: "flex",
            }}
          />
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 96,
            fontWeight: 600,
            color: "#1e293b",
            letterSpacing: "-0.04em",
            fontFamily: "Pretendard",
          }}
        >
          {SITE_NAME}
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 24,
            fontSize: 36,
            color: "#64748b",
            fontFamily: "Pretendard",
          }}
        >
          {SITE_TAGLINE}
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        {
          name: "Pretendard",
          data: pretendard,
          style: "normal",
          weight: 600,
        },
      ],
    },
  );
}
