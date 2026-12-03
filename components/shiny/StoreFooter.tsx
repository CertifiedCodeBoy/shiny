'use client';

import { footerColumns } from '@/data/shiny/collections';
import type { CategoryNode } from '@/data/shiny/types';
import { categoryNavLabel } from '@/lib/categories';
import { BrandWordmark } from './BrandWordmark';
import { LanguageSwitcher } from './LanguageSwitcher';
import { LocaleLink } from './LocaleLink';
import { useI18n } from './I18nProvider';

export function StoreFooter({
  categories,
  onInfo,
}: {
  categories: CategoryNode[];
  onInfo: (infoId: string) => void;
}) {
  const { dict } = useI18n();
  const categoryLinks: { slug: string; name: string }[] = [];
  const collectCategories = (nodes: CategoryNode[], parentName?: string) => {
    for (const node of nodes) {
      categoryLinks.push({
        slug: node.slug,
        name: categoryNavLabel(node.name, node.slug, parentName),
      });
      collectCategories(node.children, node.name);
    }
  };
  collectCategories(categories);
  const infoColumns = footerColumns.filter(
    (column) => column.title !== 'Catalog',
  );

  return (
    <footer className="border-t border-warm-200 bg-warm-100 transition-colors dark:border-warm-800 dark:bg-warm-900">
      <div className="mx-auto w-full max-w-[1600px] px-4 py-12 sm:px-6 sm:py-14 lg:px-8 xl:px-12">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <LocaleLink
              href="/store"
              aria-label={dict.nav.homeAria}
              className="inline-block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400"
            >
              <BrandWordmark className="text-4xl" />
            </LocaleLink>
            <p className="mt-3 max-w-xs text-sm leading-6 text-warm-600 dark:text-warm-300">
              {dict.footer.tagline} {dict.footer.description}
            </p>
            <p className="mt-6 text-xs text-warm-500 dark:text-warm-400">
              © {new Date().getFullYear()} SHINY. {dict.footer.rights}
            </p>
          </div>

          <div>
            <h2 className="text-[0.6875rem] font-medium uppercase tracking-[0.16em] text-warm-900 dark:text-warm-100">
              {dict.footer.titles['Catalog'] ?? 'Catalogue'}
            </h2>
            <ul className="mt-4 space-y-2.5">
              <li>
                <LocaleLink
                  href="/store/collections"
                  className="text-start text-sm text-warm-600 transition-colors hover:text-primary-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 dark:text-warm-300 dark:hover:text-primary-300"
                >
                  {dict.nav.catalog}
                </LocaleLink>
              </li>
              {categoryLinks.map((category) => (
                <li key={category.slug}>
                  <LocaleLink
                    href={`/store/collections/${category.slug}`}
                    className="text-start text-sm text-warm-600 transition-colors hover:text-primary-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 dark:text-warm-300 dark:hover:text-primary-300"
                  >
                    {category.name}
                  </LocaleLink>
                </li>
              ))}
            </ul>
          </div>

          {infoColumns.map((column) => (
            <div key={column.title}>
              <h2 className="text-[0.6875rem] font-medium uppercase tracking-[0.16em] text-warm-900 dark:text-warm-100">
                {dict.footer.titles[column.title] ?? column.title}
              </h2>
              <ul className="mt-4 space-y-2.5">
                {column.links.map((link) => {
                  if (link.info) {
                    return (
                      <li key={`${column.title}-${link.label}`}>
                        <button
                          type="button"
                          onClick={() => onInfo(link.info as string)}
                          className="text-start text-sm text-warm-600 transition-colors hover:text-primary-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 dark:text-warm-300 dark:hover:text-primary-300"
                        >
                          {dict.footer.labels[link.label] ?? link.label}
                        </button>
                      </li>
                    );
                  }

                  const href = link.category
                    ? `/store/collections/${link.category.toLowerCase()}`
                    : (link.href ?? '/store/collections');

                  return (
                    <li key={`${column.title}-${link.label}`}>
                      <LocaleLink
                        href={href}
                        className="text-start text-sm text-warm-600 transition-colors hover:text-primary-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 dark:text-warm-300 dark:hover:text-primary-300"
                      >
                        {dict.footer.labels[link.label] ?? link.label}
                      </LocaleLink>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-warm-200 pt-6 text-xs text-warm-500 dark:border-warm-800 dark:text-warm-400 sm:flex-row sm:items-center sm:justify-between">
          <span>{dict.footer.deliveryNote}</span>
          <LanguageSwitcher placement="top" />
        </div>
      </div>
    </footer>
  );
}
