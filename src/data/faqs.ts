/**
 * src/data/faqs.ts
 * ---------------------------------------------------------------------------
 * All Frequently Asked Questions, grouped by topic.
 *
 * Each group is rendered by <FAQ> on its page AND turned into FAQPage JSON-LD
 * schema automatically (see src/lib/schema.ts → faqSchema()). Edit a question
 * here and both the visible accordion and the schema update together.
 *
 * Google rule: FAQ schema must match visible text, so never mark up a
 * question that isn't shown on the page. Using these arrays guarantees that.
 *
 * Answers may contain simple inline HTML (<a>, <strong>, <em>).
 * ---------------------------------------------------------------------------
 */
export type Faq = { q: string; a: string };

/** Day in the Life video FAQs (original site questions + new additions). */
export const DITL_FAQS: Faq[] = [
  {
    q: 'What is a Day-in-the-Life video in a legal case?',
    a: 'A Day-in-the-Life video is a professionally produced legal documentary that visually shows how an injury or medical condition affects a person’s daily activities, care needs, and quality of life. It is used in mediation, settlement negotiations, and sometimes at trial to help decision-makers clearly understand real-world impact beyond written reports and testimony.',
  },
  {
    q: 'How are your Day-in-the-Life videos different from basic documentation videos?',
    a: 'Our productions are structured as settlement documentaries, not just observational footage. We plan the narrative, document verified daily challenges, capture environmental and caregiving factors, and edit the story into a clear, persuasive presentation designed specifically for mediation and litigation strategy.',
  },
  {
    q: 'Are Day-in-the-Life videos admissible in court?',
    a: 'They often are, when produced correctly. Admissibility depends on jurisdiction and foundation requirements, but videos created with proper documentation standards, accurate representation, and professional methodology have a strong track record of acceptance. We follow court-aware production practices to support admissibility when needed.',
  },
  {
    q: 'When should a Day-in-the-Life video be produced during a case?',
    a: 'Most are produced after medical condition stability is reasonably established and future care needs are clearer. They are commonly created before mediation or major settlement negotiations, but can also be produced in preparation for trial if needed.',
  },
  {
    q: 'How long does a Day-in-the-Life video shoot take?',
    a: 'Filming typically takes one to two days depending on the subject’s condition, care schedule, and the scope of documentation needed. Some complex cases may require additional filming time to properly capture therapies, routines, and environmental challenges.',
  },
  {
    q: 'How long is the finished video?',
    a: 'Final edited videos are usually between 8 and 20 minutes depending on case complexity and intended use. The goal is to present a complete and persuasive story while respecting the time constraints of mediators, adjusters, and juries.',
  },
  {
    q: 'Do you stage or script the activities being filmed?',
    a: 'No. We document real activities and authentic routines. We may coordinate timing and filming logistics, but we do not script behaviors or manufacture scenes. Accuracy and credibility are essential for both persuasive value and potential admissibility.',
  },
  {
    q: 'Can the video include interviews with the injured person or caregivers?',
    a: 'Yes, when appropriate for the case strategy. Carefully structured interviews with the subject, caregivers, or family members can provide helpful context and clarity. These are conducted professionally and edited for relevance and accuracy.',
  },
  {
    q: 'How are these videos typically used in mediation and settlement negotiations?',
    a: 'Attorneys most often include the video with the demand package or play it during the opening session of mediation. It gives the adjuster, mediator, and defense counsel a shared, concrete picture of the plaintiff’s daily life before numbers are discussed, which anchors the conversation in real-world damages rather than abstract medical codes.',
  },
  {
    q: 'How much does a Day-in-the-Life video cost?',
    a: 'Cost depends on the scope of the production: the number of filming days, travel, interviews, and the editing and graphics required. Because the video is a case expense, it is typically billable to the client rather than absorbed as attorney time. <a href="/contact/">Request a free case analysis</a> and we will provide a clear quote for your matter.',
  },
  {
    q: 'Do you travel for Day-in-the-Life video shoots?',
    a: 'Yes. ACR Video Productions works with law firms nationwide and has served clients in all 50 states. We film in homes, care facilities, rehabilitation centers, and community settings wherever your client lives.',
  },
  {
    q: 'What do you need from the attorney to get started?',
    a: 'Typically the demand letter or case summary, relevant medical records and life care plan, and contact information for the client and caregivers. We review those materials, recommend a production strategy, and coordinate scheduling directly with the family to minimize the burden on your office.',
  },
];

/** Mediation video FAQs (original site questions). */
export const MEDIATION_FAQS: Faq[] = [
  {
    q: 'What is a mediation video in a legal case?',
    a: 'A mediation video is a professionally produced visual presentation used during settlement negotiations or mediation to clearly communicate the facts, injuries, and damages involved in a case. These videos organize key information into a concise narrative that helps mediators, adjusters, and opposing counsel quickly understand the impact and value of the claim.',
  },
  {
    q: 'How is a mediation video different from a Day-in-the-Life video?',
    a: 'A Day-in-the-Life video focuses primarily on documenting the daily challenges and limitations experienced by an injured person. A mediation video is broader and may include case summaries, testimony excerpts, evidence, timelines, and visual explanations designed to present the overall story of the case during mediation or settlement discussions.',
  },
  {
    q: 'When should a mediation video be produced?',
    a: 'Mediation videos are typically produced after key evidence and medical documentation have been established but before settlement negotiations or mediation sessions begin. Producing the video in advance allows attorneys to use it strategically during negotiations to support their case presentation.',
  },
  {
    q: 'Can mediation videos include interviews or testimony excerpts?',
    a: 'Yes. Mediation videos may include interview segments with the injured party, family members, caregivers, or relevant witnesses. In some cases, excerpts from depositions or testimony may also be incorporated to reinforce key points within the narrative.',
  },
  {
    q: 'How long is a typical mediation video?',
    a: 'Most mediation videos are between 10 and 25 minutes depending on the complexity of the case. The goal is to present the most important information in a format that is clear, persuasive, and respectful of the limited time available during mediation sessions.',
  },
  {
    q: 'What elements are usually included in a mediation video?',
    a: 'Mediation videos often include a structured case narrative, interview segments, injury explanations, supporting visuals or exhibits, timelines of events, and carefully selected evidence that helps illustrate liability and damages. The exact structure depends on the needs and strategy of the legal team.',
  },
  {
    q: 'How do mediation videos help during settlement negotiations?',
    a: 'Mediation videos help decision-makers quickly understand the human impact and factual context of a case. By presenting information visually and narratively, attorneys can communicate complex information more effectively and ensure key details are not overlooked during negotiations.',
  },
  {
    q: 'Are mediation videos only used for personal injury cases?',
    a: 'While mediation videos are commonly used in personal injury litigation, they may also be helpful in other civil disputes where damages, life impact, or complex events need to be clearly explained. Any case that benefits from visual storytelling can potentially benefit from a mediation video.',
  },
  {
    q: 'Do attorneys participate in the planning of the mediation video?',
    a: 'Yes. Attorneys typically work closely with the production team to determine what information should be included and how the case narrative should be structured. This collaboration ensures the video supports the overall legal strategy and highlights the most important aspects of the case.',
  },
  {
    q: 'How can a mediation video influence the outcome of negotiations?',
    a: 'A well-produced mediation video helps decision-makers see the full story behind the case rather than relying only on written documents. When the facts, injuries, and impact are presented clearly and visually, it can lead to more productive negotiations and better-informed settlement discussions.',
  },
];

/** Settlement documentary FAQs (new page). */
export const SETTLEMENT_FAQS: Faq[] = [
  {
    q: 'What is a settlement documentary?',
    a: 'A settlement documentary is a fully produced, story-driven film that presents the human and financial impact of an injury or loss. It goes beyond a standard Day-in-the-Life video by combining daily-life footage with interviews, family perspectives, and verified case context into one cohesive narrative designed for settlement negotiations and mediation.',
  },
  {
    q: 'How is a settlement documentary different from a Day-in-the-Life video?',
    a: 'Most Day-in-the-Life videos simply observe daily routines. A settlement documentary examines the injured person’s challenges, care requirements, environmental barriers, family impact, and lifestyle changes, then structures all of it into a persuasive narrative. Think of it as the full story of the case rather than a record of one day.',
  },
  {
    q: 'Who watches a settlement documentary?',
    a: 'Insurance adjusters, claims committees, mediators, defense counsel and, when needed, juries. Many adjusters need to justify a settlement figure internally, and a well-produced documentary gives them something concrete to show the people above them.',
  },
  {
    q: 'Can a settlement documentary be used at trial?',
    a: 'Portions often can, subject to the court’s evidentiary rules. Because we follow court-aware production practices and never stage activities, footage can be repurposed into trial-ready formats if the case does not resolve.',
  },
  {
    q: 'How long does it take to produce a settlement documentary?',
    a: 'Timelines depend on scope and filming schedules, but we plan backward from your mediation or demand deadline. Tell us your date during the free case analysis and we will confirm a production schedule that meets it.',
  },
];

/** Wrongful death video FAQs (new page). */
export const WRONGFUL_DEATH_FAQS: Faq[] = [
  {
    q: 'What is a wrongful death video?',
    a: 'A wrongful death video is a documentary-style presentation that shows who the deceased was and what the family has lost. Through interviews with family, friends and coworkers, along with photographs and home video, it helps decision-makers understand the loss of companionship, guidance and support that a damages calculation cannot capture on its own.',
  },
  {
    q: 'Who is interviewed in a wrongful death video?',
    a: 'Usually the surviving spouse, children, parents, siblings and close friends, and sometimes coworkers, coaches, clergy or community members who can speak to the person’s character and role in others’ lives. We work with counsel to choose voices that support the damages theory of the case.',
  },
  {
    q: 'How do you handle interviews with grieving families?',
    a: 'With patience and respect. Our team prepares families for what to expect, keeps crews small, and schedules around their needs. Interviews are conversational, never scripted, and we edit for clarity and accuracy, not melodrama.',
  },
  {
    q: 'Can family photos and home videos be included?',
    a: 'Yes. Personal photographs and home video are often the most powerful elements of a wrongful death presentation. We digitize, restore and integrate them into the narrative with appropriate pacing and context.',
  },
];

/** Law firm marketing FAQs (new). */
export const MARKETING_FAQS: Faq[] = [
  {
    q: 'What kinds of marketing videos do you produce for law firms?',
    a: 'Firm overview videos, attorney profile videos, practice area explainers, client journey videos, FAQ and educational videos, testimonial and case story videos, paid ad spots, and broadcast and streaming commercials.',
  },
  {
    q: 'Are your legal commercials compliant with attorney advertising rules?',
    a: 'We build compliance awareness into every script and production, and we work with your firm to make sure claims, disclaimers and testimonials follow your state bar’s advertising rules. Final compliance review remains with the firm.',
  },
  {
    q: 'Can video help my law firm’s SEO?',
    a: 'Yes. Video aligned with practice-area keywords increases time on page, earns visibility in YouTube and Google video results, and gives prospective clients a reason to choose your firm before the first consultation.',
  },
  {
    q: 'Do you coach attorneys who are uncomfortable on camera?',
    a: 'Yes. On-camera presence coaching is part of our branding service. We direct every take so attorneys come across as confident, approachable and credible.',
  },
];

/** General company FAQs (shown on the FAQ hub page). */
export const GENERAL_FAQS: Faq[] = [
  {
    q: 'Who is ACR Video Productions?',
    a: 'ACR Video Productions is an elite legal video production company serving personal injury attorneys nationwide. Our team includes former State Troopers, civil litigation investigators, and experienced film producers, and our videos have helped clients secure over $1 billion in settlements.',
  },
  {
    q: 'Do you only work with plaintiff attorneys?',
    a: 'Our day in the life videos, mediation videos and settlement documentaries are produced for attorneys representing injured people and their families. Contact us to discuss any other matter.',
  },
  {
    q: 'Are your services billable to the client?',
    a: 'Yes. Unlike attorney time spent on mediation preparation, our production services are billable case expenses. Your client pays, but typically nets significantly more.',
  },
  {
    q: 'Why does video matter when insurers use software to evaluate claims?',
    a: 'Claims software scores medical codes and billing data; it does not watch a person struggle to get out of bed. A day in the life video puts the human reality of an injury in front of the adjuster and mediator, which is exactly the information that is missing from a records-only evaluation.',
  },
  {
    q: 'How do I get started?',
    a: 'Call <a href="tel:+18645045326">864-504-5326</a> or <a href="/contact/">request a free case analysis</a>. We will review your case materials and recommend the right production for your mediation, settlement or trial strategy.',
  },
];

/** Short FAQ set for the homepage (subset; avoids duplicating whole pages). */
export const HOME_FAQS: Faq[] = [DITL_FAQS[0], DITL_FAQS[2], DITL_FAQS[5], DITL_FAQS[9], GENERAL_FAQS[2], DITL_FAQS[10]];
