'use client';

import { Menu, Search, ShoppingBag } from 'lucide-react';
import type { CategoryNode } from '@/data/shiny/types';
import { ThemeSwitch } from '@/components/shared/ThemeSwitch';
import { useCart } from './CartContext';
import { BrandWordmark } from './BrandWordmark';
import { LanguageSwitcher } from './LanguageSwitcher';
import { LocaleLink } from './LocaleLink';
import { useI18n } from './I18nProvider';
import { iconButton } from '@/lib/shiny';
import { cn } from '@/lib/utils';
import { isOthersCategorySlug } from '@/lib/categories';

export function StoreHeader({
  categories,
  onSearch,
  onOpenMobileNav,
}: {
  categories: CategoryNode[];
  onSearch: () => void;
  onOpenMobileNav: () => void;
}) {
  const { dict, locale } = useI18n();
  const { itemCount, openCart } = useCart();

  const navItems = [
    ...categories.map((category) => ({
      label:
        locale === 'ar' && isOthersCategorySlug(category.slug)
          ? 'أخرى'
          : category.name,
      href: `/store/collections/${category.slug}`,
    })),
    { label: dict.nav.about, href: '/store#about' },
    { label: dict.nav.delivery, href: '/store#delivery' },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-warm-200/70 bg-warm-50/95 backdrop-blur transition-colors dark:border-warm-800 dark:bg-warm-950/95">
      <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-8 xl:px-12">
        <div className="relative flex h-16 items-center justify-between sm:h-20">
          <div className="flex flex-1 items-center gap-2">
            <button
              type="button"
              onClick={onOpenMobileNav}
              aria-label={dict.nav.openMenu}
              className={cn(iconButton, 'lg:hidden')}
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <nav
              aria-label={dict.nav.primaryNavigation}
              className="hidden items-center gap-7 lg:flex"
            >
              {navItems.map((item) => (
                <LocaleLink
                  key={item.href}
                  href={item.href}
                  className="text-[0.6875rem] uppercase tracking-[0.14em] text-warm-600 transition-colors hover:text-primary-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 dark:text-warm-300 dark:hover:text-primary-300"
                >
                  {item.label}
                </LocaleLink>
              ))}
            </nav>
          </div>

          <LocaleLink
            href="/store"
            aria-label={dict.nav.homeAria}
            className="absolute left-1/2 -translate-x-1/2 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400"
          >
            <BrandWordmark className="text-3xl sm:text-4xl" />
          </LocaleLink>

          <div className="flex flex-1 items-center justify-end gap-1 sm:gap-2">
            <LanguageSwitcher className="hidden sm:block" />
            <ThemeSwitch />
            <button
              type="button"
              onClick={onSearch}
              aria-label={dict.nav.searchJewellery}
              className={iconButton}
            >
              <Search className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={openCart}
              aria-label={`${dict.nav.shoppingBag}, ${itemCount} ${dict.nav.items}`}
              className={cn(iconButton, 'relative')}
            >
              <ShoppingBag className="h-5 w-5" aria-hidden="true" />
              {itemCount > 0 ? (
                <span className="absolute end-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary-500 px-1 text-[0.625rem] font-medium leading-none text-white dark:bg-primary-400 dark:text-warm-950">
                  {itemCount}
                </span>
              ) : null}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
