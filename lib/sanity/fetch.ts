import { sanityFetch } from "@/sanity/lib/live";
import {
  POSTS_QUERY,
  POST_QUERY,
  GALLERY_QUERY,
  COUPON_SETTINGS_QUERY,
  HOMEPAGE_COUPONS_QUERY,
} from "./queries";

export async function getPosts() {
  const { data } = await sanityFetch({ query: POSTS_QUERY });
  return data;
}

export async function getPost(slug: string) {
  const { data } = await sanityFetch({ query: POST_QUERY, params: { slug } });
  return data;
}

export async function getGalleryImages() {
  const { data } = await sanityFetch({ query: GALLERY_QUERY });
  return data;
}

// ── Coupon Fetches ────────────────────────────────────────────────────────────

/** Returns the global coupon settings singleton (or null if not yet created). */
export async function getCouponSettings() {
  const { data } = await sanityFetch({ query: COUPON_SETTINGS_QUERY });
  return data;
}

/** Returns all active coupons that should be shown on the homepage. */
export async function getHomepageCoupons() {
  const { data } = await sanityFetch({ query: HOMEPAGE_COUPONS_QUERY });
  return data;
}
