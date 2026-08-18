export const GA_MEASUREMENT_ID =
  process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ??
  process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID ??
  "";

export function isGaMeasurementId(value: string) {
  return /^G-[A-Z0-9]+$/i.test(value);
}

type GtagParams = Record<string, string | number | boolean | undefined>;

export function trackEvent(name: string, params?: GtagParams) {
  if (typeof window === "undefined" || typeof window.gtag !== "function") {
    return;
  }

  window.gtag("event", name, params);
}

export function trackPageView(path: string) {
  if (
    typeof window === "undefined" ||
    typeof window.gtag !== "function" ||
    !isGaMeasurementId(GA_MEASUREMENT_ID)
  ) {
    return;
  }

  window.gtag("event", "page_view", {
    page_path: path,
    page_location: window.location.href,
    page_title: document.title,
  });
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (
      command: "js" | "config" | "event" | "set",
      ...args: unknown[]
    ) => void;
  }
}
