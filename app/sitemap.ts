import type { MetadataRoute } from 'next';
import { siteConfig } from '@/data/config/site.settings';
import { locales, localizedPath } from '@/lib/i18n/config';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteConfig.siteUrl.replace(/\/$/, '');
  const routes = ['/store', '/store/collections', '/store/cart', '/store/checkout'];

  return routes.flatMap((route) => {
    const languages = Object.fromEntries(
      locales.map((locale) => [locale, `${base}${localizedPath(locale, route)}`]),
    );

    return locales.map((locale) => ({
      url: `${base}${localizedPath(locale, route)}`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: route === '/store' ? 1 : 0.7,
      alternates: {
        languages: {
          ...languages,
          'x-default': `${base}${localizedPath('fr', route)}`,
        },
      },
    }));
  });
}
