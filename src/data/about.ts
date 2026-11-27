import type {
  AboutAchievement,
  AboutExperience,
  AboutPhilosophy,
  WhyWorkWith,
} from '@/types/about';

/**
 * About-page copy — blueprint sections 2.1, 9.4 and Phase 11.
 *
 * Every heading, paragraph and entry is derived only from the facts stated in
 * the DOCX biography. No education, career dates, certifications or statistics
 * beyond "over six years" are included (M-09). The philosophy quote is the
 * DOCX-suggested wording and stays marked for owner confirmation (Q-05).
 */
export const aboutHero = {
  eyebrow: 'ABOUT RE-DEFINE',
  name: 'Mehnaz Majeed',
  role: 'Organizational Growth Catalyst & L&D Strategist',
  statement: 'Bridging the Gap Between Digital Transformation and Human Capability.',
  lead: 'I help organizations navigate complex change, upskill their workforce, and build resilient team cultures that drive sustainable growth.',
  photo: {
    src: '/images/trainers/mehnaz-majeed.webp',
    alt: 'Mehnaz Majeed',
    isPlaceholder: true,
  },
} as const;

export const aboutIntro = {
  eyebrow: 'Introduction',
  title: 'About Mehnaz Majeed',
  paragraphs: [
    'Welcome! I am Mehnaz Majeed, an organizational growth catalyst and Learning & Development (L&D) strategist based in Karachi, Pakistan. With over six years of dedicated experience across corporate training, workforce upskilling, and large-scale digital transformation, I partner with businesses to unlock the true potential of their greatest asset: their people.',
    'My career is built on the belief that successful business transformation is deeply rooted in human psychology and effective adaptation. Most recently, I have served as an Organizational Change Management (OCM) Training Specialist, driving end-to-end training readiness for high-stakes global SAP implementations at Reckitt. Prior to this, my work with the Pakistan Society for Training and Development (PSTD) allowed me to manage corporate open-enrollment programs and design high-impact commercial training pipelines, earning me an Outstanding Performance Certificate for excellence in L&D execution.',
    'I hold a deep fascination with psychometrics and structural organizational development. Whether managing multi-layered training projects, establishing people-engagement frameworks that boost mental well-being, or consulting on leadership development, I focus on delivering metrics-driven, highly interactive learning experiences.',
    'Through my consultancy, I bring this enterprise-level expertise directly to your business, helping you manage change seamlessly and build an agile, future-ready workforce.',
  ],
} as const;

export const aboutExperiences: AboutExperience[] = [
  {
    id: 'ocm-reckitt',
    title: 'Organizational Change Management (OCM) Training Specialist',
    organization: 'Reckitt',
    scope: 'Drove end-to-end training readiness for high-stakes global SAP implementations.',
    ocm: true,
  },
  {
    id: 'corporate-training-pstd',
    title: 'Corporate Training',
    organization: 'Pakistan Society for Training and Development (PSTD)',
    scope:
      'Managed corporate open-enrollment programs and designed commercial training pipelines, earning an Outstanding Performance Certificate for excellence in L&D execution.',
    ocm: false,
  },
];

export const aboutExperience = {
  eyebrow: 'Career',
  title: 'Professional Experience',
  lead: 'Roles across organizational change management, corporate training and commercial training pipeline design.',
} as const;

export const aboutExpertise = {
  eyebrow: 'Core Expertise',
  title: 'Four Areas of Expertise',
  lead: 'Four connected areas of expertise that support organizations before, during and after change.',
} as const;

export const careerAchievements: AboutAchievement[] = [
  {
    id: 'outstanding-performance-certificate',
    title: 'Outstanding Performance Certificate',
    detail:
      'Awarded by the Pakistan Society for Training and Development (PSTD) for excellence in L&D execution.',
  },
];

export const aboutAchievements = {
  eyebrow: 'Career Achievements',
  title: 'Career Achievements',
  lead: 'Recognitions earned for excellence in learning and development execution.',
} as const;

export const aboutPhilosophySection = {
  eyebrow: 'Philosophy',
  title: 'Professional Philosophy',
} as const;

export const aboutPhilosophy: AboutPhilosophy = {
  quote:
    "Transformation isn't about updating systems; it's about preparing the people who run them. I ensure your team is ready for day one and every day after.",
};

// TODO(CONTENT): owner to confirm the suggested professional philosophy quote (open question Q-05).

export const whyWorkWithPoints: WhyWorkWith[] = [
  {
    id: 'human-perspective',
    title: 'Human Psychology First',
    description:
      'Successful business transformation is deeply rooted in human psychology and effective adaptation, not only in updated systems.',
  },
  {
    id: 'enterprise-expertise',
    title: 'Enterprise-Level Expertise',
    description:
      "Enterprise-level expertise in change management, corporate training and L&D delivery is brought directly to the client's organization.",
  },
  {
    id: 'global-localized',
    title: 'Global Standards, Local Adaptability',
    description:
      'Offerings are structured to showcase global standards with localized adaptability for Pakistani corporates and international clients.',
  },
];

export const whyWorkWith = {
  eyebrow: 'Why Work With Us',
  title: 'Why Work With RE-DEFINE',
  lead: 'A partner approach grounded in deep human capability, enterprise-level delivery and measurable outcomes.',
} as const;
