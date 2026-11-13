export const locales = ['fr', 'en', 'ar'] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'fr';

export const localeLabels: Record<Locale, string> = {
  fr: 'Français',
  en: 'English',
  ar: 'العربية',
};

export const localeCodes: Record<Locale, string> = {
  fr: 'FR',
  en: 'EN',
  ar: 'AR',
};

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && locales.includes(value as Locale);
}

export function getDirection(locale: Locale) {
  return locale === 'ar' ? 'rtl' : 'ltr';
}

export function stripLocalePrefix(pathname: string) {
  const match = pathname.match(/^(\/[^?#]*)?([?#].*)?$/);
  const pathPart = match?.[1] ?? pathname;
  const suffix = match?.[2] ?? '';
  const segments = pathPart.split('/');

  if (isLocale(segments[1])) {
    segments.splice(1, 1);
  }

  const clean = `/${segments.filter(Boolean).join('/')}`;
  return `${clean === '/' ? '/' : clean}${suffix}`;
}

export function localizedPath(locale: Locale, href: string) {
  if (!href.startsWith('/') || href.startsWith('//')) {
    return href;
  }

  const clean = stripLocalePrefix(href);
  const match = clean.match(/^(\/[^?#]*)?([?#].*)?$/);
  const pathPart = match?.[1] ?? clean;
  const suffix = match?.[2] ?? '';

  if (locale === defaultLocale) {
    return `${pathPart}${suffix}`;
  }

  const prefixed = pathPart === '/' ? `/${locale}` : `/${locale}${pathPart}`;
  return `${prefixed}${suffix}`;
}
