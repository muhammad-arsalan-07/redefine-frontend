import { describe, expect, it } from 'vitest';
import { headerActions, headerNav, mainNav, registerLinks } from './navigation';

describe('public header navigation data', () => {
  it('has exactly the five center links in order', () => {
    expect(headerNav).toEqual([
      { label: 'Home', href: '/' },
      { label: 'About', href: '/about' },
      { label: 'Programs', href: '/programs' },
      { label: 'Contact', href: '/contact' },
      { label: 'Calendar', href: '/calendar' },
    ]);
    expect(headerNav.some((link) => link.label === 'Register')).toBe(false);
  });

  it('has the two header actions in order with the correct destinations', () => {
    expect(headerActions).toEqual([
      { label: 'Institute Login', href: '/institute/login', variant: 'outline' },
      { label: 'Register', href: '/register/institute', variant: 'primary' },
    ]);
  });

  it('leaves the footer navigation data unchanged', () => {
    expect(mainNav).toEqual([
      { label: 'Home', href: '/' },
      { label: 'About', href: '/about' },
      { label: 'Programs', href: '/programs' },
      { label: 'Contact', href: '/contact' },
    ]);
    expect(registerLinks).toEqual([
      { label: 'Register as Trainer', href: '/register/trainer' },
      { label: 'Register as Institute', href: '/register/institute' },
      { label: 'Institute Login', href: '/institute/login' },
    ]);
  });
});
