"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { GoogleSignInModal } from "@/components/google-sign-in-modal";
import { useAuth } from "@/lib/auth-context";

const links = [
  { href: "/", label: "홈" },
  { href: "/dashboard", label: "캡슐 보관함" },
  { href: "/new", label: "캡슐 묻기" },
];

export function SiteNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [loginOpen, setLoginOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-white/30 bg-white/35 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-6 py-4">
        <Link href="/" className="text-lg font-semibold tracking-tight text-slate-800">
          캡슐 미
        </Link>

        <nav className="flex items-center gap-1 text-sm">
          {links.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-full px-3 py-1.5 transition ${
                  active
                    ? "bg-slate-800 text-white"
                    : "text-slate-500 hover:bg-slate-100 hover:text-slate-700"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden min-w-24 justify-end text-right text-xs text-slate-400 sm:flex">
          {user ? (
            <button
              type="button"
              onClick={() => logout()}
              className="underline-offset-2 hover:text-slate-600 hover:underline"
            >
              로그아웃
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setLoginOpen(true)}
              className="hover:text-slate-600"
            >
              로그인
            </button>
          )}
        </div>
      </div>

      <GoogleSignInModal
        open={loginOpen}
        title="다시 오신 것을 환영해요"
        description="로그인하면 내가 묻은 캡슐을 보관함에서 볼 수 있어요."
        onClose={() => setLoginOpen(false)}
        closeLabel="닫기"
        onSignedIn={() => {
          setLoginOpen(false);
          router.push("/dashboard");
        }}
      />
    </header>
  );
}
