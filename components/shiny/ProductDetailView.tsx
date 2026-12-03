'use client';

import { useState } from 'react';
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
  const [quantity, setQuantity] = useState(1);

  const maxQuantity = Math.max(0, product.stock);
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
                  addItem(product, displayQuantity);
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
                ...(product.details
                  ? [{ title: dict.product.details, content: product.details }]
                  : []),
                ...(product.materials
                  ? [
                      {
                        title: dict.product.materials,
                        content: product.materials,
                      },
                    ]
                  : []),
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
