# SEO Reference

## Keyword map

Each page targets one primary keyword, taken from its page title and menu text, plus related secondary terms.
The keyword appears in the `<title>`, H1, first paragraph, at least one H2, image alt text, and schema.

| Page | Primary keyword | Secondary keywords | Title tag |
| --- | --- | --- | --- |
| `/` | day in the life videos for personal injury attorneys | day in the life video, legal video production | Day in the Life Videos for Personal Injury Attorneys \| ACR |
| `/day-in-the-life-video-production-services/` | day in the life video production services | personal injury day in the life video, admissibility, case types | Day in the Life Video Production Services for Attorneys \| ACR |
| `/mediation-videos/` | mediation videos | mediation video production, settlement presentation video | Mediation Videos for Personal Injury Attorneys \| ACR |
| `/settlement-documentaries/` | settlement documentary | legal settlement documentary, settlement video | Settlement Documentary Videos for Personal Injury Cases \| ACR |
| `/wrongful-death-videos/` | wrongful death video | wrongful death video for litigation | Wrongful Death Videos for Litigation & Settlement \| ACR |
| `/law-firm-marketing/` | law firm marketing | law firm video marketing, legal commercials, law firm branding | Law Firm Marketing & Video Production for Attorneys \| ACR |
| `/about-acr-productions/` | ACR Productions | legal video production company | About ACR Productions \| Legal Video Production Company |
| `/faq/` | day in the life video FAQ | question long-tail | Day in the Life Video FAQ for Attorneys \| ACR Video Productions |
| `/box-office-verdict/` | Box Office Verdict | build your case like a movie | Box Office Verdict: Build Your Case Like a Movie (Free E-Book) |
| `/blog/what-is-a-day-in-the-life-video/` | what is a day in the life video | | |
| `/blog/are-day-in-the-life-videos-admissible/` | day in the life video admissibility | | |
| `/blog/day-in-the-life-video-cost/` | day in the life video cost | | |
| `/blog/preparing-your-client-for-a-day-in-the-life-video/` | preparing a client for a day in the life video | | |

The old SEOPress export had no titles or descriptions set, so every page title and description here is new.
(The homepage previously had a Slim SEO title/description; the new ones keep that wording.)

## Structured data (JSON-LD)

Built in `src/lib/schema.ts`, output in one `@graph` per page by `src/components/seo/SEO.astro`.

| Schema | Where |
| --- | --- |
| `Organization` + `ProfessionalService` | Every page (business name, phone, logo, area served, knowsAbout) |
| `WebSite`, `WebPage`, `BreadcrumbList` | Every page (breadcrumbs also visible in the page hero) |
| `Service` (with `OfferCatalog`) | Home, Day in the Life, Mediation, Settlement Documentaries, Wrongful Death, Law Firm Marketing |
| `FAQPage` | Each service page (its own FAQs), `/faq/` (general FAQs only), blog posts with `faqs` |
| `VideoObject` | Pages that embed a YouTube video with `schema` |
| `BlogPosting` | Every blog post |
| `Book` (ISBN, authors, pages) | `/box-office-verdict/` |
| `AboutPage`, `ContactPage`, `CollectionPage` | About, Contact, Blog index |

Each FAQ is marked up on one page only, as Google requires. The homepage shows some FAQs without schema for that reason.
Since 2023 Google shows FAQ rich results mostly for government and health sites, but FAQ markup still helps
search engines and AI answer engines understand the page.

**To add an office address** (a strong local-SEO signal) fill in `SITE.address` in `src/config/site.ts`. It's left
blank because the export didn't include one.

## Redirects from the WordPress site

URLs were kept identical, so only leftovers need redirects (`public/.htaccess` and `deploy/nginx-acr.conf`):

| Old | New |
| --- | --- |
| `/sample-page/` | `/` |
| `/lawfirm-marketing/` | `/law-firm-marketing/` |
| `/box-office-verdict-2/` | `/box-office-verdict/` |
| `/wp-content/uploads/2026/02/box-office-verdict.pdf` | `/media/box-office-verdict.pdf` |
| `/wp-content/uploads/2026/02/bov_opz.mp4` | `/media/box-office-verdict.mp4` |
| `/?page_id=79, 81, 83, 209, 3` | matching new pages |
| `/category/*`, `/author/*`, `/tag/*`, `/wp-admin`, `/wp-login.php` | `/` |
| `/feed/` | `/blog/` |

## Technical SEO built in

- Static HTML, no render-blocking third-party scripts, self-hosted fonts, responsive WebP images
- YouTube embeds load only on click (big Core Web Vitals win), privacy-enhanced `youtube-nocookie.com`
- Canonical URL, Open Graph and Twitter tags on every page; 1200×630 share image
- `sitemap-index.xml` generated on every build (thank-you and 404 excluded); `robots.txt` references it
- One H1 per page, logical heading order, descriptive alt text, breadcrumbs
- `noindex` on thank-you and 404 pages
- Internal linking: service pages ↔ blog articles ↔ FAQ, comparison table and "which video" cards

## Competitor notes: Colton Legal Media (coltonlegalmedia.com)

What they do well: pages dedicated to *personal injury day in the life video*, *legal settlement documentary*
and *wrongful death video*; a 13-question FAQ addressing buyer objections; a clear phone and CTA on every page.

Gaps we exploited:
- **Thin, near-duplicate service pages.** Ours have distinct content (case types, what's documented, filming day, admissibility, comparison table).
- **Almost no blog content.** We launched with 4 in-depth articles targeting informational searches.
- **No embedded sample videos.** Ours embed a sample settlement documentary with VideoObject schema.
- **No process or "what to expect" content.** Ours has a 4-step process and filming-day timeline.
- **FAQ schema unclear.** Ours is on every service page.

We avoided their trademarked phrase "Life After Loss®".

## Recommended next steps (ranked)

1. **Google Business Profile.** Create or claim one, link to the site, collect attorney reviews there.
2. **Add an office address** to `SITE.address` if ACR has a public one.
3. **Publish 2 articles a month.** Ideas: "Day in the Life Video vs. Surveillance Video", "Using Video in Traumatic
   Brain Injury Cases", "How Claims Software Evaluates Injury Claims (and Why Video Matters)",
   "Mediation Video Checklist", "Day in the Life Videos for Spinal Cord Injury Cases", "Birth Injury Day in the Life Videos".
4. **Case-type landing pages** (TBI, spinal cord injury, truck accidents, birth injury) once there's unique content
   or anonymized case studies for each. Don't publish thin duplicates.
5. **More real production photos** (behind the scenes, crew on location) to replace stock imagery and strengthen trust.
6. **Additional sample videos** on YouTube (with client consent) embedded on the service pages.
7. **Backlinks:** state trial-lawyer associations (e.g. SCAJ), CLE presentations on Box Office Verdict, legal podcasts,
   guest articles for trial-lawyer publications.
8. **State/region pages** only with genuinely local content (cases filmed, courts, local attorneys), never templated doorway pages.
