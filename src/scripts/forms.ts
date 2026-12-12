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
 * instantly (see MIN_SECONDS in public/forms/submit.php).
 * ---------------------------------------------------------------------------
 */

const forms = document.querySelectorAll<HTMLFormElement>('form[data-ajax-form]');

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

    try {
      const res = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.message || 'Something went wrong.');

      setStatus('success', form.dataset.success || 'Thank you! Your message has been received.');
      form.reset();
      if (startedAt) startedAt.value = String(Math.floor(Date.now() / 1000));
      const formName = (form.elements.namedItem('form_name') as HTMLInputElement | null)?.value;
      (window as any).gtag?.('event', 'generate_lead', { form_name: formName });
    } catch (err) {
      setStatus(
        'error',
        `${(err as Error).message} Please try again or call us at 864-504-5326.`,
      );
    } finally {
      if (button) {
        button.disabled = false;
        button.textContent = original;
      }
    }
  });
});
