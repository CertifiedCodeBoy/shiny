import Image from 'next/image';
import type { CategoryNode, Product } from '@/data/shiny/types';
import { isOthersCategorySlug } from '@/lib/categories';
import { getDirection } from '@/lib/i18n/config';
import { getRequestI18n } from '@/lib/i18n/server';
import { formatPrice } from '@/lib/shiny';
import { LocaleLink } from './LocaleLink';

export async function CollectionGrid({
  categories,
  othersCta,
  products,
}: {
  categories: CategoryNode[];
  othersCta: string;
  products: Product[];
}) {
  const { locale, dict } = await getRequestI18n();
  const dir = getDirection(locale);
  const categoryFallback = '/images/shiny/p1.jpg';
  const usedImages = new Set(
    categories.map(({ image }) => image ?? categoryFallback),
  );
  const usedIds = new Set<string>();
  const openSlots = categories.length === 0 ? 2 : categories.length % 2;
  const featured: Product[] = [];

  for (const product of products) {
    if (featured.length === openSlots) break;
    const cover = product.images[0];
    if (
      !cover ||
      usedIds.has(product.id) ||
      product.images.some((image) => usedImages.has(image))
    )
      continue;
    featured.push(product);
    usedIds.add(product.id);
    usedImages.add(cover);
  }

  return (
    <section id="collections" className="w-full scroll-mt-24">
      <div dir={dir} className="grid grid-cols-2">
        {categories.map((category) => (
          <LocaleLink
            key={category.id}
            href={`/store/collections/${category.slug}`}
            className="group relative aspect-[4/5] overflow-hidden text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary-400"
          >
            <Image
              src={category.image ?? categoryFallback}
              alt={`${category.name} — catégorie`}
              fill
              unoptimized
              sizes="(min-width: 1024px) 50vw, 50vw"
              className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-warm-950/65 via-warm-950/5 to-transparent" />
            <div className="absolute inset-x-0 bottom-5 px-4 text-center sm:bottom-8">
              <span className="font-display text-xl font-medium italic tracking-[-0.01em] text-white sm:text-2xl lg:text-3xl">
                {isOthersCategorySlug(category.slug)
                  ? locale === 'ar'
                    ? 'أخرى'
                    : locale === 'en'
                      ? 'Others'
                      : 'Autres'
                  : category.name}
              </span>
              {isOthersCategorySlug(category.slug) ? (
                <span className="mt-2 block text-[0.625rem] uppercase tracking-[0.24em] text-white/75">
                  {othersCta}
                </span>
              ) : null}
            </div>
          </LocaleLink>
        ))}
        {featured.map((product) => (
          <LocaleLink
            key={product.id}
            href={`/store/products/${product.slug}`}
            className="group relative aspect-[4/5] overflow-hidden text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary-400"
          >
            <Image
              src={product.images[0]}
              alt={product.name}
              fill
              sizes="(min-width: 1024px) 50vw, 50vw"
              className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-warm-950/75 via-transparent to-transparent" />
            <div className="absolute inset-x-0 bottom-5 px-4 text-center sm:bottom-8">
              <span className="block font-display text-xl font-medium italic text-white sm:text-2xl">
                {product.name}
              </span>
              <span className="mt-2 block text-xs text-white/85">
                {formatPrice(product.price, locale)}
              </span>
            </div>
          </LocaleLink>
        ))}
        {featured.length < openSlots && (
          <LocaleLink
            href="/store/collections"
            className="grid aspect-[4/5] place-items-center bg-gradient-to-br from-primary-200 via-blush to-warm-300 px-5 text-center font-display text-xl italic text-white dark:from-warm-800 dark:to-primary-950"
          >
            {dict.catalog.allJewellery}
          </LocaleLink>
        )}
      </div>
    </section>
  );
}
