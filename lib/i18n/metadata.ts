import type { Metadata } from 'next';
import { siteConfig } from '@/data/config/site.settings';
import {
  locales,
  localizedPath,
  type Locale,
} from './config';

export function buildStoreMetadata({
  locale,
  path,
  title,
  description,
}: {
  locale: Locale;
  path: string;
  title: Metadata['title'];
  description: string;
}): Metadata {
  const canonical = localizedPath(locale, path);
  const languages = Object.fromEntries(
    locales.map((item) => [item, localizedPath(item, path)]),
  );
  const ogLocale =
    locale === 'ar' ? 'ar_DZ' : locale === 'en' ? 'en_DZ' : 'fr_DZ';

  return {
    title,
    description,
    alternates: {
      canonical,
      languages: {
        ...languages,
        'x-default': localizedPath('fr', path),
      },
    },
    openGraph: {
      title: typeof title === 'string' ? title : siteConfig.title,
      description,
      url: canonical,
      locale: ogLocale,
      type: 'website',
    },
  };
}
