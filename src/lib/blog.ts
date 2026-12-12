/**
 * src/lib/blog.ts
 * ---------------------------------------------------------------------------
 * Helpers for reading blog posts from the content collection.
 * Drafts are hidden from production builds but visible in `npm run dev`.
 * ---------------------------------------------------------------------------
 */
import { getCollection } from 'astro:content';

/** All published posts, newest first. */
export async function getPosts() {
  const posts = await getCollection('blog', ({ data }) => import.meta.env.DEV || !data.draft);
  return posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

/** "December 12, 2026" */
export const formatDate = (d: Date) =>
  d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

/** Rough reading time from raw Markdown text. */
export const readingTime = (body = '') => Math.max(1, Math.round(body.split(/\s+/).length / 225));
