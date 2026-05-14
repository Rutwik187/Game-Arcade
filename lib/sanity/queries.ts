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
