import { describe, expect, it } from 'vitest';
import { aboutMetadata, homeMetadata, organizationJsonLd, personJsonLd } from './seo';

describe('home metadata', () => {
  it('exports an absolute home title without a duplicate brand suffix', () => {
    expect(homeMetadata.title).toEqual({
      absolute: 'RE-DEFINE — Performance Through Reinvention',
    });
  });

  it('exports a description within the search-preview limit', () => {
    expect(homeMetadata.description).toBeTruthy();
    expect(String(homeMetadata.description).length).toBeLessThanOrEqual(160);
  });

  it('sets canonical, Open Graph and Twitter metadata', () => {
    expect(homeMetadata.alternates?.canonical).toBe('/');

    expect(homeMetadata.openGraph?.title).toBe('RE-DEFINE — Performance Through Reinvention');
    expect(homeMetadata.openGraph?.description).toBeTruthy();
    expect(homeMetadata.openGraph?.url).toBe('/');
    expect(homeMetadata.openGraph?.siteName).toBe('RE-DEFINE');

    expect(homeMetadata.twitter?.title).toBe('RE-DEFINE — Performance Through Reinvention');
  });
});

describe('organization JSON-LD', () => {
  it('exposes only the confirmed organization facts', () => {
    const organization = organizationJsonLd();

    expect(organization['@context']).toBe('https://schema.org');
    expect(organization['@type']).toBe('Organization');
    expect(organization.name).toBe('RE-DEFINE');
    expect(organization.url).toBe('http://localhost:3000/');
    expect(organization.logo).toBe('http://localhost:3000/images/branding/logo-full.png');
    expect(organization.address).toEqual({
      '@type': 'PostalAddress',
      addressLocality: 'Karachi',
      addressCountry: 'PK',
    });
  });

  it('never invents contact details such as phone numbers', () => {
    const organization = organizationJsonLd();

    expect(organization).not.toHaveProperty('telephone');
    expect(organization).not.toHaveProperty('streetAddress');
  });
});

describe('about metadata', () => {
  it('exports an absolute about title without a duplicate brand suffix', () => {
    expect(aboutMetadata.title).toEqual({
      absolute: 'About RE-DEFINE — Performance Through Reinvention',
    });
  });

  it('exports a description within the search-preview limit', () => {
    expect(aboutMetadata.description).toBeTruthy();
    expect(String(aboutMetadata.description).length).toBeLessThanOrEqual(160);
  });

  it('sets canonical, Open Graph and Twitter metadata for the about page', () => {
    expect(aboutMetadata.alternates?.canonical).toBe('/about');

    expect(aboutMetadata.openGraph?.title).toBe(
      'About RE-DEFINE — Performance Through Reinvention',
    );
    expect(aboutMetadata.openGraph?.description).toBeTruthy();
    expect(aboutMetadata.openGraph?.url).toBe('/about');
    expect(aboutMetadata.openGraph?.siteName).toBe('RE-DEFINE');

    expect(aboutMetadata.twitter?.title).toBe('About RE-DEFINE — Performance Through Reinvention');
    expect(aboutMetadata.twitter).toMatchObject({ card: 'summary' });
  });
});

describe('person JSON-LD', () => {
  it('exposes only the confirmed person facts', () => {
    const person = personJsonLd();

    expect(person['@context']).toBe('https://schema.org');
    expect(person['@type']).toBe('Person');
    expect(person.name).toBe('Mehnaz Majeed');
    expect(person.jobTitle).toBe('Organizational Growth Catalyst & L&D Strategist');
    expect(person.url).toBe('http://localhost:3000/about');
    expect(person.address).toEqual({
      '@type': 'PostalAddress',
      addressLocality: 'Karachi',
      addressCountry: 'PK',
    });
  });

  it('never invents personal details such as social profiles', () => {
    const person = personJsonLd();

    expect(person).not.toHaveProperty('sameAs');
    expect(person).not.toHaveProperty('birthDate');
    expect(person).not.toHaveProperty('telephone');
  });
});
