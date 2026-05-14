import { client } from "@/sanity/lib/client";
import {
  POSTS_QUERY,
  POST_QUERY,
  GALLERY_QUERY,
  COUPON_SETTINGS_QUERY,
  HOMEPAGE_COUPONS_QUERY,
} from "./queries";

export async function getPosts() {
  return client.fetch(POSTS_QUERY);
}

export async function getPost(slug: string) {
  return client.fetch(POST_QUERY, { slug });
}

export async function getGalleryImages() {
  return client.fetch(GALLERY_QUERY);
}

// ── Coupon Fetches ────────────────────────────────────────────────────────────

/** Returns the global coupon settings singleton (or null if not yet created). */
export async function getCouponSettings() {
  return client.fetch(COUPON_SETTINGS_QUERY);
}

/** Returns all active coupons that should be shown on the homepage. */
export async function getHomepageCoupons() {
  return client.fetch(HOMEPAGE_COUPONS_QUERY);
}
