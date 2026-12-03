'use client';

import { useActionState, useState } from 'react';
import { Truck } from 'lucide-react';
import type { Product } from '@/data/shiny/types';
import {
  placeDirectOrder,
  type DirectPurchaseState,
} from '@/app/[locale]/buy/[slug]/actions';
import { formatPrice, primaryButton } from '@/lib/shiny';
import { cn } from '@/lib/utils';
import { wilayas } from '@/data/shiny/wilayas';
import { useI18n } from './I18nProvider';
import { ProductGallery } from './ProductGallery';
import { QuantityControl } from './QuantityControl';

const initialState: DirectPurchaseState = {};

const fieldClass =
  'mt-2 h-11 w-full border border-warm-300 bg-transparent px-3 text-sm normal-case tracking-normal text-warm-900 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 dark:border-warm-700 dark:text-warm-100';

export function DirectBuyView({
  product,
  defaultDeliveryFee,
  deliveryFees,
}: {
  product: Product;
  defaultDeliveryFee: number;
  deliveryFees: Record<string, number>;
}) {
  const { locale, dict } = useI18n();
  const [selectedWilaya, setSelectedWilaya] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [state, formAction, pending] = useActionState(placeDirectOrder, initialState);
  const fieldErrors = state.fieldErrors ?? {};

  const stock = Math.max(0, product.stock);
  const inStock = stock > 0;
  const deliveryFee = selectedWilaya
    ? (deliveryFees[selectedWilaya] ?? defaultDeliveryFee)
    : defaultDeliveryFee;
  const total = product.price * quantity + deliveryFee;

  return (
    <div className="mx-auto w-full max-w-[1100px] px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <div className="grid gap-8 lg:grid-cols-[1.05fr_1fr] lg:gap-12">
        <div>
          <ProductGallery product={product} />
        </div>

        <div>
          <p className="text-[0.625rem] uppercase tracking-[0.22em] text-primary-600 dark:text-primary-300">
            {product.category || 'SHINY'}
          </p>
          <h1 className="mt-3 font-display text-3xl font-medium leading-tight tracking-[-0.02em] sm:text-4xl">
            {product.name}
          </h1>
          <p className="mt-3 font-display text-2xl font-medium">
            {formatPrice(product.price, locale)}
          </p>
          {product.description ? (
            <p className="mt-4 text-sm leading-7 text-warm-600 dark:text-warm-300">
              {product.description}
            </p>
          ) : null}

          <p
            className={cn(
              'mt-4 text-xs',
              inStock
                ? 'text-warm-500 dark:text-warm-400'
                : 'text-primary-700 dark:text-primary-300',
            )}
          >
            {inStock ? dict.product.inStock : dict.product.soldOut}
          </p>

          {inStock ? (
            <div className="mt-6 border border-warm-200 bg-warm-50 p-5 dark:border-warm-800 dark:bg-warm-900">
              <h2 className="font-display text-2xl font-medium">
                {dict.checkout.title}
              </h2>
              <p className="mt-1 text-xs leading-6 text-warm-500 dark:text-warm-400">
                {dict.checkout.intro}
              </p>

              <form action={formAction} className="mt-5 space-y-4">
                <input type="hidden" name="slug" value={product.slug} />
                <input type="hidden" name="quantity" value={quantity} />
                <input type="hidden" name="locale" value={locale} />

                <p className="text-[0.625rem] uppercase tracking-[0.14em] text-warm-500 dark:text-warm-400">
                  {dict.product.quantity}
                </p>
                <QuantityControl
                  quantity={quantity}
                  onChange={setQuantity}
                  max={stock}
                  label={product.name}
                />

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
                    rows={2}
                    className="mt-2 w-full border border-warm-300 bg-transparent px-3 py-2 text-sm normal-case tracking-normal text-warm-900 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 dark:border-warm-700 dark:text-warm-100"
                  />
                </label>

                <dl className="space-y-2 border-t border-warm-200 pt-4 text-sm dark:border-warm-800">
                  <div className="flex justify-between">
                    <dt className="text-warm-600 dark:text-warm-300">
                      {dict.cart.subtotal}
                    </dt>
                    <dd>{formatPrice(product.price * quantity, locale)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-warm-600 dark:text-warm-300">
                      {dict.checkout.delivery}
                    </dt>
                    <dd>{formatPrice(deliveryFee, locale)}</dd>
                  </div>
                  <div className="flex items-baseline justify-between border-t border-warm-200 pt-3 dark:border-warm-800">
                    <dt className="font-display text-lg font-medium">
                      {dict.checkout.totalAllInclusive}
                    </dt>
                    <dd className="font-display text-lg font-medium">
                      {formatPrice(total, locale)}
                    </dd>
                  </div>
                </dl>

                <button
                  type="submit"
                  disabled={pending}
                  className={cn(primaryButton, 'w-full')}
                >
                  {pending ? dict.checkout.placing : dict.checkout.placeOrder}
                </button>
              </form>
            </div>
          ) : null}

          <p className="mt-5 flex items-center gap-2 text-xs text-warm-500 dark:text-warm-400">
            <Truck className="h-4 w-4" aria-hidden="true" />
            {dict.product.deliveryNotice}
          </p>
        </div>
      </div>
    </div>
  );
}
