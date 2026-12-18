/**
 * src/scripts/popups.ts
 * ---------------------------------------------------------------------------
 * Controls every <dialog data-popup> rendered by Modal.astro.
 *
 *  - Click any [data-open-popup="<id>"] to open that popup.
 *  - Click [data-close-popup], press Esc, or click the dark backdrop to close.
 *  - Auto-open triggers (data-trigger on the dialog):
 *        "scroll:85"  → open once the visitor has scrolled 85% of the page
 *    After an auto-opened popup is closed, it is "snoozed" for
 *    data-frequency days (stored in localStorage) so it doesn't nag.
 *  - Videos inside a popup pause when it closes.
 * ---------------------------------------------------------------------------
 */

const SNOOZE_KEY = (id: string) => `acr-popup-snoozed:${id}`;

function isSnoozed(id: string): boolean {
  try {
    const until = Number(localStorage.getItem(SNOOZE_KEY(id)) || 0);
    return Date.now() < until;
  } catch {
    return false; // localStorage blocked (private mode): just behave normally
  }
}

function snooze(id: string, days: number) {
  try {
    localStorage.setItem(SNOOZE_KEY(id), String(Date.now() + days * 86_400_000));
  } catch {
    /* ignore */
  }
}

function openPopup(dialog: HTMLDialogElement) {
  if (dialog.open) return;
  // Close any other open popup first: only one at a time.
  document.querySelectorAll<HTMLDialogElement>('dialog[data-popup][open]').forEach((d) => d.close());
  dialog.showModal();
  document.documentElement.style.overflow = 'hidden';
}

const popups = document.querySelectorAll<HTMLDialogElement>('dialog[data-popup]');

popups.forEach((dialog) => {
  // Close buttons
  dialog.querySelectorAll('[data-close-popup]').forEach((btn) => btn.addEventListener('click', () => dialog.close()));

  // Click on the backdrop (outside the content box) closes the popup.
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });

  dialog.addEventListener('close', () => {
    document.documentElement.style.overflow = '';
    dialog.querySelectorAll('video').forEach((v) => v.pause());
    // Any close counts as dismissal for auto-trigger purposes.
    if (dialog.dataset.trigger) snooze(dialog.id, Number(dialog.dataset.frequency || 7));
  });

  // Auto-open trigger: "scroll:<percent>"
  const trigger = dialog.dataset.trigger;
  if (trigger?.startsWith('scroll:') && !isSnoozed(dialog.id)) {
    const percent = Number(trigger.split(':')[1]) / 100;
    const onScroll = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollable > 0 && window.scrollY / scrollable >= percent) {
        window.removeEventListener('scroll', onScroll);
        // Don't interrupt someone typing in a form.
        const active = document.activeElement;
        if (active && /INPUT|TEXTAREA|SELECT/.test(active.tagName)) return;
        if (!document.querySelector('dialog[data-popup][open]')) openPopup(dialog);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
  }
});

// Openers: event delegation so dynamically added buttons work too.
document.addEventListener('click', (e) => {
  const opener = (e.target as Element).closest<HTMLElement>('[data-open-popup]');
  if (!opener) return;
  const dialog = document.getElementById(opener.dataset.openPopup!) as HTMLDialogElement | null;
  if (dialog) {
    e.preventDefault();
    openPopup(dialog);
  }
});

// Track e-book downloads in Google Analytics (if installed).
document.querySelectorAll('[data-ebook-download]').forEach((a) =>
  a.addEventListener('click', () => {
    (window as any).zaraz?.track('file_download', { file_name: 'box-office-verdict.pdf' }); // GA4 via Cloudflare Zaraz
  }),
);
