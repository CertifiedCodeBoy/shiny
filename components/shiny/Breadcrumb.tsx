'use client';

import { ChevronRight } from 'lucide-react';
import { LocaleLink } from './LocaleLink';
import { useI18n } from './I18nProvider';

export type BreadcrumbItem = {
  label: string;
  href?: string;
};

export function Breadcrumb({ items }: { items: BreadcrumbItem[] }) {
  const { dict } = useI18n();

  return (
    <nav aria-label={dict.nav.breadcrumb} className="flex flex-wrap items-center gap-2">
      {items.map((item, index) => {
        const isLast = index === items.length - 1;

        return (
          <span
            key={`${item.label}-${index}`}
            className="inline-flex items-center gap-2"
          >
            {index > 0 ? (
              <ChevronRight
                className="h-3 w-3 text-warm-400 rtl:rotate-180 dark:text-warm-500"
                aria-hidden="true"
              />
            ) : null}
            {isLast || !item.href ? (
              <span
                className="text-xs text-warm-500 dark:text-warm-400"
                aria-current={isLast ? 'page' : undefined}
              >
                {item.label}
              </span>
            ) : (
              <LocaleLink
                href={item.href}
                className="text-xs text-warm-500 transition-colors hover:text-primary-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 dark:text-warm-400 dark:hover:text-primary-300"
              >
                {item.label}
              </LocaleLink>
            )}
          </span>
        );
      })}
    </nav>
  );
}
