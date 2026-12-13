<?php
/**
 * public/forms/submit.php  →  https://acrvideoproductions.com/forms/submit.php
 * ---------------------------------------------------------------------------
 * FORM HANDLER for every form on the site (hero, footer, quick email popup,
 * contact page). Replaces Breakdance's "email" + "store submission" actions.
 *
 * What it does:
 *   1. Accepts POST requests only.
 *   2. Blocks spam: honeypot field, minimum fill time, per-IP rate limit.
 *   3. Validates the email address and required fields.
 *   4. Emails every submitted field to the recipients below.
 *   5. Appends the submission to a CSV file OUTSIDE the public web root
 *      (Hestia: /home/<user>/web/<domain>/private/form-submissions.csv),
 *      so leads are never lost even if an email fails.
 *   6. Replies with JSON (for the JavaScript form) or redirects to /thank-you/.
 *
 * CONFIGURATION
 *   The recipient email addresses are NOT stored in this file, because the
 *   GitHub repository is public and addresses in it would be harvested by
 *   spammers. They are loaded, in this order, from:
 *
 *   1. forms/config.deploy.php: written automatically by the GitHub Actions
 *      deploy from the FORM_RECIPIENTS repository secret (comma-separated).
 *   2. forms/config.local.php: optional file you create on the server by
 *      hand; it overrides everything and is never touched by deploys:
 *
 *        <?php return ['recipients' => ['you@example.com', 'office@example.com']];
 *
 *   If no recipients are configured, submissions are still saved to the CSV.
 *
 * EMAIL DELIVERY (Brevo)
 *   Outbound port 25 is blocked on the OCI server, so mail is sent through
 *   Brevo's transactional email API over HTTPS. The API key is NEVER stored
 *   in this file or in git. Put it in forms/config.local.php on the server:
 *
 *        <?php return [
 *            'recipients'    => ['you@example.com'],
 *            'brevo_api_key' => 'xkeysib-...',
 *        ];
 *
 *   The from_email address must be a sender/domain verified in Brevo.
 *   If no API key is set, it falls back to PHP mail().
 * ---------------------------------------------------------------------------
 */

declare(strict_types=1);

$CONFIG = [
    // Who receives leads. Set via the FORM_RECIPIENTS GitHub secret or
    // config.local.php (see above). Kept empty here on purpose.
    'recipients'   => [],
    // Sender address. Should be on the website's own domain for SPF/DKIM.
    'from_email'   => 'noreply@acrvideoproductions.com',
    'from_name'    => 'ACR Video Productions Website',
    'subject'      => 'New Lead - ACR Video Productions',
    // CSV log location (outside public_html). Set to '' to disable logging.
    'csv_path'     => dirname(__DIR__, 2) . '/private/form-submissions.csv',
    // Spam: reject submissions completed faster than this (seconds).
    'min_seconds'  => 3,
    // Spam: max submissions per IP address within the window below.
    'rate_limit'   => 5,
    'rate_window'  => 600, // seconds (10 minutes)
    // Where non-JavaScript submissions are sent afterwards.
    'thank_you'    => '/thank-you/',
    // Demo/preview copies (npm run package:demo) set this to true via
    // config.demo.php: no email is ever sent and the visitor always sees success.
    'demo'         => false,
    // Brevo transactional API key. Set ONLY in config.local.php on the server.
    'brevo_api_key' => '',
];

// Server-side settings (not in git): deploy-generated first, then manual overrides.
foreach (['config.demo.php', 'config.deploy.php', 'config.local.php'] as $file) {
    $path = __DIR__ . '/' . $file;
    if (is_file($path)) {
        $override = require $path;
        if (is_array($override)) {
            $CONFIG = array_merge($CONFIG, $override);
        }
    }
}
$CONFIG['recipients'] = array_values(array_filter(
    array_map('trim', (array) $CONFIG['recipients']),
    fn ($r) => filter_var($r, FILTER_VALIDATE_EMAIL)
));

/** Fields allowed in the email, in display order, with friendly labels. */
const FIELD_LABELS = [
    'form_name'    => 'Form',
    'name'         => 'Name',
    'first_name'   => 'First Name',
    'last_name'    => 'Last Name',
    'email'        => 'Email',
    'phone'        => 'Phone',
    'subject'      => 'Subject',
    'case_details' => 'Case Details',
    'message'      => 'Message',
    'page_url'     => 'Submitted From Page',
];

/** Fields that must not be empty, per form. */
const REQUIRED = [
    'Homepage Hero Form'      => ['name', 'phone', 'email'],
    'Free Case Analysis Form' => ['first_name', 'last_name', 'email', 'phone'],
    'Quick Email Form'        => ['first_name', 'email', 'message'],
];

// ---------------------------------------------------------------------------

$wantsJson = str_contains($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json');

/** Send the response (JSON for fetch(), redirect for plain HTML forms). */
function respond(bool $ok, string $message, int $status = 200): never
{
    global $wantsJson, $CONFIG;
    if ($wantsJson) {
        http_response_code($status);
        header('Content-Type: application/json; charset=utf-8');
        header('Cache-Control: no-store');
        echo json_encode(['ok' => $ok, 'message' => $message]);
    } elseif ($ok) {
        header('Location: ' . $CONFIG['thank_you'], true, 303);
    } else {
        http_response_code($status);
        header('Content-Type: text/html; charset=utf-8');
        echo '<!doctype html><meta charset="utf-8"><title>Form error</title>'
            . '<p style="font-family:sans-serif;max-width:40rem;margin:4rem auto">'
            . htmlspecialchars($message) . ' <a href="javascript:history.back()">Go back</a>.</p>';
    }
    exit;
}

/** Remove control characters and trim; cap length. */
function clean(string $value, int $max = 5000): string
{
    $value = preg_replace('/[^\P{C}\n\t]/u', '', $value) ?? '';
    return mb_substr(trim($value), 0, $max);
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    respond(false, 'Method not allowed.', 405);
}

// --- Spam checks ------------------------------------------------------------
// 1. Honeypot: bots fill every field. Pretend success so they don't retry.
if (!empty($_POST['website'])) {
    respond(true, 'Thank you!');
}

// 2. Minimum time on form.
$started = (int) ($_POST['started_at'] ?? 0);
if ($started > 0 && (time() - $started) < (int) $CONFIG['min_seconds']) {
    respond(true, 'Thank you!');
}

// 3. Rate limit per IP (stored next to the CSV, outside the web root).
$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
$rateDir = $CONFIG['csv_path'] ? dirname($CONFIG['csv_path']) : sys_get_temp_dir();
if (!is_dir($rateDir)) {
    @mkdir($rateDir, 0750, true);
}
$rateFile = rtrim($rateDir, '/') . '/.form-rate-' . md5($ip);
$now = time();
$hits = [];
if (is_file($rateFile)) {
    $hits = array_filter(
        array_map('intval', explode(',', (string) file_get_contents($rateFile))),
        fn ($t) => $t > $now - (int) $CONFIG['rate_window']
    );
}
if (count($hits) >= (int) $CONFIG['rate_limit']) {
    respond(false, 'Too many submissions. Please wait a few minutes.', 429);
}
$hits[] = $now;
@file_put_contents($rateFile, implode(',', $hits), LOCK_EX);

// --- Collect & validate -----------------------------------------------------
$data = [];
foreach (FIELD_LABELS as $key => $label) {
    if (isset($_POST[$key]) && is_string($_POST[$key])) {
        $data[$key] = clean($_POST[$key]);
    }
}

$formName = $data['form_name'] ?? 'Website Form';
foreach (REQUIRED[$formName] ?? ['email'] as $req) {
    if (($data[$req] ?? '') === '') {
        respond(false, 'Please fill in all required fields.', 422);
    }
}

$email = filter_var($data['email'] ?? '', FILTER_VALIDATE_EMAIL);
if (!$email) {
    respond(false, 'Please enter a valid email address.', 422);
}

// --- Build the email --------------------------------------------------------
$lines = [];
foreach (FIELD_LABELS as $key => $label) {
    if (($data[$key] ?? '') !== '') {
        $lines[] = $label . ":\n" . $data[$key] . "\n";
    }
}
$lines[] = 'Submitted: ' . date('Y-m-d H:i:s T');
$lines[] = 'IP Address: ' . $ip;
$body = "A new lead was submitted on acrvideoproductions.com.\n\n" . implode("\n", $lines);

// Strip CR/LF from anything placed in headers (prevents header injection).
$headerSafe = fn (string $s) => str_replace(["\r", "\n"], '', $s);
$fromName = $headerSafe($CONFIG['from_name']);
$subject = $headerSafe($CONFIG['subject'] . ' (' . $formName . ')');
$headers = [
    'From: ' . sprintf('"%s" <%s>', $fromName, $CONFIG['from_email']),
    'Reply-To: ' . $headerSafe($email),
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'X-Mailer: ACR-Website',
];

if ($CONFIG['demo']) {
    $CONFIG['recipients'] = []; // never email from a demo copy
}
if (!$CONFIG['recipients'] && !$CONFIG['demo']) {
    error_log('[ACR forms] No recipients configured; submission saved to CSV only.');
}
/** Send through Brevo's transactional email API. Returns true on success. */
function send_via_brevo(array $cfg, string $subject, string $body, string $replyTo, string $replyName): bool
{
    if (!function_exists('curl_init')) {
        error_log('[ACR forms] PHP curl extension missing; cannot use Brevo.');
        return false;
    }
    $payload = [
        'sender'      => ['name' => $cfg['from_name'], 'email' => $cfg['from_email']],
        'to'          => array_map(fn ($r) => ['email' => $r], $cfg['recipients']),
        'replyTo'     => array_filter(['email' => $replyTo, 'name' => $replyName]),
        'subject'     => $subject,
        'textContent' => $body,
    ];
    $ch = curl_init('https://api.brevo.com/v3/smtp/email');
    curl_setopt_array($ch, [
        CURLOPT_POST           => true,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT        => 15,
        CURLOPT_HTTPHEADER     => [
            'accept: application/json',
            'content-type: application/json',
            'api-key: ' . $cfg['brevo_api_key'],
        ],
        CURLOPT_POSTFIELDS     => json_encode($payload),
    ]);
    $response = curl_exec($ch);
    $status = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $err = curl_error($ch);
    curl_close($ch);
    if ($status >= 200 && $status < 300) {
        return true;
    }
    error_log('[ACR forms] Brevo send failed (HTTP ' . $status . '): ' . ($err ?: (string) $response));
    return false;
}

$replyName = trim(($data['name'] ?? '') ?: (($data['first_name'] ?? '') . ' ' . ($data['last_name'] ?? '')));

if (!$CONFIG['recipients']) {
    $sent = false;
} elseif ($CONFIG['brevo_api_key'] !== '') {
    $sent = send_via_brevo($CONFIG, $subject, $body, $email, $headerSafe($replyName));
} else {
    $sent = mail(
        implode(', ', $CONFIG['recipients']),
        '=?UTF-8?B?' . base64_encode($subject) . '?=',
        $body,
        implode("\r\n", $headers),
        '-f' . $CONFIG['from_email']
    );
}

// --- Store submission (CSV) -------------------------------------------------
$stored = false;
if ($CONFIG['csv_path']) {
    $csvDir = dirname($CONFIG['csv_path']);
    if (!is_dir($csvDir)) {
        @mkdir($csvDir, 0750, true);
    }
    $isNew = !is_file($CONFIG['csv_path']);
    $fh = @fopen($CONFIG['csv_path'], 'a');
    if ($fh) {
        flock($fh, LOCK_EX);
        if ($isNew) {
            fputcsv($fh, array_merge(['date'], array_keys(FIELD_LABELS), ['ip', 'email_sent']), ',', '"', '\\');
        }
        $row = [date('c')];
        foreach (array_keys(FIELD_LABELS) as $key) {
            // Prefix formula characters so the CSV is safe to open in Excel.
            $v = $data[$key] ?? '';
            $row[] = preg_match('/^[=+\-@]/', $v) ? "'" . $v : $v;
        }
        $row[] = $ip;
        $row[] = $sent ? 'yes' : 'no';
        fputcsv($fh, $row, ',', '"', '\\');
        flock($fh, LOCK_UN);
        fclose($fh);
        $stored = true;
    }
}

if (!$sent && !$stored && !$CONFIG['demo']) {
    error_log('[ACR forms] Could not email or store a submission from ' . $ip);
    respond(false, 'Sorry, your message could not be sent.', 500);
}

respond(true, 'Thank you! Your message has been received.');
