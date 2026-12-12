# Deployment: GitHub → Hestia VPS

The site is plain static files plus one PHP script (`/forms/submit.php`). Any Hestia web template with PHP works.

```
 your computer ──git push──▶ GitHub ──Actions: npm run build + rsync over SSH──▶ Hestia: public_html/
```

## 1. Put the project on GitHub

```bash
cd "acr"
git init -b main
git add .
git commit -m "Initial Astro site"
# Create an empty PRIVATE repo on github.com first, then:
git remote add origin git@github.com:<you>/acr-video-productions.git
git push -u origin main
```

`exports/` (the WordPress export, which contains old form submissions with personal data) is in `.gitignore` and won't be uploaded.

## 2. Prepare the Hestia server (one time)

1. **Web domain:** in Hestia, make sure `acrvideoproductions.com` exists under the user (e.g. `acr`), with
   **SSL (Let's Encrypt)** and **Force HTTPS** enabled.
   - Web template: `default` (nginx + Apache) is recommended so `public/.htaccess` handles redirects.
   - If you use an nginx + PHP-FPM template instead, see [nginx-only setup](#nginx-only-hestia-templates).
2. **PHP:** set the domain's backend template to **PHP 8.1 or newer** (8.2/8.3 recommended).
3. **Deploy SSH key:** on your computer, create a key only for deployments:
   ```bash
   ssh-keygen -t ed25519 -f ~/.ssh/acr_deploy -C "github-actions-acr" -N ""
   ```
   In Hestia → *User → Edit → SSH keys*, add the contents of `~/.ssh/acr_deploy.pub`.
   Make sure the user has SSH access enabled (*User → Advanced → SSH access: bash*).
4. **Back up and clear WordPress** when you're ready to switch (see the cut-over checklist below).

## 3. Add GitHub secrets

GitHub repo → **Settings → Secrets and variables → Actions → New repository secret**:

| Secret | Example |
| --- | --- |
| `SSH_HOST` | `203.0.113.10` (server IP or hostname) |
| `SSH_PORT` | `22` |
| `SSH_USER` | `acr` (the Hestia user that owns the domain) |
| `SSH_PRIVATE_KEY` | contents of `~/.ssh/acr_deploy` (the private key, including the BEGIN/END lines) |
| `DEPLOY_PATH` | `/home/acr/web/acrvideoproductions.com/public_html/` (**trailing slash required**) |
| `FORM_RECIPIENTS` | email address(es) that receive leads, comma-separated (e.g. the address the old Breakdance forms used) |

> The repository is **public**, so lead recipient addresses are kept in the `FORM_RECIPIENTS` secret, never in the code.

Run **Actions → Build & Deploy → Run workflow**. Deploys are **manual** for now; to deploy automatically on every push, uncomment the `push:` trigger at the top of `.github/workflows/deploy.yml`.

> ⚠️ The deploy uses `rsync --delete`: anything in `public_html` that isn't part of the build is removed
> (except `forms/config.local.php`, `.well-known/` and `cgi-bin/`). Back up WordPress first.

## 4. Forms and email

The forms post to `/forms/submit.php`, which:
- emails the lead to the addresses in the `FORM_RECIPIENTS` secret
- saves every submission to `/home/<user>/web/acrvideoproductions.com/private/form-submissions.csv`
  (outside the public folder; download it via Hestia's file manager or SFTP)
- blocks spam with a honeypot field, minimum fill time and per-IP rate limit

**Change recipients:** update the `FORM_RECIPIENTS` secret and re-run the deploy, or create this file on the
server, which overrides everything and survives deploys:

```php
<?php
// /home/acr/web/acrvideoproductions.com/public_html/forms/config.local.php
return [
    'recipients' => ['you@example.com', 'another@example.com'],
];
```

Any key in the `$CONFIG` array at the top of `submit.php` can be overridden this way.

**Make sure email is delivered (not spam):**
1. Hestia → *Mail* → add `acrvideoproductions.com` as a mail domain (enables DKIM).
2. Publish the SPF, DKIM and DMARC DNS records Hestia shows (automatic if Hestia hosts the DNS).
3. Submit a test form, then check the inbox **and** the CSV file.

If outgoing mail from the VPS is blocked by your provider, the CSV still captures every lead. Ask and the handler
can be switched to send through an SMTP account (e.g. Google Workspace) instead.

## 5. DNS and go-live cut-over checklist

1. ☐ Back up the WordPress site (Hestia → *Backups*, or download `public_html` + database).
2. ☐ Export WordPress form submissions you want to keep (Breakdance → Form Submissions).
3. ☐ Deploy (step 3). Visit `https://acrvideoproductions.com/` and click through every page.
4. ☐ Submit each form: homepage hero, footer, "Email Us Today" popup, contact page. Confirm email + CSV.
5. ☐ Scroll to the bottom of a page: the e-book popup appears and the PDF downloads.
6. ☐ Test redirects: `/sample-page/` → `/`, `/lawfirm-marketing/` → `/law-firm-marketing/`,
   and the old PDF URL `/wp-content/uploads/2026/02/box-office-verdict.pdf` → `/media/box-office-verdict.pdf`.
7. ☐ Test a missing page shows the branded 404.
8. ☐ Google Search Console: submit `https://acrvideoproductions.com/sitemap-index.xml`.
9. ☐ Validate schema: <https://search.google.com/test/rich-results> on the homepage, a service page and `/faq/`.
10. ☐ Add your GA4 ID in `src/components/seo/Analytics.astro` (optional).

## Client preview (demo) copy

To show the site to the client on another server before launch:

```bash
npm run package:demo
```

This creates `demo/acr-demo-site/` (and `demo/acr-demo-site.zip`). Upload the **contents** of that folder, including
the hidden `.htaccess`, to the web root of any domain or subdomain with PHP. `demo/HOW-TO-UPLOAD.txt` has the details.
The demo copy is hidden from Google (noindex + robots.txt), and its forms never send email. The `demo/` folder is
git-ignored; re-run the command after every change.

## nginx-only Hestia templates

If the domain uses nginx + PHP-FPM without Apache, `.htaccess` is ignored. Copy the nginx rules into Hestia's
custom include and restart nginx:

```bash
# as root on the server
cp deploy/nginx-acr.conf /home/acr/conf/web/acrvideoproductions.com/nginx.ssl.conf_acr
v-restart-web
```

Hestia's nginx templates already serve `index.html` for directory URLs and pass `.php` to PHP-FPM.

## Rolling back

Every deploy is a git commit. To roll back, revert the bad commit on GitHub (or `git revert <sha> && git push`);
the previous version redeploys automatically.
