"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import Script from "next/script";
import { GA_MEASUREMENT_ID, isAnalyticsEnabled, pageFields, trackPageView } from "@/lib/analytics";

/**
 * GoogleAnalytics — loads the gtag.js script and tracks page views
 * on every Next.js client-side route change.
 *
 * Drop this once in RootLayout. It is a no-op when
 * NEXT_PUBLIC_GA_MEASUREMENT_ID is missing or empty.
 */
export function GoogleAnalytics() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const reported = useRef<string | null>(null);

  useEffect(() => {
    if (!isAnalyticsEnabled() || pathname === "/preview") return;
    const query = searchParams?.toString();
    const url = query ? `${pathname}?${query}` : pathname;
    if (reported.current === url) return;
    const first = reported.current === null;
    reported.current = url;
    // The init script below reports the first page. Only remember here whether it was a wish.
    if (first) pageFields(pathname, "", window.location.origin, "");
    else trackPageView(pathname, query ? `?${query}` : "");
  }, [pathname, searchParams]);

  // Previews carry the unsent wish in their URL, so nothing loads there at all.
  if (!isAnalyticsEnabled() || pathname === "/preview") return null;

  return (
    <>
      <Script
        strategy="afterInteractive"
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
      />
      <Script
        id="ga4-init"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            var wishUrl = window.location.origin + '/w/';
            var onWish = window.location.pathname.indexOf('/w/') === 0;
            gtag('config', '${GA_MEASUREMENT_ID}', {
              page_path: onWish ? '/w/[wish]' : window.location.pathname,
              ...(onWish ? { page_location: window.location.origin + '/w/[wish]', page_title: 'Wish' } : {}),
              ...(document.referrer.indexOf(wishUrl) === 0 ? { page_referrer: wishUrl + '[wish]' } : {}),
              debug_mode: ${process.env.NODE_ENV === "development"}
            });
          `,
        }}
      />
    </>
  );
}
