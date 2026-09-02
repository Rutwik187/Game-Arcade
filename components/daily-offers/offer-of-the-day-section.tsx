import { getCachedDailyOffers } from "@/lib/daily-offer-server";
import { OfferOfTheDayContent } from "./offer-of-the-day-content";

/**
 * Server component. Reads the cached offer list during the page render, so the
 * section ships inside the first HTML response instead of waiting for the
 * bundle to hydrate and fire a client fetch.
 *
 * Renders nothing when there is no offer today, which is why the home page
 * pairs it with a Suspense boundary rather than awaiting it inline.
 */
export async function OfferOfTheDaySection() {
  let offers;
  try {
    offers = await getCachedDailyOffers();
  } catch (error) {
    // A promotional banner must not take down the home page or the build.
    // Hide the section and leave the rest of the page intact.
    console.error("[offer-of-the-day] failed to load offers", error);
    return null;
  }

  if (offers.length === 0) return null;

  return <OfferOfTheDayContent offers={offers} />;
}
