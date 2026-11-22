import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CatalogView } from '@/components/shiny/CatalogView';
import {
  findCategory,
  findCategoryPath,
  getCategoryTree,
  getProductsForCategorySlug,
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
  const tree = await getCategoryTree();
  const record = findCategory(tree, category);

  return buildStoreMetadata({
    locale,
    path: `/store/collections/${category}`,
    title: record?.name ?? dict.meta.collectionFallbackTitle,
    description: record?.description ?? dict.meta.collectionFallbackDescription,
  });
}

export default async function CollectionPage({
  params,
}: {
  params: Promise<{ locale: string; category: string }>;
}) {
  const { category } = await params;
  const [tree, products] = await Promise.all([
    getCategoryTree(),
    getProductsForCategorySlug(category),
  ]);
  const record = findCategory(tree, category);

  if (!record) {
    notFound();
  }

  const path = findCategoryPath(tree, category);
  const parent =
    path.length > 1 ? findCategory(tree, path[path.length - 2].slug) : record;
  const visibleSubcategories =
    record.children.length > 0 ? record.children : (parent?.children ?? []);
  const toLink = (item: { slug: string; name: string }) => ({
    slug: item.slug,
    name: item.name,
  });

  return (
    <CatalogView
      products={products}
      category={record.name}
      categorySlug={record.slug}
      categoryPath={path.map(toLink)}
      categories={tree.map(toLink)}
      subcategories={visibleSubcategories.map(toLink)}
      subcategoryParent={parent ? toLink(parent) : undefined}
    />
  );
}
