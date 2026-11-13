'use client';

import { useCallback, useEffect, useState } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { Product } from '@/data/shiny/types';
import { ProductCard } from './ProductCard';
import { cn } from '@/lib/utils';
import { sectionTitle } from '@/lib/shiny';
import { useI18n } from './I18nProvider';

export function ProductCarousel({
  id,
  eyebrow,
  title,
  description,
  products,
  className,
}: {
  id?: string;
  eyebrow?: string;
  title?: string;
  description?: string;
  products: Product[];
  className?: string;
}) {
  const { dir, dict } = useI18n();
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: 'start',
    containScroll: 'trimSnaps',
    direction: dir,
  });
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(true);

  const onSelectSlide = useCallback(() => {
    if (!emblaApi) {
      return;
    }
    setCanScrollPrev(emblaApi.canScrollPrev());
    setCanScrollNext(emblaApi.canScrollNext());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) {
      return;
    }
    onSelectSlide();
    emblaApi.on('select', onSelectSlide);
    emblaApi.on('reInit', onSelectSlide);

    return () => {
      emblaApi.off('select', onSelectSlide);
      emblaApi.off('reInit', onSelectSlide);
    };
  }, [emblaApi, onSelectSlide]);

  if (products.length === 0) {
    return null;
  }

  return (
    <section
      id={id}
      className={cn(
        'scroll-mt-24 bg-cream py-14 transition-colors dark:bg-warm-900 sm:py-16 lg:py-20',
        className,
      )}
    >
      <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-8 xl:px-12">
        <div className="mb-8 flex items-end justify-between gap-6">
          <div className="max-w-xl">
            {eyebrow ? (
              <p className="mb-2 text-[0.6875rem] uppercase tracking-[0.24em] text-primary-600 dark:text-primary-300">
                {eyebrow}
              </p>
            ) : null}
            {title ? <h2 className={sectionTitle}>{title}</h2> : null}
            {description ? (
              <p className="mt-3 text-sm leading-7 text-warm-600 dark:text-warm-300">
                {description}
              </p>
            ) : null}
          </div>
          <div className="hidden shrink-0 items-center gap-2 sm:flex">
            <button
              type="button"
              onClick={() => emblaApi?.scrollPrev()}
              disabled={!canScrollPrev}
              aria-label={dict.product.previousProducts}
              className="inline-flex h-10 w-10 items-center justify-center border border-warm-300 text-warm-700 transition-colors hover:border-primary-500 hover:text-primary-600 disabled:cursor-not-allowed disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 dark:border-warm-700 dark:text-warm-200 dark:hover:border-primary-400 dark:hover:text-primary-300"
            >
              <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => emblaApi?.scrollNext()}
              disabled={!canScrollNext}
              aria-label={dict.product.nextProducts}
              className="inline-flex h-10 w-10 items-center justify-center border border-warm-300 text-warm-700 transition-colors hover:border-primary-500 hover:text-primary-600 disabled:cursor-not-allowed disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 dark:border-warm-700 dark:text-warm-200 dark:hover:border-primary-400 dark:hover:text-primary-300"
            >
              <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="overflow-hidden" ref={emblaRef}>
          <div className="flex -ms-3">
            {products.map((product) => (
              <div
                key={product.id}
                className="min-w-0 flex-[0_0_50%] ps-3 sm:flex-[0_0_33.333%] lg:flex-[0_0_25%]"
              >
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
