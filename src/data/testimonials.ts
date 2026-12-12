/**
 * src/data/testimonials.ts
 * ---------------------------------------------------------------------------
 * Attorney testimonials shown in the testimonial slider.
 * To add one, copy an object and change the text. Order = slide order.
 *
 * Source: the original website and the published "Reviews" page of the
 * Box Office Verdict e-book (2018). Never change a quote's wording without
 * the attorney's approval. Keep quotes short enough to read in a slider.
 * ---------------------------------------------------------------------------
 */
export type Testimonial = { quote: string; name: string; role: string };

export const TESTIMONIALS: Testimonial[] = [
  {
    quote:
      'I strongly believe that Jay’s videography increased the value of a recent case by no less than a half-million dollars. Jay understands storytelling and that at the heart of every great legal case is an even better human story.',
    name: 'Kenneth Berger',
    role: 'Law Office of Kenneth E. Berger · Columbia, SC',
  },
  {
    quote:
      'Jay’s combined experience in television and litigation makes him uniquely qualified to help my clients. His storytelling ability and video quality are assets in every case.',
    name: 'Brady Thomas',
    role: 'Richardson, Patrick, Westbrook & Brickman, LLC · Charleston, SC',
  },
  {
    quote:
      'I highly recommend Jay Russell. Jay and his team have been litigation consultants and have handled video production for my firm. Unlike your standard videographers, Jay understands the elements of civil litigation.',
    name: 'J. Christopher Pracht',
    role: 'Thomason & Pracht, LLP · Anderson, SC',
  },
  {
    quote:
      'Jay Russell is wonderful to work with and produces very high quality work. The video presentation produced for our client’s case was outstanding. He also treated our catastrophically injured client with great respect and dignity.',
    name: 'David J. Ventura',
    role: 'Trial Attorney · Crumley Roberts, LLP',
  },
];
