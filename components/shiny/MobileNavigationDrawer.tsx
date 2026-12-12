'use client';

import { X } from 'lucide-react';
import { ThemeSwitch } from '@/components/shared/ThemeSwitch';
import type { CategoryNode } from '@/data/shiny/types';
import { categoryNavLabel, isOthersCategorySlug } from '@/lib/categories';
import { DrawerShell } from './DrawerShell';
import { BrandWordmark } from './BrandWordmark';
import { LanguageSwitcher } from './LanguageSwitcher';
import { LocaleLink } from './LocaleLink';
import { useI18n } from './I18nProvider';

export function MobileNavigationDrawer({
  open,
  onClose,
  categories,
  onInfo,
}: {
  open: boolean;
  onClose: () => void;
  categories: CategoryNode[];
  onInfo: (infoId: string) => void;
}) {
  const { dict, locale } = useI18n();

  const categoryLinks: { slug: string; name: string }[] = [];
  const collectCategories = (nodes: CategoryNode[], parentName?: string) => {
    for (const node of nodes) {
      const name =
        locale === 'ar' && isOthersCategorySlug(node.slug) ? 'أخرى' : node.name;
      categoryLinks.push({
        slug: node.slug,
        name: categoryNavLabel(name, node.slug, parentName),
      });
      collectCategories(node.children, name);
    }
  };
  collectCategories(categories);

  const primaryLinks = [
    { label: dict.nav.home, href: '/store' },
    { label: dict.nav.catalog, href: '/store/collections' },
    { label: dict.nav.about, href: '/store#about' },
    { label: dict.nav.delivery, href: '/store#delivery' },
  ];

  const informationLinks = dict.info.sections.map((section) => ({
    label: section.label,
    id: section.id,
  }));

  return (
    <DrawerShell
      open={open}
      onClose={onClose}
      side="left"
      title={dict.nav.mobileNavigation}
      widthClass="w-[90vw] max-w-sm"
    >
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-warm-200 px-5 dark:border-warm-800">
        <LocaleLink
          href="/store"
          onClick={onClose}
          aria-label={dict.nav.homeAria}
        >
          <BrandWordmark className="text-2xl" />
        </LocaleLink>
        <div className="flex items-center gap-1">
          <LanguageSwitcher onLanguageChange={onClose} />
          <ThemeSwitch />
          <button
            type="button"
            onClick={onClose}
            aria-label={dict.nav.closeNavigation}
            className="inline-flex h-9 w-9 items-center justify-center text-warm-600 transition-colors hover:text-primary-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 dark:text-warm-300 dark:hover:text-primary-300"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-6">
        <nav aria-label={dict.nav.mobileNavigation} className="space-y-1">
          {primaryLinks.map((link) => (
            <LocaleLink
              key={link.href}
              href={link.href}
              onClick={onClose}
              className="flex min-h-11 w-full items-center text-start font-display text-xl font-medium transition-colors hover:text-primary-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 dark:hover:text-primary-300"
            >
              {link.label}
            </LocaleLink>
          ))}
        </nav>

        <div className="mt-6 border-t border-warm-200 pt-6 dark:border-warm-800">
          <p className="mb-3 text-[0.625rem] uppercase tracking-[0.18em] text-warm-500 dark:text-warm-400">
            {dict.nav.shopByCategory}
          </p>
          <div className="grid grid-cols-2 gap-2">
            {categoryLinks.map((category) => (
              <LocaleLink
                key={category.slug}
                href={`/store/collections/${category.slug}`}
                onClick={onClose}
                className="border border-warm-300 px-3 py-2 text-start text-xs uppercase tracking-[0.1em] text-warm-700 transition-colors hover:border-primary-500 hover:text-primary-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 dark:border-warm-700 dark:text-warm-200 dark:hover:border-primary-400 dark:hover:text-primary-300"
              >
                {category.name}
              </LocaleLink>
            ))}
          </div>
        </div>

        <div className="mt-6 border-t border-warm-200 pt-6 dark:border-warm-800">
          <p className="mb-3 text-[0.625rem] uppercase tracking-[0.18em] text-warm-500 dark:text-warm-400">
            {dict.nav.clientCare}
          </p>
          <div className="space-y-1">
            {informationLinks.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => {
                  onClose();
                  onInfo(link.id);
                }}
                className="flex min-h-9 w-full items-center text-start text-xs uppercase tracking-[0.08em] text-warm-600 transition-colors hover:text-primary-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 dark:text-warm-300 dark:hover:text-primary-300"
              >
                {link.label}
              </button>
            ))}
          </div>
        </div>

        <p className="mt-8 border-t border-warm-200 pt-6 text-xs leading-6 text-warm-500 dark:border-warm-800 dark:text-warm-400">
          {dict.footer.description}
        </p>
      </div>
    </DrawerShell>
  );
}
