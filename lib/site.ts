import type { Metadata } from "next";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://capsule-me-eom-psi.vercel.app";

export const SITE_NAME = "캡슐 미";
export const SITE_TAGLINE = "사진과 편지를 묻고, 열람일에 함께 열어요";
export const SITE_DESCRIPTION =
  "날씨 속에 사진과 편지를 타임캡슐로 묻고, 약속한 열람일에 함께 여는 서비스입니다. 햇살, 구름, 빗방울, 눈꽃처럼 그날의 하늘이 캡슐 모양에 담겨요.";

export function isProductionIndexable() {
  if (process.env.VERCEL_ENV) {
    return process.env.VERCEL_ENV === "production";
  }

  return process.env.NODE_ENV === "production";
}

export function absoluteUrl(path = "/") {
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }

  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${normalized === "/" ? "" : normalized}` || SITE_URL;
}

export function createPageMetadata({
  title,
  description,
  path,
  index = true,
}: {
  title: string;
  description: string;
  path: string;
  index?: boolean;
}): Metadata {
  const url = absoluteUrl(path);
  const isHome = path === "/";
  const brandedTitle = isHome
    ? `${SITE_NAME} — ${SITE_TAGLINE}`
    : `${title} | ${SITE_NAME}`;
  const canIndex = index && isProductionIndexable();

  return {
    title: isHome ? { absolute: brandedTitle } : title,
    description,
    alternates: {
      canonical: url,
    },
    robots: canIndex
      ? { index: true, follow: true }
      : { index: false, follow: false },
    openGraph: {
      title: brandedTitle,
      description,
      url,
      locale: "ko_KR",
      type: "website",
      siteName: SITE_NAME,
    },
    twitter: {
      card: "summary_large_image",
      title: brandedTitle,
      description,
    },
  };
}

export function getJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: SITE_NAME,
        url: SITE_URL,
        description: SITE_DESCRIPTION,
        inLanguage: "ko-KR",
      },
      {
        "@type": "WebApplication",
        name: SITE_NAME,
        url: SITE_URL,
        description: SITE_DESCRIPTION,
        applicationCategory: "LifestyleApplication",
        operatingSystem: "Web",
        inLanguage: "ko-KR",
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "KRW",
        },
      },
    ],
  };
}
