import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/site";

export const metadata: Metadata = createPageMetadata({
  title: "캡슐",
  description: "묻어 둔 타임캡슐을 열람일에 맞춰 열어보는 페이지입니다.",
  path: "/capsule",
  index: false,
});

export default function CapsuleLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
