'use client';

import { X } from 'lucide-react';
import { formatPrice, outlinePrimaryButton, primaryButton } from '@/lib/shiny';
import { cn } from '@/lib/utils';
import { useCart } from './CartContext';
import { CartItem } from './CartItem';
import { DrawerShell } from './DrawerShell';
import { LocaleLink } from './LocaleLink';
import { useI18n } from './I18nProvider';

export function CartDrawer() {
  const { locale, dict } = useI18n();
  const {
    isOpen,
    closeCart,
    lines,
    itemCount,
    total,
    updateQuantity,
    removeItem,
  } = useCart();

  return (
    <DrawerShell
      open={isOpen}
      onClose={closeCart}
      side="right"
      title={dict.cart.title}
      widthClass="sm:w-[28rem] sm:max-w-[32rem]"
    >
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-warm-200 px-6 dark:border-warm-800">
        <h2 className="font-display text-2xl font-medium">{dict.cart.title}</h2>
        <button
          type="button"
          onClick={closeCart}
          aria-label={dict.cart.closeAria}
          className="inline-flex h-9 w-9 items-center justify-center text-warm-600 transition-colors hover:text-primary-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 dark:text-warm-300 dark:hover:text-primary-300"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <div className="flex min-h-10 items-center justify-center gap-2 bg-blush px-4 py-2 text-center text-xs text-primary-900 dark:bg-primary-950/60 dark:text-primary-100">
        {dict.cart.deliveryBanner}
      </div>

      {itemCount === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
          <p className="font-display text-2xl font-medium">
            {dict.cart.emptyTitle}
          </p>
          <p className="max-w-xs text-sm leading-6 text-warm-600 dark:text-warm-300">
            {dict.cart.emptyBody}
          </p>
          <LocaleLink
            href="/store/collections"
            onClick={closeCart}
            className={cn(primaryButton, 'mt-2')}
          >
            {dict.cart.continueShopping}
          </LocaleLink>
        </div>
      ) : (
        <>
          <div className="flex-1 overflow-y-auto px-6">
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

          <div className="shrink-0 border-t border-warm-200 bg-warm-50 px-6 py-5 dark:border-warm-800 dark:bg-warm-900">
            <div className="flex items-baseline justify-between">
              <span className="font-display text-xl font-medium">
                {dict.cart.total}
              </span>
              <span className="font-display text-xl font-medium">
                {formatPrice(total, locale)}
              </span>
            </div>
            <p className="mt-1 text-xs text-warm-500 dark:text-warm-400">
              {dict.cart.allInclusive}
            </p>
            <div className="mt-5 grid grid-cols-2 gap-2">
              <LocaleLink
                href="/store/cart"
                onClick={closeCart}
                className={cn(outlinePrimaryButton, 'px-3 text-[0.6875rem]')}
              >
                {dict.cart.viewCart}
              </LocaleLink>
              <LocaleLink
                href="/store/checkout"
                onClick={closeCart}
                className={cn(primaryButton, 'px-3 text-[0.6875rem]')}
              >
                {dict.cart.checkout}
              </LocaleLink>
            </div>
          </div>
        </>
      )}
    </DrawerShell>
  );
}
