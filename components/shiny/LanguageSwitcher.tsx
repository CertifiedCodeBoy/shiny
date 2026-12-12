'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useRef } from 'react';
import { Check, ChevronDown, Globe2 } from 'lucide-react';
import {
  localeCodes,
  localeLabels,
  locales,
  localizedPath,
} from '@/lib/i18n/config';
import { cn } from '@/lib/utils';
import { iconButton } from '@/lib/shiny';
import { useI18n } from './I18nProvider';

export function LanguageSwitcher({
  className,
  placement = 'bottom',
  mode = 'url',
  cookieName = 'shiny_admin_locale',
  onLanguageChange,
}: {
  className?: string;
  placement?: 'bottom' | 'top';
  mode?: 'url' | 'cookie';
  cookieName?: string;
  onLanguageChange?: () => void;
}) {
  const { locale, dict } = useI18n();
  const pathname = usePathname();
  const router = useRouter();
  const detailsRef = useRef<HTMLDetailsElement>(null);

  const close = () => {
    detailsRef.current?.removeAttribute('open');
  };

  const selectCookieLocale = (option: (typeof locales)[number]) => {
    document.cookie = `${cookieName}=${option}; path=/; max-age=31536000; samesite=lax`;
    close();
    router.refresh();
  };

  return (
    <details ref={detailsRef} className={cn('relative', className)}>
      <summary
        aria-label={dict.language.switchTo}
        title={dict.language.switchTo}
        className={cn(
          iconButton,
          'w-auto cursor-pointer list-none gap-1 px-2 [&::-webkit-details-marker]:hidden',
        )}
      >
        <Globe2 className="h-4 w-4" aria-hidden="true" />
        <span className="text-[0.625rem] font-medium tracking-[0.08em]">
          {localeCodes[locale]}
        </span>
        <ChevronDown className="h-3 w-3" aria-hidden="true" />
      </summary>

      <div
        className={cn(
          'absolute end-0 z-50 min-w-44 border border-warm-200 bg-warm-50 py-1 shadow-xl dark:border-warm-800 dark:bg-warm-900',
          placement === 'top' ? 'bottom-full mb-2' : 'top-full mt-2',
        )}
      >
        <p className="px-3 py-2 text-[0.625rem] uppercase tracking-[0.16em] text-warm-500 dark:text-warm-400">
          {dict.language.label}
        </p>
        {locales.map((option) => {
          const active = option === locale;
          const itemClassName = cn(
            'flex items-center justify-between gap-3 px-3 py-2 text-sm transition-colors hover:bg-warm-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary-400 dark:hover:bg-warm-800',
            active
              ? 'text-primary-600 dark:text-primary-300'
              : 'text-warm-700 dark:text-warm-200',
          );
          const content = (
            <>
              <span>{localeLabels[option]}</span>
              {active ? (
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              ) : null}
            </>
          );

          if (mode === 'cookie') {
            return (
              <button
                key={option}
                type="button"
                onClick={() => selectCookieLocale(option)}
                lang={option}
                className={cn(itemClassName, 'w-full text-start')}
              >
                {content}
              </button>
            );
          }

          return (
            <Link
              key={option}
              href={localizedPath(option, pathname)}
              onClick={() => {
                document.cookie = `shiny_locale=${option}; path=/; max-age=31536000; samesite=lax`;
                close();
                if (option !== locale) onLanguageChange?.();
              }}
              hrefLang={option}
              className={itemClassName}
            >
              {content}
            </Link>
          );
        })}
      </div>
    </details>
  );
}
