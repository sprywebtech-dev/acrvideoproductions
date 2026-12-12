/**
 * scripts/package-demo.mjs   (run with: npm run package:demo)
 * ---------------------------------------------------------------------------
 * Builds a CLIENT PREVIEW copy of the site that can be uploaded to any web
 * server (for example a subdomain like acr.yourdomain.com) to show the
 * client before launch.
 *
 * Output:
 *   demo/acr-demo-site/       ← upload the CONTENTS of this folder to the web root
 *   demo/acr-demo-site.zip    ← same files, zipped (unzip into the web root)
 *   demo/HOW-TO-UPLOAD.txt    ← instructions (kept outside the site folder)
 *
 * Differences from the production build:
 *   - every page is "noindex" and robots.txt blocks all crawlers, so Google
 *     never indexes the preview as a duplicate of the real site
 *   - forms never send email; visitors still see the success message
 *
 * The demo/ folder is git-ignored. Re-run this command after any change.
 * ---------------------------------------------------------------------------
 */
import { execSync } from 'node:child_process';
import { cpSync, rmSync, mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const OUT = 'demo';
const SITE_DIR = join(OUT, 'acr-demo-site');
const ZIP = 'acr-demo-site.zip';

console.log('› Building demo copy (noindex, no form email)…');
execSync('astro build', { stdio: 'inherit', env: { ...process.env, DEMO: 'true' } });

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
cpSync('dist', SITE_DIR, { recursive: true });

// Tell the form handler this is a demo copy (see public/forms/submit.php).
writeFileSync(
  join(SITE_DIR, 'forms', 'config.demo.php'),
  "<?php\n// Demo copy: forms never send email and always show success.\nreturn ['demo' => true];\n",
);

writeFileSync(
  join(OUT, 'HOW-TO-UPLOAD.txt'),
  `ACR Video Productions: client preview site
==========================================

UPLOAD
  Upload everything INSIDE "acr-demo-site" (not the folder itself) to the web
  root of a domain or subdomain, e.g. public_html/ on a Hestia/cPanel server.
  Or upload acr-demo-site.zip and extract it in the web root.

  Make sure the hidden file ".htaccess" is uploaded too (enable "show hidden
  files" in your FTP program or file manager).

REQUIREMENTS
  - Must be served from the ROOT of a domain or subdomain
    (https://preview.example.com/ works; https://example.com/acr/ does not).
  - PHP 8.1+ for the forms (the rest of the site is plain HTML).
  - Apache reads .htaccess automatically. On nginx-only servers the pages
    still work; only the custom 404 page and redirects need nginx config.

NO SSL CERTIFICATE?
  .htaccess redirects to https. If the preview domain has no certificate,
  open .htaccess and put a # in front of the three lines under
  "Force the non-www domain, then HTTPS" that start with RewriteCond %{HTTPS},
  RewriteCond %{HTTP:X-Forwarded-Proto} and the RewriteRule after them.

WHAT'S DIFFERENT FROM THE LIVE BUILD
  - Hidden from Google (noindex on every page, robots.txt blocks crawlers).
  - Forms never email anyone. Submissions are saved to
    ../private/form-submissions.csv above the web root when the server
    allows it; the visitor always sees the normal success message.

Built: ${new Date().toISOString()}
`,
);

// Zip the site folder's contents (requires the "zip" command; skipped if missing).
try {
  execSync(`zip -qr ../${ZIP} .`, { cwd: SITE_DIR, stdio: 'inherit' });
  console.log(`✓ Created ${join(OUT, ZIP)}`);
} catch {
  console.warn('! "zip" not available; upload the folder instead.');
}

console.log(`✓ Demo site ready in ${SITE_DIR}/  (instructions: ${join(OUT, 'HOW-TO-UPLOAD.txt')})`);
if (!existsSync(join(SITE_DIR, '.htaccess'))) console.warn('! .htaccess missing from the demo folder');
