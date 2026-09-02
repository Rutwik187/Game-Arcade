import * as React from "react";
import { CouponsSection } from "@/components/sections/coupons-section";
import { OfferOfTheDaySection } from "@/components/daily-offers/offer-of-the-day-section";
import { OfferOfTheDaySkeleton } from "@/components/daily-offers/offer-of-the-day-skeleton";
import { HomePageClient } from "./home-page-client";

/**
 * Bounds how long a statically rendered home page can hold yesterday's offers.
 * Admin writes revalidate the daily-offers tag for an immediate refresh; this
 * is the backstop for the midnight rollover. No effect if the page is dynamic.
 */
export const revalidate = 300;

/**
 * Server component shell — fetches Sanity data (CouponsSection is async/server),
 * and passes the rest to a client component for animations.
 *
 * The Offer of the Day section is fetched here rather than in the browser, and
 * streams in behind its own Suspense boundary so it never delays the hero.
 */
export default function HomePage() {
  return (
    <HomePageClient
      offerOfTheDay={
        <React.Suspense fallback={<OfferOfTheDaySkeleton />}>
          <OfferOfTheDaySection />
        </React.Suspense>
      }
    >
      {/* Coupon banners — server rendered, conditionally shown based on Sanity settings */}
      <React.Suspense fallback={null}>
        <CouponsSection />
      </React.Suspense>
    </HomePageClient>
  );
}
