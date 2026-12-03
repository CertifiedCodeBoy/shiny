import Image from 'next/image';
import type { CategoryNode } from '@/data/shiny/types';
import { isOthersCategorySlug } from '@/lib/categories';
import { LocaleLink } from './LocaleLink';

export function CollectionGrid({
  categories,
  othersCta,
}: {
  categories: CategoryNode[];
  othersCta: string;
}) {
  return (
    <section id="collections" className="w-full scroll-mt-24">
      <div className="grid grid-cols-2">
        {categories.map((category) => (
          <LocaleLink
            key={category.id}
            href={`/store/collections/${category.slug}`}
            className="group relative aspect-[4/5] overflow-hidden text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary-400"
          >
            <Image
              src={category.image ?? '/images/shiny/p1.jpg'}
              alt={`${category.name} — catégorie`}
              fill
              unoptimized
              sizes="(min-width: 1024px) 50vw, 50vw"
              className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-warm-950/65 via-warm-950/5 to-transparent" />
            <div className="absolute inset-x-0 bottom-5 px-4 text-center sm:bottom-8">
              <span className="font-display text-xl font-medium italic tracking-[-0.01em] text-white sm:text-2xl lg:text-3xl">
                {category.name}
              </span>
              {isOthersCategorySlug(category.slug) ? (
                <span className="mt-2 block text-[0.625rem] uppercase tracking-[0.24em] text-white/75">
                  {othersCta}
                </span>
              ) : null}
            </div>
          </LocaleLink>
        ))}
      </div>
    </section>
  );
}
