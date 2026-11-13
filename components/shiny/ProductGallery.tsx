'use client';

import Image from 'next/image';
import type { Product } from '@/data/shiny/types';
import { useI18n } from './I18nProvider';

export function ProductGallery({ product }: { product: Product }) {
  const { dict } = useI18n();

  return (
    <div className="grid grid-cols-2 gap-1">
      {product.images.map((image, index) => (
        <div
          key={`${product.id}-${index}`}
          className="relative aspect-square overflow-hidden bg-warm-100 dark:bg-warm-800"
        >
          <Image
            src={image}
            alt={
              index === 0
                ? product.name
                : `${product.name} — ${dict.product.detailView} ${index}`
            }
            fill
            unoptimized
            priority={index === 0}
            sizes="(min-width: 1024px) 30vw, 50vw"
            className="object-cover"
          />
        </div>
      ))}
    </div>
  );
}
