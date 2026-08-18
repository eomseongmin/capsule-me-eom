import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/site";

export const metadata: Metadata = createPageMetadata({
  title: "캡슐 보관함",
  description: "묻어 둔 타임캡슐을 모아 보고, 열람일이 된 캡슐을 열어보세요.",
  path: "/dashboard",
  index: false,
});

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
