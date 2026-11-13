import { headers } from 'next/headers';
import type { Locale } from './config';
import { defaultLocale, isLocale } from './config';
import { getDictionary } from './dictionaries';

export async function getRequestLocale(): Promise<Locale> {
  const requestHeaders = await headers();
  const value = requestHeaders.get('x-shiny-locale');

  return isLocale(value) ? value : defaultLocale;
}

export async function getRequestI18n() {
  const locale = await getRequestLocale();

  return {
    locale,
    dict: getDictionary(locale),
  };
}
