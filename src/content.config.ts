/**
 * src/content.config.ts
 * ---------------------------------------------------------------------------
 * CONTENT COLLECTIONS: defines the "blog" collection.
 *
 * HOW TO ADD A BLOG POST
 *   1. Create a new Markdown file in src/content/blog/, e.g.
 *        src/content/blog/my-new-article.md
 *      The file name becomes the URL: /blog/my-new-article/
 *   2. Start the file with frontmatter matching the schema below:
 *        ---
 *        title: "Article title with the target keyword"
 *        description: "140–160 character meta description."
 *        pubDate: 2026-12-12
 *        keyword: "target keyword"
 *        ---
 *   3. Write the article in Markdown below the frontmatter. Use ## for
 *      section headings (the page title is the H1 automatically).
 *   4. Commit and push; the site rebuilds and deploys automatically.
 *
 * Set `draft: true` to keep a post off the live site.
 * ---------------------------------------------------------------------------
 */
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    /** <title> and H1. Keep under ~60 characters with the keyword first. */
    title: z.string(),
    /** Meta description: 140-160 characters. */
    description: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    /** The primary keyword this article targets (for your reference / SEO plan). */
    keyword: z.string().optional(),
    author: z.string().default('ACR Video Productions'),
    /** Short label shown on the article card. */
    category: z.string().default('Insights'),
    draft: z.boolean().default(false),
    /** Optional FAQs at the end of the article (also output as FAQPage schema). */
    faqs: z.array(z.object({ q: z.string(), a: z.string() })).optional(),
  }),
});

export const collections = { blog };
