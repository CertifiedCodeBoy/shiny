import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CatalogView } from '@/components/shiny/CatalogView';
import {
  getCollectionBySlug,
  getCollections,
  getProducts,
} from '@/lib/catalog';
import { defaultLocale, isLocale } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { buildStoreMetadata } from '@/lib/i18n/metadata';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; category: string }>;
}): Promise<Metadata> {
  const { locale: rawLocale, category } = await params;
  const locale = isLocale(rawLocale) ? rawLocale : defaultLocale;
  const dict = getDictionary(locale);
  const collection = await getCollectionBySlug(category);

  return buildStoreMetadata({
    locale,
    path: `/store/collections/${category}`,
    title: collection?.name ?? dict.meta.collectionFallbackTitle,
    description:
      collection?.description ?? dict.meta.collectionFallbackDescription,
  });
}

export default async function CollectionPage({
  params,
}: {
  params: Promise<{ locale: string; category: string }>;
}) {
  const { category } = await params;
  const [collection, products, collections] = await Promise.all([
    getCollectionBySlug(category),
    getProducts(),
    getCollections(),
  ]);

  if (!collection) {
    notFound();
  }

  return (
    <CatalogView
      products={products}
      category={collection.name}
      categories={collections.map((item) => ({
        slug: item.slug,
        name: item.name,
      }))}
    />
  );
}
