import Image from 'next/image';
import type { CategoryNode, Product } from '@/data/shiny/types';
import { featuredCollectionImage } from '@/data/shiny/collections';
import { primaryButton } from '@/lib/shiny';
import { getRequestI18n } from '@/lib/i18n/server';
import { HeroSection } from './HeroSection';
import { CollectionGrid } from './CollectionGrid';
import { EditorialBanner } from './EditorialBanner';
import { ProductCard } from './ProductCard';
import { ProductCarousel } from './ProductCarousel';
import { LocaleLink } from './LocaleLink';

export async function HomeView({
  categories,
  products,
}: {
  categories: CategoryNode[];
  products: Product[];
}) {
  const { dict } = await getRequestI18n();

  const firstShowcase = products.slice(0, 8);
  const secondShowcase = products.slice(8, 16);
  const featuredProducts = products.slice(0, 4);

  return (
    <>
      <HeroSection />

      <ProductCarousel
        id="new-arrivals"
        className="pt-10 sm:pt-12 lg:pt-14"
        eyebrow={dict.catalog.featured}
        title={dict.meta.collectionsTitle}
        description={dict.meta.collectionsDescription}
        products={firstShowcase}
      />

      <CollectionGrid categories={categories} othersCta={dict.home.othersCta} />

      <EditorialBanner />

      <ProductCarousel
        id="featured"
        title={dict.catalog.featured}
        products={secondShowcase.length > 0 ? secondShowcase : firstShowcase}
      />

      <section
        id="featured-collection"
        className="scroll-mt-24 bg-warm-50 py-14 transition-colors dark:bg-warm-950 sm:py-16 lg:py-20"
      >
        <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-8 xl:px-12">
          <div className="grid gap-4 sm:gap-5 lg:grid-cols-2">
            <div className="relative min-h-[26rem] overflow-hidden bg-warm-100 dark:bg-warm-800 sm:min-h-[32rem] lg:min-h-0 lg:h-full">
              <Image
                src={featuredCollectionImage}
                alt={dict.meta.collectionsTitle}
                fill
                unoptimized
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-warm-950/35 via-transparent to-transparent" />
            </div>

            <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-4 sm:gap-y-10">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </div>
      </section>

      <section
        id="about"
        className="scroll-mt-24 bg-warm-50 py-16 dark:bg-warm-950"
      >
        <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-8 xl:px-12">
          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
            <div>
              <p className="text-[0.6875rem] uppercase tracking-[0.24em] text-primary-600 dark:text-primary-300">
                {dict.home.aboutEyebrow}
              </p>
              <h2 className="mt-3 font-display text-3xl font-medium leading-tight tracking-[-0.01em] sm:text-4xl">
                {dict.home.aboutTitle}
              </h2>
            </div>
            <div>
              <p className="text-sm leading-7 text-warm-600 dark:text-warm-300">
                {dict.home.aboutBody}
              </p>
              <p className="mt-4 font-display text-lg italic text-warm-700 dark:text-warm-200">
                {dict.home.brandTagline}
              </p>
              <LocaleLink
                href="/store/collections"
                className={`${primaryButton} mt-8`}
              >
                {dict.home.exploreCollection}
              </LocaleLink>
            </div>
          </div>
        </div>
      </section>

      <section
        id="delivery"
        className="scroll-mt-24 border-y border-warm-200 bg-blush/60 py-14 dark:border-warm-800 dark:bg-warm-900"
      >
        <div className="mx-auto grid w-full max-w-[1600px] gap-8 px-4 sm:px-6 lg:grid-cols-3 lg:px-8 xl:px-12">
          <div>
            <h2 className="font-display text-2xl font-medium">
              {dict.home.deliveryTitle}
            </h2>
            <p className="mt-3 text-sm leading-7 text-warm-600 dark:text-warm-300">
              {dict.home.deliveryText}
            </p>
          </div>
          <div>
            <h2 className="font-display text-2xl font-medium">
              {dict.home.selectionTitle}
            </h2>
            <p className="mt-3 text-sm leading-7 text-warm-600 dark:text-warm-300">
              {dict.home.selectionText}
            </p>
          </div>
          <div>
            <h2 className="font-display text-2xl font-medium">
              {dict.home.simpleTitle}
            </h2>
            <p className="mt-3 text-sm leading-7 text-warm-600 dark:text-warm-300">
              {dict.home.simpleText}
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
