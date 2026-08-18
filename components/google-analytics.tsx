"use client";

import { usePathname, useSearchParams } from "next/navigation";
import Script from "next/script";
import { Suspense, useEffect } from "react";
import {
  GA_MEASUREMENT_ID,
  isGaMeasurementId,
  trackPageView,
} from "@/lib/analytics";

function GaPageViews() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    const query = searchParams.toString();
    const path = query ? `${pathname}?${query}` : pathname;
    let cancelled = false;
    let attempts = 0;

    const send = () => {
      if (cancelled) return;

      if (typeof window.gtag === "function") {
        trackPageView(path);
        return;
      }

      attempts += 1;
      if (attempts < 40) {
        window.setTimeout(send, 50);
      }
    };

    send();

    return () => {
      cancelled = true;
    };
  }, [pathname, searchParams]);

  return null;
}

export function GoogleAnalytics() {
  if (!isGaMeasurementId(GA_MEASUREMENT_ID)) {
    return null;
  }

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
        strategy="afterInteractive"
      />
      <Script id="ga4-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${GA_MEASUREMENT_ID}', { send_page_view: false });
        `}
      </Script>
      <Suspense fallback={null}>
        <GaPageViews />
      </Suspense>
    </>
  );
}
