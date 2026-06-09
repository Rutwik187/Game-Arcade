import { sanityFetch } from "@/sanity/lib/live";
import {
  POSTS_QUERY,
  POST_QUERY,
  GALLERY_QUERY,
  ACTIVITY_IMAGES_QUERY,
  ACTIVITY_IMAGE_QUERY,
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

// ── Activity Image Fetches ────────────────────────────────────────────────────

/** Returns all activity image documents (primary + gallery per activity). */
export async function getActivityImages() {
  const { data } = await sanityFetch({ query: ACTIVITY_IMAGES_QUERY });
  return data;
}

/** Returns a single activity's images by slug (or null if not found). */
export async function getActivityImageBySlug(slug: string) {
  const { data } = await sanityFetch({
    query: ACTIVITY_IMAGE_QUERY,
    params: { slug },
  });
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
