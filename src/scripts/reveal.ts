/**
 * src/scripts/reveal.ts
 * ---------------------------------------------------------------------------
 * Lightweight scroll animations (replaces Breakdance entrance animations).
 *
 *  - Add class="reveal" to any element to fade it up when it scrolls into view.
 *    Optional stagger: style="--delay: 200ms".
 *  - Add data-counter="500" (plus optional data-prefix / data-suffix) to a
 *    number to count up from 0 when it becomes visible (stats bar).
 *
 * Respects "reduce motion" accessibility settings (shows final state instantly).
 * ---------------------------------------------------------------------------
 */

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Fade-up reveal ---------- */
const revealEls = document.querySelectorAll<HTMLElement>('.reveal');
if (reduceMotion || !('IntersectionObserver' in window)) {
  revealEls.forEach((el) => el.classList.add('is-visible'));
} else {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    },
    { rootMargin: '0px 0px -10% 0px', threshold: 0.1 },
  );
  revealEls.forEach((el) => io.observe(el));
}

/* ---------- Animated counters ---------- */
function animateCounter(el: HTMLElement) {
  const end = Number(el.dataset.counter);
  const prefix = el.dataset.prefix ?? '';
  const suffix = el.dataset.suffix ?? '';
  const duration = 1400;
  if (reduceMotion) {
    el.textContent = `${prefix}${end.toLocaleString()}${suffix}`;
    return;
  }
  const start = performance.now();
  const tick = (now: number) => {
    const t = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - t, 3); // ease-out cubic
    el.textContent = `${prefix}${Math.round(end * eased).toLocaleString()}${suffix}`;
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

const counters = document.querySelectorAll<HTMLElement>('[data-counter]');
if ('IntersectionObserver' in window) {
  const cio = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target as HTMLElement);
          cio.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 },
  );
  counters.forEach((el) => cio.observe(el));
}
