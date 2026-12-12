/**
 * src/pages/robots.txt.ts  →  /robots.txt
 * ---------------------------------------------------------------------------
 * Generated at build time so demo builds (npm run build:demo) block all
 * crawlers, while the production build allows indexing and lists the sitemap.
 * ---------------------------------------------------------------------------
 */
import type { APIRoute } from 'astro';
import { IS_DEMO, SITE } from '@/config/site';

const PRODUCTION = `# robots.txt for acrvideoproductions.com
User-agent: *
Allow: /
Disallow: /forms/
Disallow: /thank-you/

Sitemap: ${SITE.url}/sitemap-index.xml
`;

const DEMO = `# Client preview copy: not for search engines.
User-agent: *
Disallow: /
`;

export const GET: APIRoute = () =>
  new Response(IS_DEMO ? DEMO : PRODUCTION, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
