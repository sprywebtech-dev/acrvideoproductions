/**
 * src/data/services.ts
 * ---------------------------------------------------------------------------
 * Service definitions used by:
 *   - the "Full-Service Legal Video Production" grid (homepage + services page)
 *   - the "Our Proven Process" steps
 *   - the "Why Smart Law Firms Choose ACR" value cards
 *   - the "Case types" grid on the Day in the Life page
 *
 * `href` is optional. When set, the card links to a dedicated page.
 * `icon` must be a key from src/components/ui/Icon.astro.
 * ---------------------------------------------------------------------------
 */

export type Service = {
  title: string;
  summary: string;
  bullets: string[];
  href?: string;
  icon: string;
};

/** Six core services (original homepage copy, lightly proofread). */
export const SERVICES: Service[] = [
  {
    title: 'Day in the Life Videos',
    summary:
      'Compelling storytelling that humanizes your client and demonstrates the true impact of their injuries.',
    bullets: ['Professional cinematography', 'Expert editing and post-production', 'Emotional narrative development'],
    href: '/day-in-the-life-video-production-services/',
    icon: 'camera',
  },
  {
    title: 'Mediation Videos',
    summary: 'Professional mediation videos that capture the full impact of your client’s injuries.',
    bullets: ['On-location or studio filming', 'Strategic question development', 'Compelling quote extraction'],
    href: '/mediation-videos/',
    icon: 'scale',
  },
  {
    title: 'Case Analysis & Development',
    summary:
      'Complete mediation preparation including deposition review, medical record analysis, and presentation development.',
    bullets: ['Deposition quote extraction', 'Medical imaging integration', 'Comprehensive case themes'],
    icon: 'folder',
  },
  {
    title: 'Witness Location & Interviews',
    summary: 'We find, interview, and capture compelling testimony from fact witnesses across the country.',
    bullets: ['Nationwide witness location', 'Professional interview conduct', 'Strategic testimony development'],
    icon: 'users',
  },
  {
    title: 'Settlement Presentations',
    summary: 'Powerful multimedia presentations that tell your client’s complete story with maximum impact.',
    bullets: ['Multi-media integration', 'Strategic narrative flow', 'High-impact visual design'],
    href: '/settlement-documentaries/',
    icon: 'film',
  },
  {
    title: 'Trial Support',
    summary:
      'Complete trial preparation including jury-ready video presentations and courtroom technical support.',
    bullets: ['Trial-ready video formats', 'Courtroom technical support', 'On-site video documentation'],
    icon: 'gavel',
  },
];

/** "Why Smart Law Firms Choose ACR" value proposition cards. */
export const VALUE_PROPS = [
  {
    icon: 'money',
    title: 'Save $15K–$28K in Attorney Time',
    text: 'We handle the mediation prep that normally takes attorneys 14–28 hours at $500–$1,000/hour. Your time stays billable on higher-value work.',
  },
  {
    icon: 'chart',
    title: 'Generate $100K+ Higher Settlements',
    text: 'Our professional video interviews and compelling storytelling typically result in settlements that are $100,000+ higher than transcript-only mediations.',
  },
  {
    icon: 'check',
    title: '100% Client Billable',
    text: 'Unlike attorney time spent on mediation prep, our services are fully billable case expenses. Your client pays, but nets significantly more.',
  },
];

/** "Our Proven Process": four numbered steps. */
export const PROCESS_STEPS = [
  {
    title: 'Case Review',
    text: 'We analyze your demand letter and case materials to develop a comprehensive production strategy.',
  },
  {
    title: 'Evidence Gathering',
    text: 'Complete deposition review, medical record analysis, and witness location and interviews.',
  },
  {
    title: 'Production',
    text: 'Professional filming, expert interviews, and compelling day-in-the-life documentation.',
  },
  {
    title: 'Presentation',
    text: 'Polished settlement presentation that maximizes your client’s compensation potential.',
  },
];

/**
 * Case types documented with day in the life videos.
 * Used on the Day in the Life services page (SEO: case-type keyword coverage).
 */
export const CASE_TYPES = [
  {
    title: 'Traumatic Brain Injury',
    text: 'Cognitive, behavioral and memory changes are often invisible in a medical chart. Video shows the confusion, fatigue and supervision needs that a TBI creates in everyday life.',
  },
  {
    title: 'Spinal Cord Injury & Paralysis',
    text: 'Transfers, bowel and bladder programs, pressure-sore prevention and home modifications, documented accurately so the life care plan has a face.',
  },
  {
    title: 'Amputation & Limb Loss',
    text: 'Prosthetic fitting, phantom pain, mobility limits and the extra time every task now takes, shown rather than described.',
  },
  {
    title: 'Truck & Auto Accidents',
    text: 'Catastrophic motor-vehicle injuries where the gap between pre-accident and post-accident life drives the value of the claim.',
  },
  {
    title: 'Medical Malpractice & Birth Injury',
    text: 'Cerebral palsy, hypoxic injury and surgical error cases with intensive, lifelong care needs that families manage around the clock.',
  },
  {
    title: 'Burn Injuries',
    text: 'Wound care, compression garments, scarring, contractures and the emotional toll of disfigurement, documented with sensitivity.',
  },
  {
    title: 'Wrongful Death',
    text: 'When the injured person can no longer speak for themselves, family and friends tell the story of the life that was lost.',
  },
  {
    title: 'Workplace & Premises Injuries',
    text: 'Falls, crush injuries and industrial accidents where loss of earning capacity and daily function must be made clear.',
  },
];
