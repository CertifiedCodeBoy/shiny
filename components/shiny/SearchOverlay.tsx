'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';
import type { Product } from '@/data/shiny/types';
import { formatPrice } from '@/lib/shiny';
import { DialogShell } from './DialogShell';
import { useI18n } from './I18nProvider';

export function SearchOverlay({
  open,
  onClose,
  products,
}: {
  open: boolean;
  onClose: () => void;
  products: Product[];
}) {
  const { locale, dict, href } = useI18n();
  const router = useRouter();
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (open) {
      setQuery('');
    }
  }, [open]);

  const normalized = query.trim().toLowerCase();
  const results = products
    .filter((product) => {
      if (!normalized) {
        return true;
      }
      return (
        product.name.toLowerCase().includes(normalized) ||
        product.category.toLowerCase().includes(normalized)
      );
    })
    .slice(0, 6);

  return (
    <DialogShell open={open} onClose={onClose} title={dict.search.title}>
      <div className="relative">
        <Search
          className="pointer-events-none absolute start-0 top-1/2 h-5 w-5 -translate-y-1/2 text-warm-400 dark:text-warm-500"
          aria-hidden="true"
        />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={dict.search.placeholder}
          aria-label={dict.search.aria}
          className="h-12 w-full border-b border-warm-300 bg-transparent ps-8 pe-2 text-base text-warm-900 placeholder:text-warm-400 focus:border-primary-500 focus:outline-none dark:border-warm-700 dark:text-warm-100 dark:placeholder:text-warm-500"
        />
      </div>

      <p className="mt-5 text-[0.625rem] uppercase tracking-[0.16em] text-warm-500 dark:text-warm-400">
        {normalized
          ? `${results.length} ${dict.search.results}`
          : dict.search.browse}
      </p>

      <ul className="mt-3 divide-y divide-warm-200 dark:divide-warm-800">
        {results.map((product) => (
          <li key={product.id}>
            <button
              type="button"
              onClick={() => {
                onClose();
                router.push(href(`/store/products/${product.slug}`));
              }}
              className="flex w-full items-center gap-4 py-3 text-start transition-colors hover:text-primary-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 dark:hover:text-primary-300"
            >
              <span className="relative aspect-square w-14 shrink-0 overflow-hidden bg-warm-100 dark:bg-warm-800">
                <Image
                  src={product.images[0]}
                  alt=""
                  fill
                  sizes="56px"
                  loading="lazy"
                  className="object-cover"
                />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm">{product.name}</span>
                <span className="mt-0.5 block text-xs text-warm-500 dark:text-warm-400">
                  {product.category}
                </span>
              </span>
              <span className="text-sm text-warm-600 dark:text-warm-300">
                {formatPrice(product.price, locale)}
              </span>
            </button>
          </li>
        ))}
      </ul>

      {results.length === 0 ? (
        <p className="mt-4 text-sm text-warm-500 dark:text-warm-400">
          {dict.search.noResults.replace('{query}', query)}
        </p>
      ) : null}
    </DialogShell>
  );
}
