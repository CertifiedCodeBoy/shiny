'use client';

import { useMemo, useState } from 'react';
import type { Product } from '@/data/shiny/types';
import { cn } from '@/lib/utils';
import { Breadcrumb } from './Breadcrumb';
import { ProductCard } from './ProductCard';
import { LocaleLink } from './LocaleLink';
import { useI18n } from './I18nProvider';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'name';
type CategoryLink = { slug: string; name: string };

export function CatalogView({
  products,
  category,
  categorySlug,
  categoryPath,
  categories,
  subcategories,
  subcategoryParent,
}: {
  products: Product[];
  category: string;
  categorySlug: string;
  categoryPath: CategoryLink[];
  categories: CategoryLink[];
  subcategories: CategoryLink[];
  subcategoryParent?: CategoryLink;
}) {
  const { dict } = useI18n();
  const [sort, setSort] = useState<SortOption>('featured');

  const filtered = useMemo(() => {
    const base = categorySlug
      ? products.filter((product) =>
          product.categoryPath.some((item) => item.slug === categorySlug),
        )
      : products;

    switch (sort) {
      case 'price-asc':
        return [...base].sort((a, b) => a.price - b.price);
      case 'price-desc':
        return [...base].sort((a, b) => b.price - a.price);
      case 'name':
        return [...base].sort((a, b) => a.name.localeCompare(b.name));
      default:
        return base;
    }
  }, [products, categorySlug, sort]);

  const description =
    dict.catalog.descriptions[category] ?? dict.catalog.descriptionFallback;

  const linkClass = (active: boolean) =>
    cn(
      'inline-flex h-9 items-center border px-4 text-[0.6875rem] uppercase tracking-[0.1em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400',
      active
        ? 'border-primary-500 bg-primary-500 text-white dark:border-primary-400 dark:bg-primary-400 dark:text-warm-950'
        : 'border-warm-300 text-warm-600 hover:border-warm-700 dark:border-warm-700 dark:text-warm-300 dark:hover:border-warm-400',
    );

  return (
    <div className="mx-auto w-full max-w-[1600px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14 xl:px-12">
      <Breadcrumb
        items={[
          { label: dict.nav.home, href: '/store' },
          {
            label: dict.nav.catalog,
            href: categorySlug ? '/store/collections' : undefined,
          },
          ...categoryPath.slice(0, -1).map((item) => ({
            label: item.name,
            href: `/store/collections/${item.slug}`,
          })),
          ...(categorySlug ? [{ label: category }] : []),
        ]}
      />

      <div className="mx-auto mt-6 max-w-2xl text-center">
        <h1 className="font-display text-4xl font-medium tracking-[-0.02em] sm:text-5xl">
          {categorySlug ? category : dict.meta.collectionsTitle}
        </h1>
        <p className="mt-4 text-sm leading-7 text-warm-600 dark:text-warm-300">
          {description}
        </p>
      </div>

      <div className="mt-9 border-y border-warm-200 py-4 dark:border-warm-800">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <LocaleLink
              href="/store/collections"
              aria-current={!categorySlug ? 'page' : undefined}
              className={linkClass(!categorySlug)}
            >
              {dict.catalog.all}
            </LocaleLink>
            {categories.map((item) => (
              <LocaleLink
                key={item.slug}
                href={`/store/collections/${item.slug}`}
                aria-current={
                  categoryPath[0]?.slug === item.slug ? 'page' : undefined
                }
                className={linkClass(categoryPath[0]?.slug === item.slug)}
              >
                {item.name}
              </LocaleLink>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <span className="text-[0.6875rem] uppercase tracking-[0.12em] text-warm-500 dark:text-warm-400">
              {filtered.length} {dict.catalog.pieces}
            </span>
            <label className="flex items-center gap-2 text-[0.6875rem] uppercase tracking-[0.12em] text-warm-500 dark:text-warm-400">
              {dict.catalog.sortBy}
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value as SortOption)}
                className="h-9 border border-warm-300 bg-transparent px-2 text-xs normal-case tracking-normal text-warm-700 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 dark:border-warm-700 dark:text-warm-200"
              >
                <option value="featured">{dict.catalog.featured}</option>
                <option value="price-asc">{dict.catalog.priceAsc}</option>
                <option value="price-desc">{dict.catalog.priceDesc}</option>
                <option value="name">{dict.catalog.name}</option>
              </select>
            </label>
          </div>
        </div>

        {subcategories.length > 0 && subcategoryParent ? (
          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-warm-200 pt-3 dark:border-warm-800">
            <LocaleLink
              href={`/store/collections/${subcategoryParent.slug}`}
              aria-current={
                categorySlug === subcategoryParent.slug ? 'page' : undefined
              }
              className={linkClass(categorySlug === subcategoryParent.slug)}
            >
              {dict.catalog.all} {subcategoryParent.name}
            </LocaleLink>
            {subcategories.map((item) => (
              <LocaleLink
                key={item.slug}
                href={`/store/collections/${item.slug}`}
                aria-current={categorySlug === item.slug ? 'page' : undefined}
                className={linkClass(categorySlug === item.slug)}
              >
                {item.name}
              </LocaleLink>
            ))}
          </div>
        ) : null}
      </div>

      {filtered.length > 0 ? (
        <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-9 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-4 lg:gap-x-5">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <p className="mt-10 text-sm text-warm-600 dark:text-warm-300">
          {dict.catalog.noPieces}{' '}
          <LocaleLink
            href="/store/collections"
            className="text-primary-600 underline underline-offset-4 dark:text-primary-300"
          >
            {dict.catalog.allJewellery}
          </LocaleLink>
          .
        </p>
      )}
    </div>
  );
}
