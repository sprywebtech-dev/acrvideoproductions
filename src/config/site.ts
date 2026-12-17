/**
 * src/config/site.ts
 * ---------------------------------------------------------------------------
 * GLOBAL SITE SETTINGS — the single source of truth for business details.
 *
 * Edit this file to change the phone number, navigation menu, footer links,
 * social profiles, headline stats, etc. Every page, the header, the footer
 * and the JSON-LD schema read from here, so a change made once updates the
 * whole site.
 * ---------------------------------------------------------------------------
 */

/**
 * True when built with `npm run build:demo` (client preview copy).
 * Demo builds are hidden from search engines. See astro.config.mjs.
 */
export const IS_DEMO: boolean = import.meta.env.DEMO_BUILD === true;

export const SITE = {
  /** Business name exactly as it should appear in titles and schema. */
  name: 'ACR Video Productions',
  /** Legal / alternate name (shown in the logo artwork). */
  legalName: 'ACR Productions Incorporated',
  /** Production URL, no trailing slash. Must match `site` in astro.config.mjs. */
  url: 'https://acrvideoproductions.com',
  /** Appended to page titles: "Page Title | ACR Video Productions". */
  titleSuffix: 'ACR Video Productions',
  /** Default meta description (used only when a page doesn't set its own). */
  description:
    'Day in the life videos, mediation videos and settlement documentaries for personal injury attorneys nationwide. Over $1 billion in client settlements. Free case analysis.',
  /** Default social share image (1200x630) in /public. */
  ogImage: '/og-default.jpg',
  locale: 'en_US',

  /** Primary phone. `display` is shown to visitors, `tel` is used in links. */
  phone: { display: '864-504-5326', tel: '+18645045326' },

  /**
   * Cloudflare Turnstile site key (public) for the contact forms. The matching
   * secret is the TURNSTILE_SECRET Worker secret. PUBLIC_TURNSTILE_SITEKEY
   * overrides it for local testing with Cloudflare's test keys.
   */
  turnstileSiteKey: (import.meta.env.PUBLIC_TURNSTILE_SITEKEY as string | undefined) || '0x4AAAAAAG0D29WnVxrGhkmM',

  /**
   * Physical address. Leave fields empty to omit the address from schema.
   * If ACR has a public office address, fill it in: it strengthens local SEO.
   */
  address: {
    streetAddress: '',
    addressLocality: '',
    addressRegion: 'SC',
    postalCode: '',
    addressCountry: 'US',
  },

  /** Year the business started (used in schema "foundingDate"). Optional. */
  foundingDate: '',

  /** Social profiles: used in the footer and in Organization schema "sameAs". */
  social: [
    { name: 'YouTube', url: 'https://www.youtube.com/watch?v=tiXalL1x_bQ' },
  ] as { name: string; url: string }[],

  /** Headline numbers used on the homepage stats bar and elsewhere. */
  stats: [
    { value: 1, prefix: '$', suffix: 'B+', label: 'Total Settlements Won' },
    { value: 500, prefix: '', suffix: '+', label: 'Cases Completed' },
    { value: 98, prefix: '', suffix: '%', label: 'Retention Rate' },
    { value: 50, prefix: '', suffix: '', label: 'States Served' },
  ],

  /** Path of the Box Office Verdict e-book PDF (in /public/media). */
  ebookPdf: '/media/box-office-verdict.pdf',
  /**
   * Box Office Verdict promo video. Hosted in Cloudflare R2 (bucket
   * "acr-media", public at media.acrvideoproductions.com) because it is over
   * Cloudflare's 25 MiB per-file limit for site files.
   */
  promoVideo: 'https://media.acrvideoproductions.com/box-office-verdict.mp4',
} as const;

/**
 * MAIN NAVIGATION (header menu).
 * Order here = order on the site. `children` creates a dropdown.
 */
export type NavItem = { label: string; href: string; children?: NavItem[] };

export const MAIN_NAV: NavItem[] = [
  { label: 'Home', href: '/' },
  {
    label: 'About ACR',
    href: '/about-acr-productions/',
    children: [
      { label: 'About ACR Productions', href: '/about-acr-productions/' },
      { label: 'FAQ', href: '/faq/' },
      { label: 'Insights & Articles', href: '/blog/' },
      { label: 'Free E-Book: Box Office Verdict', href: '/box-office-verdict/' },
    ],
  },
  {
    label: 'Day In The Life Videos',
    href: '/day-in-the-life-video-production-services/',
    children: [
      { label: 'Day In The Life Video Services', href: '/day-in-the-life-video-production-services/' },
      { label: 'Settlement Documentaries', href: '/settlement-documentaries/' },
      { label: 'Wrongful Death Videos', href: '/wrongful-death-videos/' },
    ],
  },
  { label: 'Law Firm Marketing', href: '/law-firm-marketing/' },
  { label: 'Mediation Videos', href: '/mediation-videos/' },
];

/** Footer "Services" column. */
export const FOOTER_SERVICES: NavItem[] = [
  { label: 'Day in the Life Videos', href: '/day-in-the-life-video-production-services/' },
  { label: 'Settlement Documentaries', href: '/settlement-documentaries/' },
  { label: 'Mediation Videos', href: '/mediation-videos/' },
  { label: 'Wrongful Death Videos', href: '/wrongful-death-videos/' },
  { label: 'Witness Interviews', href: '/day-in-the-life-video-production-services/#services' },
  { label: 'Law Firm Marketing', href: '/law-firm-marketing/' },
];

/** Footer "Resources" column. */
export const FOOTER_RESOURCES: NavItem[] = [
  { label: 'About ACR', href: '/about-acr-productions/' },
  { label: 'FAQ', href: '/faq/' },
  { label: 'Insights & Articles', href: '/blog/' },
  { label: 'Box Office Verdict E-Book', href: '/box-office-verdict/' },
  { label: 'Contact', href: '/contact/' },
];

/** Small legal links in the bottom bar of the footer. */
export const LEGAL_LINKS: NavItem[] = [
  { label: 'Privacy Policy', href: '/privacy-policy/' },
  { label: 'Terms of Service', href: '/terms-of-service/' },
];
