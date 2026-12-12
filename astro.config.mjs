/**
 * astro.config.mjs
 * ---------------------------------------------------------------------------
 * Main Astro configuration for the ACR Video Productions website.
 *
 * - `site` is the production URL. It is used for canonical URLs, the sitemap,
 *   Open Graph tags and JSON-LD schema. Change it here if the domain changes.
 * - `trailingSlash: 'always'` + `build.format: 'directory'` keep every URL
 *   identical to the old WordPress URLs (e.g. /mediation-videos/), so existing
 *   Google rankings and backlinks carry over with no redirects needed.
 * - The sitemap integration writes /sitemap-index.xml on every build.
 *   Pages that should NOT be indexed (thank-you page, 404) are filtered out.
 * ---------------------------------------------------------------------------
 */
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://acrvideoproductions.com',
  trailingSlash: 'always',
  build: {
    format: 'directory',
    // Inline small stylesheets to avoid render-blocking requests (faster LCP).
    inlineStylesheets: 'auto',
  },
  // Prefetch internal links on hover so page changes feel instant.
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/thank-you/') && !page.includes('/404'),
      changefreq: 'monthly',
      priority: 0.7,
      serialize(item) {
        // Give the homepage and core service pages a higher priority hint.
        const core = [
          '/day-in-the-life-video-production-services/',
          '/mediation-videos/',
          '/settlement-documentaries/',
        ];
        if (item.url === 'https://acrvideoproductions.com/') item.priority = 1.0;
        else if (core.some((p) => item.url.endsWith(p))) item.priority = 0.9;
        item.lastmod = new Date().toISOString();
        return item;
      },
    }),
  ],
});
