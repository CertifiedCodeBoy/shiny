import type { Metadata } from 'next';
import { HomeView } from '@/components/shiny/HomeView';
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
    path: '/store',
    title: { absolute: dict.meta.homeTitle },
    description: dict.meta.homeDescription,
  });
}

export default async function StoreHomePage() {
  const [categories, products] = await Promise.all([
    getCategoryTree(),
    getProducts(),
  ]);
  return <HomeView categories={categories} products={products} />;
}
