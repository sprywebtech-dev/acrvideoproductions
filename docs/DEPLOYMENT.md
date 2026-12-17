# Deployment: GitHub → Cloudflare

The site runs entirely on Cloudflare's free tier. There is no server to maintain.

```
 your computer ──git push──▶ GitHub ──Cloudflare Workers Builds: npm run build + wrangler deploy──▶ live site
```

| Piece | Where | Notes |
| --- | --- | --- |
| Pages, images, PDF | Cloudflare static assets (`dist/`) | Free and unlimited requests |
| Forms (`/forms/submit.php`) | Worker in `worker/index.js` | Emails via Brevo API, saves every lead to D1 |
| Old WordPress redirects | `public/_redirects` + `?page_id=` in the Worker | |
| Security and cache headers | `public/_headers` | |
| Promo video (38 MB) | R2 bucket `acr-media` → `media.acrvideoproductions.com` | Over the 25 MiB per-file limit for site files |
| Form leads backup | D1 database `acr-leads`, table `leads` | |

Every push to `main` deploys automatically. Pushes to other branches get a preview URL.

## One-time setup

### 1. R2: the promo video

1. `npx wrangler r2 bucket create acr-media`
2. `npx wrangler r2 object put acr-media/box-office-verdict.mp4 --file public/media/box-office-verdict.mp4 --remote`
3. Bucket → **Settings** → **Custom Domains** → **Add** → `media.acrvideoproductions.com`.
4. Check `https://media.acrvideoproductions.com/box-office-verdict.mp4` plays.

The site links to it via `promoVideo` in `src/config/site.ts`. The file stays in `public/media/` for the
Hestia demo copy, but `public/.assetsignore` keeps it out of the Cloudflare upload.

### 2. D1: the leads database

```bash
npx wrangler d1 create acr-leads     # copy the database_id it prints into wrangler.jsonc
npm run db:migrate                   # creates the leads table (and records the migration)
```

Use the migrate command rather than pasting the SQL into the dashboard console: the console creates the
table but doesn't record the migration, so Wrangler keeps reporting it as pending.

### 3. Worker: connect the GitHub repo

1. Dashboard → **Workers & Pages** → **Create** → **Import a repository** → GitHub →
   `sprywebtech-dev/acrvideoproductions`.
2. Project name: `acr-video-productions` (must match `name` in `wrangler.jsonc`).
3. Build command: `npm run build` · Deploy command: `npx wrangler deploy` · Branch: `main`.

### 4. Secrets

Run each one and paste the value when asked (or use Worker → **Settings → Variables and Secrets**):

```bash
npx wrangler secret put BREVO_API_KEY
npx wrangler secret put FORM_RECIPIENTS
npx wrangler secret put TURNSTILE_SECRET
```

| Name | Value |
| --- | --- |
| `BREVO_API_KEY` | Brevo API key (`xkeysib-...`) |
| `FORM_RECIPIENTS` | `jay@acrproductions.com` (comma-separate for more than one) |
| `TURNSTILE_SECRET` | Secret key of the Turnstile widget (Cloudflare dashboard → Turnstile). Without it every form is rejected. |

**Turnstile:** the site key is in `src/config/site.ts` (`turnstileSiteKey`). The widget's hostnames in the dashboard and
`TURNSTILE_HOSTNAMES` in `wrangler.jsonc` must both list every domain the forms are sent from (live domain and `www`).
A new domain needs adding in both places. The `*.workers.dev` URL is not on the widget, so forms there cannot send.

The repository is public, so these never go in the code. The sender address
(`noreply@acrvideoproductions.com`, set in `wrangler.jsonc` → `vars`) must be on a domain authenticated in Brevo.

### 5. Test on the preview URL

Open the `*.workers.dev` URL Cloudflare shows. Click through the pages, submit each form (homepage hero, footer,
"Email Us Today" popup, contact page) and confirm the email arrives and the lead is in D1 (see below).

### 6. Go live

1. Worker → **Settings → Domains & Routes** → **Add** → **Custom domain** → `acrvideoproductions.com`.
   This replaces the A record pointing at the old WordPress server. Add `www.acrvideoproductions.com` too.
2. **Rules → Redirect Rules** → template **Redirect from WWW to root** (301).
3. **SSL/TLS → Edge Certificates** → turn on **Always Use HTTPS**.

**Roll back:** remove the custom domain and restore the old A record (`131.186.0.120`, DNS only).

## Viewing leads

Quickest: `npm run leads` (the 20 newest). Or D1 → `acr-leads` → **Console**:

```sql
SELECT datetime(created_at, 'unixepoch') AS date, form_name, name, first_name, last_name,
       email, phone, message, case_details, page_url, email_sent
FROM leads ORDER BY id DESC LIMIT 50;
```

`email_sent = 0` means Brevo did not accept that email. Check the Worker's **Logs** tab for the reason.

## Go-live checklist

1. ☐ Back up the WordPress site and export any Breakdance form submissions you want to keep.
2. ☐ Every page loads on the live domain; a missing page shows the branded 404.
3. ☐ Each form sends an email to the recipients and appears in D1.
4. ☐ The e-book popup appears near the bottom of a page; the PDF downloads; the promo video plays.
5. ☐ Redirects: `/sample-page/` → `/`, `/lawfirm-marketing/` → `/law-firm-marketing/`, `/?page_id=81` →
   `/day-in-the-life-video-production-services/`, the old PDF URL → `/media/box-office-verdict.pdf`.
6. ☐ Google Search Console: submit `https://acrvideoproductions.com/sitemap-index.xml`.
7. ☐ Validate schema: <https://search.google.com/test/rich-results>.

## Testing the Worker locally

```bash
npm run build
npx wrangler d1 migrations apply acr-leads --local
npx wrangler dev
```

Put test secrets in a `.dev.vars` file (git-ignored): `BREVO_API_KEY=...` and `FORM_RECIPIENTS=...`.
For Turnstile, use Cloudflare's always-pass test keys: build with
`PUBLIC_TURNSTILE_SITEKEY=1x00000000000000000000AA npm run build`, and in `.dev.vars` set
`TURNSTILE_SECRET=1x0000000000000000000000000000000AA` and `TURNSTILE_HOSTNAMES=example.com` (test keys always report that hostname).

## Client preview (demo) copy

`npm run package:demo` still builds a PHP/Apache copy for any Hestia domain (uses `public/forms/submit.php` and
`public/.htaccess`). See `demo/HOW-TO-UPLOAD.txt` after running it.
