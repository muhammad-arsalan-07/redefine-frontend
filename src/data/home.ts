/**
 * Copy for the shared CTA banner — CR-01.
 *
 * The banner is no longer part of the homepage, but the About page still renders
 * it (`src/app/(public)/about/page.tsx`), so its copy stays here. Every other
 * homepage section now keeps its copy in the section-specific data file.
 */
export const homeCopy = {
  cta: {
    eyebrow: 'Start a Conversation',
    title: 'Ready to Build Capability That Lasts?',
    body: 'Tell us about your goals, your team and the change you are navigating. We will help you identify the right next step.',
    primary: { label: 'Get in Touch', href: '/contact' },
    secondary: { label: 'Register as Institute', href: '/register/institute' },
  },
} as const;
