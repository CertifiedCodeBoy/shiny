import type { Metadata } from 'next';
import { CatalogView } from '@/components/shiny/CatalogView';
import { getCategoryTree, getProducts } from '@/lib/catalog';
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
  const [products, categories] = await Promise.all([
    getProducts(),
    getCategoryTree(),
  ]);

  return (
    <CatalogView
      products={products}
      category="All"
      categorySlug=""
      categoryPath={[]}
      categories={categories.map((category) => ({
        slug: category.slug,
        name: category.name,
      }))}
      subcategories={[]}
    />
  );
}
