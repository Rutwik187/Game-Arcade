import * as React from "react";
import { CouponsSection } from "@/components/sections/coupons-section";
import { HomePageClient } from "./home-page-client";

/**
 * Server component shell — fetches Sanity data (CouponsSection is async/server),
 * and passes the rest to a client component for animations.
 */
export default function HomePage() {
  return (
    <HomePageClient>
      {/* Coupon banners — server rendered, conditionally shown based on Sanity settings */}
      <React.Suspense fallback={null}>
        <CouponsSection />
      </React.Suspense>
    </HomePageClient>
  );
}
