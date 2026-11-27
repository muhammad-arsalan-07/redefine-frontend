export interface NavLink {
  label: string;
  href: string;
}

export interface ActionLink extends NavLink {
  variant: 'outline' | 'primary';
}

/** Primary public navigation — blueprint section 8.3. */
export const mainNav: NavLink[] = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Programs', href: '/programs' },
  { label: 'Contact', href: '/contact' },
];

/** Header links shown in the desktop navbar and mobile slide-over. */
export const headerNav: NavLink[] = [...mainNav, { label: 'Calendar', href: '/calendar' }];

/** Header actions ordered left to right on desktop and stacked in the mobile menu. */
export const headerActions: ActionLink[] = [
  { label: 'Institute Login', href: '/institute/login', variant: 'outline' },
  { label: 'Register', href: '/register/institute', variant: 'primary' },
];

/** Registration paths retained for the footer and other existing consumers. */
export const registerLinks: NavLink[] = [
  { label: 'Register as Trainer', href: '/register/trainer' },
  { label: 'Register as Institute', href: '/register/institute' },
  { label: 'Institute Login', href: '/institute/login' },
];

export const legalLinks: NavLink[] = [
  { label: 'Privacy Policy', href: '/privacy-policy' },
  { label: 'Terms', href: '/terms' },
];
