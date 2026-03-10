import { client } from "@/sanity/lib/client";
import { POSTS_QUERY, POST_QUERY } from "./queries";

export async function getPosts() {
  return client.fetch(POSTS_QUERY);
}

export async function getPost(slug: string) {
  return client.fetch(POST_QUERY, { slug });
}
