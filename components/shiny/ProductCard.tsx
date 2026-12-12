'use client';

import Image from 'next/image';
import type { Product } from '@/data/shiny/types';
import { formatPrice } from '@/lib/shiny';
import { cn } from '@/lib/utils';
import { LocaleLink } from './LocaleLink';
import { useI18n } from './I18nProvider';

export function ProductCard({
  product,
  className,
}: {
  product: Product;
  className?: string;
}) {
  const { locale, dict } = useI18n();
  const secondaryImage = product.images[1] ?? product.images[0];

  return (
    <article className={cn('group', className)}>
      <LocaleLink
        href={`/store/products/${product.slug}`}
        className="block w-full text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 focus-visible:ring-offset-4 focus-visible:ring-offset-warm-50 dark:focus-visible:ring-offset-warm-950"
      >
        <div className="relative aspect-square overflow-hidden bg-warm-100 dark:bg-warm-800">
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            placeholder="blur"
            blurDataURL="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 8'%3E%3Cfilter id='b'%3E%3CfeGaussianBlur stdDeviation='2'/%3E%3C/filter%3E%3Cpath fill='%23e8ded7' filter='url(%23b)' d='M0 0h8v8H0z'/%3E%3C/svg%3E"
            sizes="(min-width: 1024px) 25vw, 50vw"
            className="object-cover transition-all duration-500 group-hover:scale-105 group-hover:opacity-0"
          />
          <Image
            src={secondaryImage}
            alt=""
            aria-hidden="true"
            fill
            loading="lazy"
            sizes="(min-width: 1024px) 25vw, 50vw"
            className="object-cover opacity-0 transition-all duration-500 group-hover:scale-105 group-hover:opacity-100"
          />
          {product.stock === 0 ? (
            <span className="absolute start-3 top-3 bg-warm-50/90 px-2.5 py-1 text-[0.625rem] font-medium uppercase tracking-[0.14em] text-warm-800 backdrop-blur dark:bg-warm-950/80 dark:text-warm-100">
              {dict.product.soldOut}
            </span>
          ) : null}
        </div>
        <div className="mt-3 space-y-1">
          <h3 className="line-clamp-2 text-sm leading-snug text-warm-800 transition-colors group-hover:text-primary-600 dark:text-warm-100 dark:group-hover:text-primary-300">
            {product.name}
          </h3>
          <p className="text-sm text-warm-500 dark:text-warm-400">
            {formatPrice(product.price, locale)}
          </p>
        </div>
      </LocaleLink>
    </article>
  );
}
