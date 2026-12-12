# ACR Video Productions: Website

The marketing website for **ACR Video Productions** ([acrvideoproductions.com](https://acrvideoproductions.com)):
day in the life videos, mediation videos and settlement documentaries for personal injury attorneys.

It's a static [Astro](https://astro.build) site, rebuilt from the original WordPress/Breakdance site. It is fast,
secure (no database or WordPress to patch), and deploys to the Hestia VPS from GitHub.

| Guide | What's in it |
| --- | --- |
| [docs/EDITING.md](docs/EDITING.md) | **Start here.** How to change text, phone numbers, menus, FAQs, testimonials, images, and add blog posts |
| [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) | GitHub + Hestia setup, automatic deploys, forms/email, DNS cut-over checklist |
| [docs/SEO.md](docs/SEO.md) | Keyword map, schema, redirects, competitor notes and next SEO steps |

---

## Quick start

Requires **Node.js 24** (or 22.23+; see `.nvmrc`).

```bash
npm install        # install dependencies (first time only)
npm run dev        # local preview with live reload → http://localhost:4321
npm run build      # build the production site into /dist
npm run preview    # preview the production build
npm run serve      # build + serve with PHP so the forms work → http://127.0.0.1:4321
npm run check      # type-check every file (run before committing)
npm run package:demo  # client preview copy for any server → demo/ (see docs/DEPLOYMENT.md)
```

> The contact forms post to a PHP script, which `npm run dev` can't run. Use `npm run serve` to test forms locally
> (needs PHP installed). Locally, emails aren't sent; submissions are saved to `private/form-submissions.csv` in the project folder (git-ignored).

## Project structure

```
├── .github/workflows/deploy.yml   Deploy to the Hestia server (manual "Run workflow" for now)
├── astro.config.mjs               Site URL, sitemap, URL format (trailing slashes)
├── deploy/nginx-acr.conf          nginx redirects/headers (only for nginx-only Hestia templates)
├── docs/                          Editing, deployment and SEO guides
├── public/                        Files copied to the site as-is
│   ├── .htaccess                  Apache: redirects from old WordPress URLs, caching, security headers
│   ├── forms/submit.php           Form handler: emails leads + saves them to a CSV
│   ├── media/                     E-book PDF, promo video and poster, book cover
│   ├── robots.txt, favicons, og-default.jpg (social share image)
└── src/
    ├── assets/images/             Images optimized automatically by Astro (WebP, responsive sizes)
    ├── components/
    │   ├── forms/ContactForm.astro    The one form component (hero / footer / quick variants)
    │   ├── layout/                    Header, Footer (with #acr-footer-contact form), PageHero
    │   ├── popups/                    Modal shell, Box Office Verdict e-book popup, Quick Contact popup
    │   ├── sections/                  Reusable page sections (Split, ServicesGrid, FAQ, Testimonials…)
    │   ├── seo/                       <head> SEO tags + Analytics
    │   └── ui/                        Icon, YouTube (click-to-load), SectionHead
    ├── config/site.ts             ★ Business info, phone, navigation menu, footer links, stats
    ├── content/blog/*.md          ★ Blog articles (one Markdown file per post)
    ├── content.config.ts          Blog post fields + "how to add a post" instructions
    ├── data/                      ★ FAQs, services, testimonials, YouTube videos
    ├── layouts/BaseLayout.astro   Master page template (head, header, footer, popups, schema)
    ├── lib/                       schema.ts (JSON-LD builders), blog.ts (post helpers)
    ├── pages/                     One file per page. File path = URL
    ├── scripts/                   Browser JS: forms, popups, scroll animations/counters
    └── styles/global.css          Design tokens (colors, fonts, spacing) + shared styles
```

★ = the files you'll edit most.

Every file starts with a comment block explaining what it does and how to change it.

## Pages

| URL | File | Status |
| --- | --- | --- |
| `/` | `src/pages/index.astro` | Migrated + expanded |
| `/about-acr-productions/` | `about-acr-productions.astro` | Migrated + expanded |
| `/day-in-the-life-video-production-services/` | `day-in-the-life-video-production-services.astro` | Migrated + expanded |
| `/law-firm-marketing/` | `law-firm-marketing.astro` | Migrated + FAQ |
| `/mediation-videos/` | `mediation-videos.astro` | Migrated + comparison table |
| `/settlement-documentaries/` | `settlement-documentaries.astro` | **New** |
| `/wrongful-death-videos/` | `wrongful-death-videos.astro` | **New** |
| `/faq/` | `faq.astro` | **New** |
| `/box-office-verdict/` | `box-office-verdict.astro` | **New** (e-book landing page) |
| `/contact/` | `contact.astro` | **New** |
| `/blog/` + 4 articles | `blog/`, `src/content/blog/` | **New** |
| `/privacy-policy/`, `/terms-of-service/` | | **New** (footer links were dead before) |
| `/thank-you/`, `404` | | Utility (noindex) |

All original URLs are unchanged, so existing rankings and links carry over.
