import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/site";

export const metadata: Metadata = createPageMetadata({
  title: "캡슐 묻기",
  description:
    "사진과 편지를 타임캡슐에 묻고 열람일을 정하세요. 그날의 날씨와 하늘이 함께 담겨요.",
  path: "/new",
});

export default function NewCapsuleLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
