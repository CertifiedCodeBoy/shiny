'use client';

import Image from 'next/image';
import { Trash2 } from 'lucide-react';
import type { CartLine } from './CartContext';
import { formatPrice } from '@/lib/shiny';
import { useI18n } from './I18nProvider';

export function CartItem({
  line,
  onQuantityChange,
  onRemove,
}: {
  line: CartLine;
  onQuantityChange: (quantity: number) => void;
  onRemove: () => void;
}) {
  const { locale, dict } = useI18n();
  const maxQuantity =
    line.maxStock && line.maxStock > 0 ? line.maxStock : Infinity;

  return (
    <div className="flex gap-4 py-5">
      <div className="relative aspect-[4/5] w-24 shrink-0 overflow-hidden bg-warm-100 dark:bg-warm-800">
        <Image
          src={line.image}
          alt={line.name}
          fill
          sizes="96px"
          loading="lazy"
          className="object-cover"
        />
      </div>
      <div className="flex min-w-0 flex-1 flex-col justify-between">
        <div>
          <h3 className="font-display text-base font-medium leading-snug">
            {line.name}
          </h3>
          <p className="mt-1 text-sm text-warm-500 dark:text-warm-400">
            {formatPrice(line.price, locale)}
          </p>
        </div>
        <div className="mt-3 flex items-end justify-between gap-2">
          <div className="inline-flex h-8 items-center border border-warm-300 dark:border-warm-700">
            <button
              type="button"
              onClick={() => onQuantityChange(Math.max(1, line.quantity - 1))}
              disabled={line.quantity <= 1}
              aria-label={`${dict.cart.decrease} ${line.name}`}
              className="flex h-full w-8 items-center justify-center text-base leading-none text-warm-600 transition-colors hover:bg-warm-100 disabled:opacity-40 dark:text-warm-300 dark:hover:bg-warm-800"
            >
              −
            </button>
            <span className="flex h-full min-w-8 items-center justify-center border-x border-warm-300 text-xs tabular-nums dark:border-warm-700">
              {line.quantity}
            </span>
            <button
              type="button"
              onClick={() =>
                onQuantityChange(Math.min(maxQuantity, line.quantity + 1))
              }
              disabled={line.quantity >= maxQuantity}
              aria-label={`${dict.cart.increase} ${line.name}`}
              className="flex h-full w-8 items-center justify-center text-base leading-none text-warm-600 transition-colors hover:bg-warm-100 disabled:cursor-not-allowed disabled:opacity-40 dark:text-warm-300 dark:hover:bg-warm-800"
            >
              +
            </button>
          </div>
          <button
            type="button"
            onClick={onRemove}
            aria-label={`${dict.cart.remove} ${line.name}`}
            className="inline-flex h-9 items-center gap-1.5 border border-warm-300 px-3 text-[0.6875rem] uppercase tracking-[0.12em] text-warm-600 transition-colors hover:border-primary-500 hover:bg-primary-50 hover:text-primary-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 dark:border-warm-700 dark:text-warm-300 dark:hover:border-primary-400 dark:hover:bg-primary-950/40 dark:hover:text-primary-200"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            {dict.cart.remove}
          </button>
        </div>
      </div>
    </div>
  );
}
