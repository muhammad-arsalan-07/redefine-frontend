import type { MetadataRoute } from 'next';
import { siteConfig } from '@/config/site';
import { fetchPublicProgramSlugs } from '@/lib/api/public-programs.server';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = siteConfig.url.replace(/\/$/, '');
  const staticRoutes = [
    '/',
    '/about',
    '/programs',
    '/calendar',
    '/contact',
    '/register/trainer',
    '/register/institute',
    '/privacy-policy',
    '/terms',
  ];

  let programRoutes: string[] = [];
  try {
    const slugs = await fetchPublicProgramSlugs();
    programRoutes = slugs.map((slug) => `/programs/${slug}`);
  } catch {
    programRoutes = [];
  }

  return [...staticRoutes, ...programRoutes].map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: new Date(),
    changeFrequency: 'weekly',
    priority: path === '/' ? 1 : path.startsWith('/programs/') ? 0.7 : 0.8,
  }));
}
