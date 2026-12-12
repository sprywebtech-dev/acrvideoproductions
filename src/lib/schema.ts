/**
 * src/lib/schema.ts
 * ---------------------------------------------------------------------------
 * JSON-LD STRUCTURED DATA BUILDERS (schema.org)
 *
 * Small helper functions that return plain objects. Pages call them and pass
 * the results to <BaseLayout schema={[...]}>, which prints them inside a
 * <script type="application/ld+json"> tag.
 *
 * Every page automatically gets:  Organization + WebSite + WebPage + Breadcrumbs
 * Pages add their own extras:     Service, FAQPage, VideoObject, Article, Book
 *
 * Validate output at https://validator.schema.org or
 * https://search.google.com/test/rich-results after deploying.
 * ---------------------------------------------------------------------------
 */
import { SITE } from '@/config/site';
import type { Faq } from '@/data/faqs';

/** Absolute URL helper: '/about/' → 'https://acrvideoproductions.com/about/' */
export const absUrl = (path: string) => new URL(path, SITE.url).href;

/** Stable @id values let separate schema blocks reference each other. */
export const IDS = {
  org: `${SITE.url}/#organization`,
  website: `${SITE.url}/#website`,
  logo: `${SITE.url}/#logo`,
};

/** Strip HTML tags from FAQ answers for schema text. */
const stripHtml = (s: string) => s.replace(/<[^>]+>/g, '');

/**
 * The business itself. ProfessionalService is a LocalBusiness subtype; it
 * tells Google this is a service company. The address is only included when
 * filled in src/config/site.ts.
 */
export function organizationSchema() {
  const a = SITE.address;
  const hasAddress = Boolean(a.streetAddress && a.addressLocality);
  return {
    '@type': ['Organization', 'ProfessionalService'],
    '@id': IDS.org,
    name: SITE.name,
    legalName: SITE.legalName,
    url: SITE.url + '/',
    telephone: SITE.phone.tel,
    description: SITE.description,
    slogan: 'We Don’t Just Produce Videos. We Produce Results.',
    logo: {
      '@type': 'ImageObject',
      '@id': IDS.logo,
      url: absUrl('/apple-touch-icon.png'),
      width: 180,
      height: 180,
    },
    image: absUrl(SITE.ogImage),
    priceRange: '$$$',
    areaServed: { '@type': 'Country', name: 'United States' },
    knowsAbout: [
      'Day in the life videos',
      'Settlement documentaries',
      'Mediation videos',
      'Legal video production',
      'Personal injury litigation support',
      'Wrongful death videos',
      'Law firm marketing',
    ],
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: SITE.phone.tel,
      contactType: 'sales',
      areaServed: 'US',
      availableLanguage: ['English'],
    },
    ...(hasAddress ? { address: { '@type': 'PostalAddress', ...a } } : {}),
    ...(SITE.foundingDate ? { foundingDate: SITE.foundingDate } : {}),
    ...(SITE.social.length ? { sameAs: SITE.social.map((s) => s.url) } : {}),
  };
}

export function websiteSchema() {
  return {
    '@type': 'WebSite',
    '@id': IDS.website,
    url: SITE.url + '/',
    name: SITE.name,
    publisher: { '@id': IDS.org },
    inLanguage: 'en-US',
  };
}

/** Describes the current page and links it to the site and organization. */
export function webPageSchema(opts: { path: string; title: string; description: string; type?: string }) {
  const url = absUrl(opts.path);
  return {
    '@type': opts.type ?? 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name: opts.title,
    description: opts.description,
    isPartOf: { '@id': IDS.website },
    about: { '@id': IDS.org },
    breadcrumb: { '@id': `${url}#breadcrumb` },
    inLanguage: 'en-US',
  };
}

export type Crumb = { name: string; path: string };

/** BreadcrumbList: Home is added automatically as the first item. */
export function breadcrumbSchema(path: string, crumbs: Crumb[]) {
  const all = [{ name: 'Home', path: '/' }, ...crumbs];
  return {
    '@type': 'BreadcrumbList',
    '@id': `${absUrl(path)}#breadcrumb`,
    itemListElement: all.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: absUrl(c.path),
    })),
  };
}

/** A service offered by ACR (one per service page). */
export function serviceSchema(opts: {
  path: string;
  name: string;
  serviceType: string;
  description: string;
  offers?: string[];
}) {
  return {
    '@type': 'Service',
    '@id': `${absUrl(opts.path)}#service`,
    name: opts.name,
    serviceType: opts.serviceType,
    description: opts.description,
    url: absUrl(opts.path),
    provider: { '@id': IDS.org },
    areaServed: { '@type': 'Country', name: 'United States' },
    audience: { '@type': 'Audience', audienceType: 'Personal injury attorneys and law firms' },
    ...(opts.offers?.length ? {
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: opts.name,
        itemListElement: opts.offers.map((o) => ({
          '@type': 'Offer',
          itemOffered: { '@type': 'Service', name: o },
        })),
      },
    } : {}),
  };
}

/** FAQPage: built from the same array the visible accordion uses. */
export function faqSchema(path: string, faqs: Faq[]) {
  return {
    '@type': 'FAQPage',
    '@id': `${absUrl(path)}#faq`,
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: stripHtml(f.a) },
    })),
  };
}

/** VideoObject for an embedded YouTube video (see src/data/videos.ts). */
export function videoSchema(v: {
  id: string;
  title: string;
  description: string;
  uploadDate: string;
  duration: string;
}) {
  return {
    '@type': 'VideoObject',
    name: v.title,
    description: v.description,
    thumbnailUrl: `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`,
    uploadDate: v.uploadDate,
    duration: v.duration,
    embedUrl: `https://www.youtube.com/embed/${v.id}`,
    contentUrl: `https://www.youtube.com/watch?v=${v.id}`,
    publisher: { '@id': IDS.org },
  };
}

/** BlogPosting for articles in src/content/blog. */
export function articleSchema(opts: {
  path: string;
  title: string;
  description: string;
  datePublished: Date;
  dateModified?: Date;
  image?: string;
  author: string;
}) {
  return {
    '@type': 'BlogPosting',
    '@id': `${absUrl(opts.path)}#article`,
    headline: opts.title,
    description: opts.description,
    datePublished: opts.datePublished.toISOString(),
    dateModified: (opts.dateModified ?? opts.datePublished).toISOString(),
    mainEntityOfPage: { '@id': `${absUrl(opts.path)}#webpage` },
    image: absUrl(opts.image ?? SITE.ogImage),
    author: { '@type': 'Organization', name: opts.author, url: SITE.url + '/' },
    publisher: { '@id': IDS.org },
    inLanguage: 'en-US',
  };
}

/** Book: for the Box Office Verdict e-book landing page. */
export function bookSchema(path: string, image: string) {
  return {
    '@type': 'Book',
    '@id': `${absUrl(path)}#book`,
    name: 'Box Office Verdict: Build Your Case Like a Movie',
    alternativeHeadline: 'Use Hollywood’s 7-Figure Framework to Win Larger Settlements',
    author: [
      { '@type': 'Person', name: 'Jay Russell' },
      { '@type': 'Person', name: 'Michael DeLon' },
    ],
    bookFormat: 'https://schema.org/EBook',
    isbn: '9781946203441',
    numberOfPages: 138,
    datePublished: '2018',
    copyrightYear: 2018,
    image: absUrl(image),
    url: absUrl(path),
    inLanguage: 'en-US',
    publisher: { '@id': IDS.org },
    isAccessibleForFree: true,
    audience: { '@type': 'Audience', audienceType: 'Personal injury attorneys' },
  };
}
