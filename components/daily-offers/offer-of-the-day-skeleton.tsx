import { Skeleton } from "@/components/ui/skeleton";

/**
 * Suspense fallback for OfferOfTheDaySection. Mirrors the real section's
 * spacing so the swap does not jump the page around.
 *
 * On a day with no offers the section renders nothing, so this placeholder
 * appears briefly and then collapses. That is the trade for showing progress
 * on a cold cache instead of an empty gap.
 */
export function OfferOfTheDaySkeleton() {
  return (
    <section className="relative py-16 md:py-24 overflow-hidden bg-background" aria-hidden>
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="mb-12 md:mb-16 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div className="space-y-4">
            <Skeleton className="h-3 w-24 rounded-none" />
            <Skeleton className="h-12 w-72 rounded-none sm:h-14 sm:w-96" />
            <Skeleton className="h-4 w-full max-w-lg rounded-none" />
          </div>
          <Skeleton className="h-12 w-40 rounded-none" />
        </div>

        <div className="grid gap-6 grid-cols-1 max-w-xl">
          <Skeleton className="h-80 w-full rounded-none" />
        </div>
      </div>
    </section>
  );
}
