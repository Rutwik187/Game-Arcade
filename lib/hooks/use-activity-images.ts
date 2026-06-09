import { useQuery } from "@tanstack/react-query";

export interface ActivityImageData {
  activitySlug: string;
  activityName: string;
  primaryImageUrl: string | null;
  gallery: Array<{ url: string; caption?: string }> | null;
}

/**
 * Fetches all activity images from Sanity via the API route.
 * Returns a map keyed by activitySlug for O(1) lookups.
 */
export function useActivityImages() {
  return useQuery<Record<string, ActivityImageData>>({
    queryKey: ["activity-images"],
    queryFn: async () => {
      const res = await fetch("/api/activity-images");
      if (!res.ok) throw new Error("Failed to fetch activity images");
      const items: ActivityImageData[] = await res.json();
      // Build a slug → data map for easy lookup
      const map: Record<string, ActivityImageData> = {};
      for (const item of items) {
        if (item.activitySlug) {
          map[item.activitySlug] = item;
        }
      }
      return map;
    },
    staleTime: 10 * 60 * 1000, // Images rarely change — 10 min cache
  });
}

/**
 * Maps an activity's database slug to the Sanity activityImage slug.
 * Most slugs differ between the DB and Sanity (e.g., "pro-go-karting" → "go-karting").
 */
const DB_SLUG_TO_SANITY_SLUG: Record<string, string> = {
  "pro-go-karting": "go-karting",
  "cosmic-bowling": "bowling",
  "tactical-paintball": "paintball",
  "vr-multiplayer": "arcade",
  carnival: "carnival",
};

/** Resolve a database activity slug to its Sanity image slug. */
export function toSanitySlug(dbSlug: string): string {
  return DB_SLUG_TO_SANITY_SLUG[dbSlug] ?? dbSlug;
}
