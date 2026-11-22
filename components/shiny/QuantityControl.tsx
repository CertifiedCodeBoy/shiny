'use client';

import { Minus, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useI18n } from './I18nProvider';

export function QuantityControl({
  quantity,
  onChange,
  className,
  label = 'quantité',
  max = Infinity,
}: {
  quantity: number;
  onChange: (quantity: number) => void;
  className?: string;
  label?: string;
  max?: number;
}) {
  const { dict } = useI18n();
  const limit = max > 0 ? max : Infinity;
  return (
    <div
      className={cn(
        'inline-flex h-10 items-center border border-warm-300 dark:border-warm-700',
        className,
      )}
    >
      <button
        type="button"
        aria-label={`${dict.product.decreaseQuantity} ${label}`}
        onClick={() => onChange(Math.max(1, quantity - 1))}
        disabled={quantity <= 1}
        className="flex h-full w-10 items-center justify-center text-warm-700 transition-colors hover:bg-warm-100 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary-400 dark:text-warm-200 dark:hover:bg-warm-800"
      >
        <Minus className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
      <span
        aria-live="polite"
        className="flex h-full min-w-10 items-center justify-center border-x border-warm-300 text-sm tabular-nums dark:border-warm-700"
      >
        {quantity}
      </span>
      <button
        type="button"
        aria-label={`${dict.product.increaseQuantity} ${label}`}
        onClick={() => onChange(Math.min(limit, quantity + 1))}
        disabled={quantity >= limit}
        className="flex h-full w-10 items-center justify-center text-warm-700 transition-colors hover:bg-warm-100 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary-400 dark:text-warm-200 dark:hover:bg-warm-800"
      >
        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
