/**
 * src/scripts/forms.ts
 * ---------------------------------------------------------------------------
 * Progressive enhancement for every <form data-ajax-form> (ContactForm.astro).
 *
 * Without JavaScript the form posts normally and /forms/submit.php redirects
 * to /thank-you/. With JavaScript this script:
 *   1. validates required fields and shows the browser's messages
 *   2. sends the form in the background (fetch) as JSON-accepting request
 *   3. shows the success / error message inline and resets the form
 *   4. fires a GA4 "generate_lead" event when Google Analytics is installed
 *
 * The `started_at` timestamp lets the server reject bots that submit
 * instantly (see MIN_SECONDS in worker/index.js).
 *
 * CLOUDFLARE TURNSTILE
 * The footer form is on every page, so Turnstile's script is NOT loaded with
 * the page. It loads the first time a visitor focuses, touches or submits any
 * form, then renders one widget per form into its [data-turnstile] slot
 * (invisible unless Cloudflare needs the visitor to click). The token goes
 * with the form as `cf-turnstile-response`; worker/index.js verifies it.
 * Tokens are single-use, so each form's widget is reset after every send.
 * ---------------------------------------------------------------------------
 */

type TurnstileApi = {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string;
  reset: (id: string) => void;
  getResponse: (id: string) => string | undefined;
};
const tsWindow = window as Window & { turnstile?: TurnstileApi };

const forms = document.querySelectorAll<HTMLFormElement>('form[data-ajax-form]');

/** Widget id and token waiters for each form. */
const widgets = new Map<HTMLFormElement, { id?: string; waiters: ((token: string) => void)[] }>();
let scriptPromise: Promise<void> | undefined;

function loadTurnstile(): Promise<void> {
  scriptPromise ??= new Promise<void>((resolve, reject) => {
    if (tsWindow.turnstile) return resolve();
    const s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => {
      scriptPromise = undefined; // allow a retry
      reject(new Error('Could not load the spam check.'));
    };
    document.head.appendChild(s);
  }).then(() => forms.forEach((f) => usesTurnstile(f) && renderWidget(f)));
  return scriptPromise;
}

function renderWidget(form: HTMLFormElement) {
  const slot = form.querySelector<HTMLElement>('[data-turnstile]');
  const entry = widgets.get(form) ?? { waiters: [] };
  widgets.set(form, entry);
  if (!slot || entry.id !== undefined || !tsWindow.turnstile) return;
  entry.id = tsWindow.turnstile.render(slot, {
    sitekey: slot.dataset.sitekey,
    action: slot.dataset.action,
    appearance: 'interaction-only',
    size: 'flexible',
    callback: (token: string) => {
      entry.waiters.splice(0).forEach((resolve) => resolve(token));
    },
  });
}

/** Resolve with a fresh Turnstile token for this form (waits for the check). */
async function getToken(form: HTMLFormElement): Promise<string> {
  await loadTurnstile();
  const entry = widgets.get(form);
  if (!entry || entry.id === undefined) throw new Error('Could not load the spam check.');
  const now = tsWindow.turnstile?.getResponse(entry.id);
  if (now) return now;
  return new Promise<string>((resolve, reject) => {
    const timer = setTimeout(() => {
      entry.waiters = entry.waiters.filter((w) => w !== done);
      reject(new Error('The spam check did not finish.'));
    }, 60_000);
    const done = (token: string) => {
      clearTimeout(timer);
      resolve(token);
    };
    entry.waiters.push(done);
  });
}

function resetWidget(form: HTMLFormElement) {
  const id = widgets.get(form)?.id;
  if (id !== undefined) tsWindow.turnstile?.reset(id);
}

const usesTurnstile = (form: HTMLFormElement) => !!form.querySelector('[data-turnstile]');

// Start loading Turnstile as soon as a visitor begins using any form.
forms.forEach((form) => {
  if (!usesTurnstile(form)) return;
  const start = () => loadTurnstile().catch(() => {});
  form.addEventListener('focusin', start, { once: true });
  form.addEventListener('pointerdown', start, { once: true });
});

forms.forEach((form) => {
  const status = form.querySelector<HTMLElement>('[data-form-status]');
  const button = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  const startedAt = form.querySelector<HTMLInputElement>('[data-started-at]');
  const pageUrl = form.querySelector<HTMLInputElement>('[data-page-url]');

  if (startedAt) startedAt.value = String(Math.floor(Date.now() / 1000));
  if (pageUrl) pageUrl.value = location.pathname;

  const setStatus = (state: 'success' | 'error' | '', message: string) => {
    if (!status) return;
    status.dataset.state = state;
    status.textContent = message;
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    setStatus('', '');

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const original = button?.textContent ?? '';
    if (button) {
      button.disabled = true;
      button.textContent = 'Sending…';
    }

    let sent = false;
    try {
      const body = new FormData(form);
      if (usesTurnstile(form)) body.set('cf-turnstile-response', await getToken(form));
      sent = true;
      const res = await fetch(form.action, {
        method: 'POST',
        body,
        headers: { Accept: 'application/json' },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.message || 'Something went wrong.');

      setStatus('success', form.dataset.success || 'Thank you! Your message has been received.');
      form.reset();
      if (startedAt) startedAt.value = String(Math.floor(Date.now() / 1000));
      const formName = (form.elements.namedItem('form_name') as HTMLInputElement | null)?.value;
      (window as any).zaraz?.track('generate_lead', { form_name: formName }); // GA4 via Cloudflare Zaraz
    } catch (err) {
      setStatus(
        'error',
        `${(err as Error).message} Please try again or call us at 864-504-5326.`,
      );
    } finally {
      if (sent) resetWidget(form); // a token can only be used once
      if (button) {
        button.disabled = false;
        button.textContent = original;
      }
    }
  });
});
