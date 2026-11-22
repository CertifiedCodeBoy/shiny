'use client';

import Image from 'next/image';
import { useMemo, useState } from 'react';
import { Truck } from 'lucide-react';
import type { Product } from '@/data/shiny/types';
import { formatPrice, primaryButton } from '@/lib/shiny';
import { cn } from '@/lib/utils';
import { useCart } from './CartContext';
import { Accordion } from './Accordion';
import { Breadcrumb } from './Breadcrumb';
import { ProductGallery } from './ProductGallery';
import { ProductCarousel } from './ProductCarousel';
import { QuantityControl } from './QuantityControl';
import { LocaleLink } from './LocaleLink';
import { useI18n } from './I18nProvider';

export function ProductDetailView({
  product,
  related,
}: {
  product: Product;
  related: Product[];
}) {
  const { locale, dict } = useI18n();
  const { addItem, openCart } = useCart();
  const [metal, setMetal] = useState(product.metals[0] ?? '');
  const [size, setSize] = useState(
    product.sizes[Math.min(2, product.sizes.length - 1)] ?? '',
  );
  const [quantity, setQuantity] = useState(1);

  const selectedVariant = useMemo(
    () =>
      product.variants.find(
        (variant) => variant.metal === metal && variant.size === size,
      ),
    [product.variants, metal, size],
  );

  const isBundle = product.productType !== 'SIMPLE';
  const isJewelry = product.categoryPath.some(
    (category) => category.slug === 'jewelry',
  );
  const maxQuantity = isBundle ? product.stock : (selectedVariant?.stock ?? 0);
  const inStock = maxQuantity > 0;
  const displayQuantity = Math.min(quantity, Math.max(1, maxQuantity || 1));
  const leafCategory = product.categoryPath[product.categoryPath.length - 1];
  const categoryLabel = leafCategory?.name ?? product.category;

  return (
    <>
      <div className="mx-auto w-full max-w-[1600px] px-4 pt-6 sm:px-6 lg:px-8 xl:px-12">
        <Breadcrumb
          items={[
            { label: dict.nav.home, href: '/store' },
            { label: dict.nav.catalog, href: '/store/collections' },
            ...product.categoryPath.slice(0, -1).map((category) => ({
              label: category.name,
              href: `/store/collections/${category.slug}`,
            })),
            ...(leafCategory
              ? [
                  {
                    label: categoryLabel,
                    href: `/store/collections/${leafCategory.slug}`,
                  },
                ]
              : [{ label: product.category }]),
            { label: product.name },
          ]}
        />
      </div>

      <div className="mx-auto w-full max-w-[1600px] px-4 py-8 sm:px-6 lg:px-8 lg:py-12 xl:px-12">
        <div className="grid gap-10 lg:grid-cols-[1.55fr_1fr] lg:gap-14">
          <ProductGallery key={product.id} product={product} />

          <div className="lg:sticky lg:top-24 lg:self-start">
            <p className="text-[0.625rem] uppercase tracking-[0.22em] text-primary-600 dark:text-primary-300">
              {categoryLabel}
            </p>
            <h1 className="mt-3 font-display text-3xl font-medium leading-tight tracking-[-0.02em] sm:text-4xl">
              {product.name}
            </h1>
            <p className="mt-3 font-display text-2xl font-medium">
              {formatPrice(product.price, locale)}
            </p>
            <p className="mt-5 text-sm leading-7 text-warm-600 dark:text-warm-300">
              {product.description}
            </p>

            {isBundle && product.bundleItems.length > 0 ? (
              <div className="mt-6 border border-warm-200 p-4 dark:border-warm-800">
                <p className="text-[0.6875rem] uppercase tracking-[0.16em] text-primary-600 dark:text-primary-300">
                  {dict.product.includedInSet}
                </p>
                <ul className="mt-3 divide-y divide-warm-200 dark:divide-warm-800">
                  {product.bundleItems.map((item) => (
                    <li key={item.id} className="flex items-center gap-3 py-3">
                      <span className="relative aspect-square w-14 shrink-0 overflow-hidden bg-warm-100 dark:bg-warm-800">
                        <Image
                          src={item.image}
                          alt=""
                          fill
                          unoptimized
                          sizes="56px"
                          className="object-cover"
                        />
                      </span>
                      <span className="min-w-0 flex-1">
                        <LocaleLink
                          href={`/store/products/${item.slug}`}
                          className="block truncate text-sm transition-colors hover:text-primary-600 dark:hover:text-primary-300"
                        >
                          {item.name}
                        </LocaleLink>
                        <span className="mt-0.5 block text-xs text-warm-500 dark:text-warm-400">
                          {dict.product.bundleQuantity}: {item.quantity}
                        </span>
                      </span>
                      <span className="text-sm text-warm-600 dark:text-warm-300">
                        {formatPrice(item.price, locale)}
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-xs text-warm-500 dark:text-warm-400">
                  {dict.product.bundleNote}
                </p>
              </div>
            ) : null}

            {!isBundle && isJewelry && product.metals.length > 0 ? (
              <div className="mt-7">
                <div className="flex items-center justify-between">
                  <span className="text-[0.6875rem] uppercase tracking-[0.14em] text-warm-600 dark:text-warm-300">
                    {dict.product.metal}: {metal}
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {product.metals.map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setMetal(option)}
                      aria-pressed={metal === option}
                      className={cn(
                        'h-10 min-w-16 border px-3 text-xs uppercase tracking-[0.08em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400',
                        metal === option
                          ? 'border-warm-900 bg-warm-900 text-warm-50 dark:border-warm-100 dark:bg-warm-100 dark:text-warm-950'
                          : 'border-warm-300 text-warm-600 hover:border-warm-700 dark:border-warm-700 dark:text-warm-300 dark:hover:border-warm-400',
                      )}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {!isBundle && product.sizes.length > 0 ? (
              <div className="mt-5">
                <div className="flex items-center justify-between">
                  <span className="text-[0.6875rem] uppercase tracking-[0.14em] text-warm-600 dark:text-warm-300">
                    {dict.product.size}: {size}
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {product.sizes.map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setSize(option)}
                      aria-pressed={size === option}
                      className={cn(
                        'h-10 min-w-10 border px-3 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400',
                        size === option
                          ? 'border-primary-500 bg-primary-500 text-white dark:border-primary-400 dark:bg-primary-400 dark:text-warm-950'
                          : 'border-warm-300 text-warm-600 hover:border-warm-700 dark:border-warm-700 dark:text-warm-300 dark:hover:border-warm-400',
                      )}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            <p
              className={cn(
                'mt-4 text-xs',
                inStock
                  ? 'text-warm-500 dark:text-warm-400'
                  : 'text-primary-700 dark:text-primary-300',
              )}
            >
              {inStock ? dict.product.inStock : dict.product.unavailable}
            </p>

            <div className="mt-4 flex items-stretch gap-2">
              <QuantityControl
                quantity={displayQuantity}
                onChange={setQuantity}
                max={maxQuantity}
                label={`${dict.product.quantity} ${product.name}`}
                className="h-12"
              />
              <button
                type="button"
                disabled={!inStock}
                onClick={() => {
                  addItem(product, metal, size, displayQuantity);
                  openCart();
                }}
                className={cn(primaryButton, 'flex-1 px-2')}
              >
                {dict.product.addToCart}
              </button>
            </div>

            <p className="mt-4 flex items-center gap-2 text-xs text-warm-500 dark:text-warm-400">
              <Truck className="h-4 w-4" aria-hidden="true" />
              {dict.product.deliveryNotice}
            </p>

            <Accordion
              className="mt-6 border-t border-warm-200 dark:border-warm-800"
              items={[
                { title: dict.product.details, content: product.details },
                { title: dict.product.materials, content: product.materials },
                {
                  title: dict.product.deliveryInfo,
                  content: dict.product.deliveryInfoText,
                },
                {
                  title: dict.product.returns,
                  content: dict.product.returnsText,
                },
              ]}
            />
          </div>
        </div>
      </div>

      {related.length > 0 ? (
        <ProductCarousel
          title={dict.product.youMayLike}
          eyebrow={dict.product.completeLook}
          products={related}
        />
      ) : null}
    </>
  );
}
