import type { Metadata } from 'next';
import { CheckoutForm } from '@/components/shiny/CheckoutForm';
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
    path: '/store/checkout',
    title: dict.meta.checkoutTitle,
    description: dict.checkout.intro,
  });
}

export default function CheckoutPage() {
  return <CheckoutForm />;
}
