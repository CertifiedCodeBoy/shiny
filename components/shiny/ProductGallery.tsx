'use client';

import Image from 'next/image';
import { useState } from 'react';
import type { Product } from '@/data/shiny/types';
import { cn } from '@/lib/utils';
import { useI18n } from './I18nProvider';

export function ProductGallery({ product }: { product: Product }) {
  const { dict } = useI18n();
  const images =
    product.images.length > 0 ? product.images : ['/images/shiny/p1.jpg'];
  const [activeIndex, setActiveIndex] = useState(0);
  const activeImage = images[Math.min(activeIndex, images.length - 1)];

  return (
    <div>
      <div className="relative aspect-[4/5] overflow-hidden bg-warm-100 sm:aspect-square dark:bg-warm-800">
        <Image
          key={activeImage}
          src={activeImage}
          alt={
            activeIndex === 0
              ? product.name
              : `${product.name} — ${dict.product.detailView} ${activeIndex + 1}`
          }
          fill
          priority
          placeholder="blur"
          blurDataURL="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 8'%3E%3Cfilter id='b'%3E%3CfeGaussianBlur stdDeviation='2'/%3E%3C/filter%3E%3Cpath fill='%23e8ded7' filter='url(%23b)' d='M0 0h8v8H0z'/%3E%3C/svg%3E"
          sizes="(min-width: 1024px) 55vw, 100vw"
          className="object-cover"
        />
        {images.length > 1 ? (
          <span className="absolute bottom-3 end-3 bg-warm-950/65 px-2 py-1 text-[0.625rem] tracking-[0.12em] text-white">
            {activeIndex + 1} / {images.length}
          </span>
        ) : null}
      </div>

      {images.length > 1 ? (
        <div className="mt-1 flex gap-1 overflow-x-auto pb-1">
          {images.map((image, index) => (
            <button
              key={`${product.id}-${index}`}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`${dict.product.galleryImage} ${index + 1} / ${images.length}`}
              aria-pressed={activeIndex === index}
              className={cn(
                'relative aspect-square w-20 shrink-0 overflow-hidden border-2 bg-warm-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 dark:bg-warm-800',
                activeIndex === index
                  ? 'border-primary-500 dark:border-primary-400'
                  : 'border-transparent hover:border-warm-300 dark:hover:border-warm-600',
              )}
            >
              <Image
                src={image}
                alt=""
                fill
                sizes="80px"
                loading="lazy"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
