'use client';

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
} from 'react';
import {
  getDirection,
  localizedPath,
  type Locale,
} from '@/lib/i18n/config';
import {
  getDictionary,
  type Dictionary,
} from '@/lib/i18n/dictionaries';

type I18nContextValue = {
  locale: Locale;
  dict: Dictionary;
  dir: 'ltr' | 'rtl';
  href: (path: string) => string;
};

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({
  locale,
  children,
}: {
  locale: Locale;
  children: React.ReactNode;
}) {
  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      dict: getDictionary(locale),
      dir: getDirection(locale),
      href: (path: string) => localizedPath(locale, path),
    }),
    [locale],
  );

  useEffect(() => {
    const root = document.documentElement;
    root.lang = locale;
    root.dir = getDirection(locale);
  }, [locale]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const context = useContext(I18nContext);

  if (!context) {
    throw new Error('useI18n must be used inside I18nProvider');
  }

  return context;
}
