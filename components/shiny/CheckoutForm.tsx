'use client';

import { useActionState, useState } from 'react';
import {
  placeOrder,
  type CheckoutState,
} from '@/app/[locale]/store/checkout/actions';
import { formatPrice, primaryButton, secondaryButton } from '@/lib/shiny';
import { cn } from '@/lib/utils';
import { useCart } from './CartContext';
import { LocaleLink } from './LocaleLink';
import { useI18n } from './I18nProvider';
import { wilayas } from '@/data/shiny/wilayas';

const initialState: CheckoutState = {};

const fieldClass =
  'mt-2 h-11 w-full border border-warm-300 bg-transparent px-3 text-sm normal-case tracking-normal text-warm-900 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 dark:border-warm-700 dark:text-warm-100';

export function CheckoutForm() {
  const { locale, dict } = useI18n();
  const {
    lines,
    itemCount,
    itemCount: count,
    subtotal,
    deliveryFee: defaultDeliveryFee,
    deliveryFees,
  } = useCart();
  const [selectedWilaya, setSelectedWilaya] = useState('');
  const [state, formAction, pending] = useActionState(placeOrder, initialState);
  const fieldErrors = state.fieldErrors ?? {};
  const deliveryFee = selectedWilaya
    ? (deliveryFees[selectedWilaya] ?? defaultDeliveryFee)
    : defaultDeliveryFee;
  const total = subtotal + deliveryFee;

  if (itemCount === 0) {
    return (
      <div className="mx-auto w-full max-w-[900px] px-4 py-16 text-center sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl font-medium sm:text-4xl">
          {dict.checkout.cartEmptyTitle}
        </h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-warm-600 dark:text-warm-300">
          {dict.checkout.cartEmptyBody}
        </p>
        <LocaleLink
          href="/store/collections"
          className={cn(primaryButton, 'mt-8')}
        >
          {dict.checkout.exploreCollection}
        </LocaleLink>
      </div>
    );
  }

  const itemsPayload = JSON.stringify(
    lines.map((line) => ({
      productId: line.productId,
      metal: line.metal,
      size: line.size,
      quantity: line.quantity,
    })),
  );

  return (
    <div className="mx-auto w-full max-w-[1200px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <h1 className="font-display text-3xl font-medium tracking-[-0.02em] sm:text-4xl lg:text-5xl">
        {dict.checkout.title}
      </h1>
      <p className="mt-3 max-w-xl text-sm leading-7 text-warm-600 dark:text-warm-300">
        {dict.checkout.intro}
      </p>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1.3fr_0.9fr] lg:gap-14">
        <form action={formAction} className="space-y-5">
          <input type="hidden" name="items" value={itemsPayload} />
          <input type="hidden" name="locale" value={locale} />

          {state.error ? (
            <p
              role="alert"
              className="border border-primary-300 bg-primary-50 px-4 py-3 text-sm text-primary-900 dark:border-primary-700 dark:bg-primary-950/50 dark:text-primary-100"
            >
              {state.error}
            </p>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-xs uppercase tracking-[0.12em] text-warm-600 dark:text-warm-300">
              {dict.checkout.fullName} *
              <input
                required
                type="text"
                name="customerName"
                autoComplete="name"
                className={fieldClass}
              />
              {fieldErrors.customerName ? (
                <span className="mt-1 block text-[0.6875rem] normal-case tracking-normal text-primary-700 dark:text-primary-300">
                  {fieldErrors.customerName}
                </span>
              ) : null}
            </label>
            <label className="block text-xs uppercase tracking-[0.12em] text-warm-600 dark:text-warm-300">
              {dict.checkout.phone} *
              <input
                required
                type="tel"
                name="customerPhone"
                autoComplete="tel"
                placeholder="0550 00 00 00"
                className={fieldClass}
              />
              {fieldErrors.customerPhone ? (
                <span className="mt-1 block text-[0.6875rem] normal-case tracking-normal text-primary-700 dark:text-primary-300">
                  {fieldErrors.customerPhone}
                </span>
              ) : null}
            </label>
          </div>

          <label className="block text-xs uppercase tracking-[0.12em] text-warm-600 dark:text-warm-300">
            {dict.checkout.email}
            <input
              type="email"
              name="customerEmail"
              autoComplete="email"
              className={fieldClass}
            />
            {fieldErrors.customerEmail ? (
              <span className="mt-1 block text-[0.6875rem] normal-case tracking-normal text-primary-700 dark:text-primary-300">
                {fieldErrors.customerEmail}
              </span>
            ) : null}
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-xs uppercase tracking-[0.12em] text-warm-600 dark:text-warm-300">
              {dict.checkout.wilaya} *
              <select
                required
                name="wilaya"
                value={selectedWilaya}
                onChange={(event) => setSelectedWilaya(event.target.value)}
                className={fieldClass}
              >
                <option value="" disabled>
                  {dict.checkout.selectWilaya}
                </option>
                {wilayas.map((wilaya) => (
                  <option key={wilaya} value={wilaya}>
                    {wilaya}
                  </option>
                ))}
              </select>
              {fieldErrors.wilaya ? (
                <span className="mt-1 block text-[0.6875rem] normal-case tracking-normal text-primary-700 dark:text-primary-300">
                  {fieldErrors.wilaya}
                </span>
              ) : null}
            </label>
            <label className="block text-xs uppercase tracking-[0.12em] text-warm-600 dark:text-warm-300">
              {dict.checkout.commune} *
              <input
                required
                type="text"
                name="commune"
                autoComplete="address-level2"
                className={fieldClass}
              />
              {fieldErrors.commune ? (
                <span className="mt-1 block text-[0.6875rem] normal-case tracking-normal text-primary-700 dark:text-primary-300">
                  {fieldErrors.commune}
                </span>
              ) : null}
            </label>
          </div>

          <label className="block text-xs uppercase tracking-[0.12em] text-warm-600 dark:text-warm-300">
            {dict.checkout.address} *
            <input
              required
              type="text"
              name="address"
              autoComplete="street-address"
              className={fieldClass}
            />
            {fieldErrors.address ? (
              <span className="mt-1 block text-[0.6875rem] normal-case tracking-normal text-primary-700 dark:text-primary-300">
                {fieldErrors.address}
              </span>
            ) : null}
          </label>

          <label className="block text-xs uppercase tracking-[0.12em] text-warm-600 dark:text-warm-300">
            {dict.checkout.notes}
            <textarea
              name="notes"
              rows={3}
              className="mt-2 w-full border border-warm-300 bg-transparent px-3 py-2 text-sm normal-case tracking-normal text-warm-900 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 dark:border-warm-700 dark:text-warm-100"
            />
          </label>

          <button
            type="submit"
            disabled={pending}
            className={cn(primaryButton, 'w-full sm:w-auto')}
          >
            {pending ? dict.checkout.placing : dict.checkout.placeOrder}
          </button>
          <LocaleLink
            href="/store/cart"
            className={cn(secondaryButton, 'w-full sm:ms-2 sm:w-auto')}
          >
            {dict.checkout.backToCart}
          </LocaleLink>
        </form>

        <aside className="h-fit border border-warm-200 bg-warm-100 p-6 dark:border-warm-800 dark:bg-warm-900 lg:sticky lg:top-24">
          <h2 className="font-display text-2xl font-medium">
            {dict.checkout.orderSummary}
          </h2>
          <p className="mt-1 text-xs text-warm-500 dark:text-warm-400">
            {count} {dict.checkout.pieces}
          </p>

          <ul className="mt-5 divide-y divide-warm-200 dark:divide-warm-800">
            {lines.map((line) => {
              const showMetal = line.isJewelry ?? line.metal !== 'Standard';
              const details = [showMetal ? line.metal : '', line.size]
                .filter(Boolean)
                .join(' · ');
              return (
                <li
                  key={line.key}
                  className="flex justify-between gap-4 py-3 text-sm"
                >
                  <span className="text-warm-600 dark:text-warm-300">
                    {line.name} {details ? `· ${details}` : ''} ×{' '}
                    {line.quantity}
                  </span>
                  <span className="shrink-0">
                    {formatPrice(line.price * line.quantity, locale)}
                  </span>
                </li>
              );
            })}
          </ul>

          <dl className="mt-5 space-y-2 border-t border-warm-200 pt-4 text-sm dark:border-warm-800">
            <div className="flex items-center justify-between">
              <dt className="text-warm-600 dark:text-warm-300">
                {dict.cart.subtotal}
              </dt>
              <dd>{formatPrice(subtotal, locale)}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-warm-600 dark:text-warm-300">
                {dict.checkout.delivery}
              </dt>
              <dd>{formatPrice(deliveryFee, locale)}</dd>
            </div>
          </dl>

          <div className="mt-4 flex items-baseline justify-between border-t border-warm-200 pt-5 dark:border-warm-800">
            <span className="font-display text-xl font-medium">
              {dict.checkout.totalAllInclusive}
            </span>
            <span className="font-display text-xl font-medium">
              {formatPrice(total, locale)}
            </span>
          </div>
          <p className="mt-2 text-xs leading-6 text-warm-500 dark:text-warm-400">
            {dict.checkout.finalAmount}
          </p>
        </aside>
      </div>
    </div>
  );
}
