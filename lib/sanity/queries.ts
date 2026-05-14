import { defineQuery } from "next-sanity";

export const POSTS_QUERY = defineQuery(`*[_type == "post"] | order(date desc) {
  title,
  "slug": slug.current,
  category,
  date,
  excerpt,
  "image": mainImage.asset->url,
  featured
}`);

export const POST_QUERY = defineQuery(`*[_type == "post" && slug.current == $slug][0] {
  title,
  "slug": slug.current,
  category,
  date,
  excerpt,
  "image": mainImage.asset->url,
  body,
  featured
}`);

export const GALLERY_QUERY = defineQuery(`*[_type == "galleryImage"] | order(_createdAt desc) {
  _id,
  title,
  description,
  category,
  "url": image.asset->url
}`);

// ── Coupon Queries ────────────────────────────────────────────────────────────

/** Fetch the singleton Coupon Settings document */
export const COUPON_SETTINGS_QUERY = defineQuery(`
  *[_type == "couponSettings"][0] {
    enableCoupons,
    sectionTitle,
    sectionSubtitle
  }
`);

/** Fetch all active coupons that should appear on the homepage */
export const HOMEPAGE_COUPONS_QUERY = defineQuery(`
  *[
    _type == "coupon" &&
    isActive == true &&
    showOnHomepage == true &&
    (expiresAt == null || expiresAt > now())
  ] | order(_createdAt desc) {
    _id,
    code,
    title,
    description,
    discountType,
    discountValue,
    maxDiscount,
    minOrderAmount,
    accentColor,
    "bannerImage": bannerImage {
      alt,
      "url": asset->url,
      hotspot
    }
  }
`);
