import type { Metadata } from 'next';
import { CatalogView } from '@/components/shiny/CatalogView';
import { getCollections, getProducts } from '@/lib/catalog';
import { defaultLocale, isLocale } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { buildStoreMetadata } from '@/lib/i18n/metadata';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = isLocale(rawLocale) ? rawLocale : defaultLocale;
  const dict = getDictionary(locale);

  return buildStoreMetadata({
    locale,
    path: '/store/collections',
    title: dict.meta.collectionsTitle,
    description: dict.meta.collectionsDescription,
  });
}

export default async function CollectionsPage() {
  const [products, collections] = await Promise.all([
    getProducts(),
    getCollections(),
  ]);

  return (
    <CatalogView
      products={products}
      category="All"
      categories={collections.map((collection) => ({
        slug: collection.slug,
        name: collection.name,
      }))}
    />
  );
}
