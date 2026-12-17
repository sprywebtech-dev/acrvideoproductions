/**
 * worker/index.js
 * ---------------------------------------------------------------------------
 * Cloudflare Worker for acrvideoproductions.com.
 *
 * Every page, image and file is served straight from the static build (dist/)
 * by Cloudflare. This Worker only runs for the paths listed in
 * `assets.run_worker_first` in wrangler.jsonc:
 *
 *   /forms/*  →  the form handler (replaces public/forms/submit.php)
 *   /         →  homepage, only to redirect old WordPress ?page_id= links
 *   /google…html → Google Search Console ownership file (doug@sprywebtech.com).
 *                  Served here because html_handling would 307 it to a
 *                  trailing-slash URL, which Google's check does not accept.
 *
 * FORM HANDLER (POST /forms/submit.php — same URL the forms already use)
 *   1. Spam checks: honeypot field, minimum fill time, Cloudflare Turnstile
 *      (siteverify), per-IP rate limit.
 *   2. Validates the email address and the form's required fields.
 *   3. Emails the lead through Brevo's API (FORM_RECIPIENTS secret).
 *   4. Saves every lead to the D1 database "acr-leads" (table `leads`),
 *      so a lead is never lost even if the email fails.
 *   5. Replies with JSON (JavaScript forms) or redirects to /thank-you/.
 *
 * SETTINGS
 *   Secrets (Cloudflare dashboard → Worker → Settings → Variables and Secrets):
 *     BREVO_API_KEY     Brevo API key (xkeysib-...)
 *     FORM_RECIPIENTS   comma-separated addresses that receive leads
 *     TURNSTILE_SECRET  Turnstile widget secret (site key is in src/config/site.ts)
 *   Plain variables (wrangler.jsonc → vars): FROM_EMAIL, FROM_NAME, SUBJECT,
 *     TURNSTILE_HOSTNAMES (comma-separated hostnames the forms may be sent from)
 * ---------------------------------------------------------------------------
 */

/** Fields allowed in the email, in display order, with friendly labels. */
const FIELD_LABELS = {
  form_name: 'Form',
  name: 'Name',
  first_name: 'First Name',
  last_name: 'Last Name',
  email: 'Email',
  phone: 'Phone',
  subject: 'Subject',
  case_details: 'Case Details',
  message: 'Message',
  page_url: 'Submitted From Page',
};

/** Fields that must not be empty, per form. */
const REQUIRED = {
  'Homepage Hero Form': ['name', 'phone', 'email'],
  'Free Case Analysis Form': ['first_name', 'last_name', 'email', 'phone'],
  'Quick Email Form': ['first_name', 'email', 'message'],
};

const MIN_SECONDS = 3; // reject forms completed faster than this
const RATE_LIMIT = 5; // max leads per IP...
const RATE_WINDOW = 600; // ...within this many seconds (10 minutes)
const THANK_YOU = '/thank-you/';
const TURNSTILE_ACTION = 'contact'; // data-action on every ContactForm widget

/** Google Search Console HTML-file verification (must be served as-is, no redirect). */
const GSC_FILE = 'google367b99eadf64fbc7.html';

/** Old WordPress ?page_id= links on the homepage → new URLs. */
const PAGE_ID_REDIRECTS = {
  79: '/about-acr-productions/',
  81: '/day-in-the-life-video-production-services/',
  83: '/law-firm-marketing/',
  209: '/mediation-videos/',
  3: '/privacy-policy/',
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/') {
      const target = PAGE_ID_REDIRECTS[url.searchParams.get('page_id')];
      if (target) return Response.redirect(url.origin + target, 301);
      return env.ASSETS.fetch(request);
    }

    if (url.pathname === '/' + GSC_FILE) {
      return new Response(`google-site-verification: ${GSC_FILE}`, {
        headers: { 'content-type': 'text/html; charset=utf-8' },
      });
    }

    if (url.pathname === '/forms/submit.php') {
      return handleForm(request, env);
    }

    // Anything else under /forms/ (e.g. old PHP config files) does not exist.
    return env.ASSETS.fetch(new Request(new URL('/404-not-found/', url), request));
  },
};

// ---------------------------------------------------------------------------

async function handleForm(request, env) {
  const wantsJson = (request.headers.get('Accept') || '').includes('application/json');
  const respond = (ok, message, status = 200) => {
    if (wantsJson) {
      return new Response(JSON.stringify({ ok, message }), {
        status,
        headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
      });
    }
    if (ok) return new Response(null, { status: 303, headers: { Location: THANK_YOU } });
    return new Response(
      '<!doctype html><meta charset="utf-8"><title>Form error</title>' +
        '<p style="font-family:sans-serif;max-width:40rem;margin:4rem auto">' +
        escapeHtml(message) +
        ' <a href="javascript:history.back()">Go back</a>.</p>',
      { status, headers: { 'Content-Type': 'text/html; charset=utf-8' } },
    );
  };

  if (request.method !== 'POST') {
    return new Response('Method not allowed.', { status: 405, headers: { Allow: 'POST' } });
  }

  let form;
  try {
    form = await request.formData();
  } catch {
    return respond(false, 'Invalid form submission.', 400);
  }
  const field = (k) => {
    const v = form.get(k);
    return typeof v === 'string' ? v : '';
  };

  // --- Spam checks ----------------------------------------------------------
  // 1. Honeypot: bots fill every field. Pretend success so they don't retry.
  if (field('website')) return respond(true, 'Thank you!');

  // 2. Minimum time on form.
  const now = Math.floor(Date.now() / 1000);
  const started = parseInt(field('started_at'), 10) || 0;
  if (started > 0 && now - started < MIN_SECONDS) return respond(true, 'Thank you!');

  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';

  // 3. Cloudflare Turnstile. Fails closed: no valid token, no lead.
  if (!(await verifyTurnstile(env, field('cf-turnstile-response'), ip))) {
    return respond(false, 'We could not confirm you are not a robot. Please reload the page and try again.', 403);
  }

  // 4. Rate limit per IP, counted from the leads already saved in D1.
  if (env.DB) {
    try {
      const row = await env.DB.prepare(
        'SELECT COUNT(*) AS n FROM leads WHERE ip = ? AND created_at > ?',
      )
        .bind(ip, now - RATE_WINDOW)
        .first();
      if (row && row.n >= RATE_LIMIT) {
        return respond(false, 'Too many submissions. Please wait a few minutes.', 429);
      }
    } catch (err) {
      console.error('[ACR forms] Rate-limit check failed:', err);
    }
  }

  // --- Collect & validate ---------------------------------------------------
  const data = {};
  for (const key of Object.keys(FIELD_LABELS)) {
    const v = clean(field(key));
    if (v !== '') data[key] = v;
  }

  const formName = data.form_name || 'Website Form';
  for (const req of REQUIRED[formName] || ['email']) {
    if (!data[req]) return respond(false, 'Please fill in all required fields.', 422);
  }
  if (!isEmail(data.email || '')) {
    return respond(false, 'Please enter a valid email address.', 422);
  }

  // --- Email through Brevo --------------------------------------------------
  const lines = Object.entries(FIELD_LABELS)
    .filter(([key]) => data[key])
    .map(([key, label]) => `${label}:\n${data[key]}\n`);
  const submitted = new Date().toLocaleString('en-US', { timeZone: 'America/New_York', timeZoneName: 'short' });
  lines.push(`Submitted: ${submitted}`, `IP Address: ${ip}`);
  const body = `A new lead was submitted on acrvideoproductions.com.\n\n${lines.join('\n')}`;

  const recipients = (env.FORM_RECIPIENTS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(isEmail);
  const replyName = (data.name || `${data.first_name || ''} ${data.last_name || ''}`).trim();

  let sent = false;
  if (!recipients.length) {
    console.error('[ACR forms] FORM_RECIPIENTS is not set; lead saved to D1 only.');
  } else if (!env.BREVO_API_KEY) {
    console.error('[ACR forms] BREVO_API_KEY is not set; lead saved to D1 only.');
  } else {
    sent = await sendViaBrevo(env, {
      recipients,
      subject: `${env.SUBJECT || 'New Lead - ACR Video Productions'} (${formName})`,
      body,
      replyTo: data.email,
      replyName,
    });
  }

  // --- Save to D1 -----------------------------------------------------------
  let stored = false;
  if (env.DB) {
    try {
      await env.DB.prepare(
        `INSERT INTO leads (created_at, form_name, name, first_name, last_name, email, phone,
           subject, case_details, message, page_url, ip, email_sent)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
        .bind(
          now,
          formName,
          data.name || null,
          data.first_name || null,
          data.last_name || null,
          data.email,
          data.phone || null,
          data.subject || null,
          data.case_details || null,
          data.message || null,
          data.page_url || null,
          ip,
          sent ? 1 : 0,
        )
        .run();
      stored = true;
    } catch (err) {
      console.error('[ACR forms] Could not save lead to D1:', err);
    }
  }

  if (!sent && !stored) {
    console.error('[ACR forms] Could not email or store a submission from', ip);
    return respond(false, 'Sorry, your message could not be sent.', 500);
  }
  return respond(true, 'Thank you! Your message has been received.');
}

/**
 * Check a Turnstile token with Cloudflare's siteverify API. True only when the
 * token is valid, came from a ContactForm widget (action) and from one of our
 * own hostnames (TURNSTILE_HOSTNAMES). Any error counts as a failure.
 */
async function verifyTurnstile(env, token, ip) {
  const hostnames = new Set(
    (env.TURNSTILE_HOSTNAMES || '')
      .split(',')
      .map((h) => h.trim())
      .filter(Boolean),
  );
  if (!env.TURNSTILE_SECRET || hostnames.size === 0) {
    console.error('[ACR forms] TURNSTILE_SECRET or TURNSTILE_HOSTNAMES is not set; rejecting submission.');
    return false;
  }
  if (!token || token.length > 2048) return false;

  let result;
  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      signal: AbortSignal.timeout(10_000),
      body: new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: token, remoteip: ip }),
    });
    if (!res.ok) throw new Error(`siteverify HTTP ${res.status}`);
    result = await res.json();
  } catch (err) {
    console.error('[ACR forms] Turnstile siteverify failed:', err);
    return false;
  }
  // Cloudflare's always-pass test keys (local testing only) return no action.
  const actionOk = result.action === TURNSTILE_ACTION || result.metadata?.result_with_testing_key === true;
  if (result.success === true && actionOk && hostnames.has(result.hostname)) {
    return true;
  }
  console.warn('[ACR forms] Turnstile rejected:', JSON.stringify({
    success: result.success,
    errors: result['error-codes'],
    action: result.action,
    hostname: result.hostname,
  }));
  return false;
}

/** Send a plain-text email with Brevo's transactional API. */
async function sendViaBrevo(env, { recipients, subject, body, replyTo, replyName }) {
  const replyToObj = { email: replyTo };
  if (replyName) replyToObj.name = replyName;
  try {
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'content-type': 'application/json',
        'api-key': env.BREVO_API_KEY,
      },
      body: JSON.stringify({
        sender: {
          name: env.FROM_NAME || 'ACR Video Productions Website',
          email: env.FROM_EMAIL || 'noreply@acrvideoproductions.com',
        },
        to: recipients.map((email) => ({ email })),
        replyTo: replyToObj,
        subject,
        textContent: body,
      }),
    });
    if (res.ok) return true;
    console.error('[ACR forms] Brevo send failed:', res.status, await res.text());
  } catch (err) {
    console.error('[ACR forms] Brevo request error:', err);
  }
  return false;
}

/** Remove control characters (keep newlines/tabs), trim, cap length. */
function clean(value, max = 5000) {
  return value.replace(/[^\P{Cc}\n\t]/gu, '').trim().slice(0, max);
}

function isEmail(s) {
  return /^[^\s@<>(),;:"]+@[^\s@<>(),;:"]+\.[^\s@<>(),;:"]{2,}$/.test(s) && s.length <= 254;
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}
