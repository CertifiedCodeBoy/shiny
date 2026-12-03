import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { DirectBuyView } from '@/components/shiny/DirectBuyView';
import { getProductBySlug } from '@/lib/catalog';
import { defaultLocale, isLocale } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n/dictionaries';
import {
  getDefaultDeliveryFeeDzd,
  getDeliveryFees,
} from '@/lib/pricing';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  const locale = isLocale(rawLocale) ? rawLocale : defaultLocale;
  const dict = getDictionary(locale);
  const product = await getProductBySlug(slug);

  return {
    title: product ? `${product.name} | ${dict.checkout.title}` : dict.meta.productFallbackTitle,
    description: product?.description ?? dict.meta.productFallbackDescription,
    robots: { index: true, follow: true },
  };
}

export default async function DirectBuyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [product, defaultDeliveryFee, deliveryFees] = await Promise.all([
    getProductBySlug(slug),
    getDefaultDeliveryFeeDzd(),
    getDeliveryFees(),
  ]);

  if (!product) {
    notFound();
  }

  return (
    <DirectBuyView
      product={product}
      defaultDeliveryFee={defaultDeliveryFee}
      deliveryFees={deliveryFees}
    />
  );
}
