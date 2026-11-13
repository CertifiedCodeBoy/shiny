'use client';

import { formatPrice, primaryButton, secondaryButton } from '@/lib/shiny';
import { cn } from '@/lib/utils';
import { useCart } from './CartContext';
import { CartItem } from './CartItem';
import { Breadcrumb } from './Breadcrumb';
import { LocaleLink } from './LocaleLink';
import { useI18n } from './I18nProvider';

export function CartView() {
  const { locale, dict } = useI18n();
  const {
    lines,
    itemCount,
    subtotal,
    total,
    updateQuantity,
    removeItem,
  } = useCart();

  return (
    <div className="mx-auto w-full max-w-[1600px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14 xl:px-12">
      <Breadcrumb
        items={[
          { label: dict.nav.home, href: '/store' },
          { label: dict.cart.title },
        ]}
      />

      <h1 className="mt-5 font-display text-3xl font-medium tracking-[-0.02em] sm:text-4xl lg:text-5xl">
        {dict.cart.title}
      </h1>

      {itemCount === 0 ? (
        <div className="mt-10 flex flex-col items-start gap-5 border-t border-warm-200 py-16 dark:border-warm-800">
          <p className="font-display text-2xl font-medium">
            {dict.cart.emptyCartTitle}
          </p>
          <p className="max-w-md text-sm leading-7 text-warm-600 dark:text-warm-300">
            {dict.cart.emptyCartBody}
          </p>
          <LocaleLink href="/store/collections" className={primaryButton}>
            {dict.cart.continueShopping}
          </LocaleLink>
        </div>
      ) : (
        <div className="mt-8 grid gap-10 lg:grid-cols-[1.7fr_1fr] lg:gap-14">
          <div>
            <div className="flex items-center justify-between border-b border-warm-200 pb-4 dark:border-warm-800">
              <span className="text-xs uppercase tracking-[0.14em] text-warm-500 dark:text-warm-400">
                {dict.cart.items} ({itemCount})
              </span>
              <LocaleLink
                href="/store/collections"
                className="text-xs uppercase tracking-[0.12em] text-primary-600 transition-colors hover:text-primary-700 dark:text-primary-300 dark:hover:text-primary-200"
              >
                {dict.cart.continueShoppingLower}
              </LocaleLink>
            </div>
            <div className="divide-y divide-warm-200 dark:divide-warm-800">
              {lines.map((line) => (
                <CartItem
                  key={line.key}
                  line={line}
                  onQuantityChange={(quantity) =>
                    updateQuantity(line.key, quantity)
                  }
                  onRemove={() => removeItem(line.key)}
                />
              ))}
            </div>
          </div>

          <aside className="h-fit border border-warm-200 bg-warm-100 p-6 transition-colors dark:border-warm-800 dark:bg-warm-900 lg:sticky lg:top-24">
            <h2 className="font-display text-2xl font-medium">
              {dict.cart.orderSummary}
            </h2>

            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-warm-600 dark:text-warm-300">
                  {dict.cart.subtotal}
                </dt>
                <dd>{formatPrice(subtotal, locale)}</dd>
              </div>
            </dl>

            <div className="mt-5 flex items-baseline justify-between border-t border-warm-200 pt-5 dark:border-warm-800">
              <span className="font-display text-xl font-medium">
                {dict.cart.total}
              </span>
              <span className="font-display text-xl font-medium">
                {formatPrice(total, locale)}
              </span>
            </div>
            <p className="mt-2 text-xs leading-6 text-warm-500 dark:text-warm-400">
              {dict.cart.totalInclusive}
            </p>

            <LocaleLink
              href="/store/checkout"
              className={cn(primaryButton, 'mt-6 w-full')}
            >
              {dict.cart.checkout}
            </LocaleLink>
            <LocaleLink
              href="/store/collections"
              className={cn(secondaryButton, 'mt-2 w-full')}
            >
              {dict.cart.continueShopping}
            </LocaleLink>
          </aside>
        </div>
      )}
    </div>
  );
}
