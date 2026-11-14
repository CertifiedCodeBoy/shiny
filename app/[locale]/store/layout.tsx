import { notFound } from 'next/navigation';
import { CartProvider } from '@/components/shiny/CartContext';
import { I18nProvider } from '@/components/shiny/I18nProvider';
import { StoreShell } from '@/components/shiny/StoreShell';
import { getCollections, getProducts } from '@/lib/catalog';
import { isLocale } from '@/lib/i18n/config';
import { getDefaultDeliveryFeeDzd, getDeliveryFees } from '@/lib/pricing';

export const dynamic = 'force-dynamic';

export default async function StoreLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  const [products, collections, deliveryFee, deliveryFees] = await Promise.all([
    getProducts(),
    getCollections(),
    getDefaultDeliveryFeeDzd(),
    getDeliveryFees(),
  ]);

  return (
    <I18nProvider locale={locale}>
      <CartProvider deliveryFee={deliveryFee} deliveryFees={deliveryFees}>
        <StoreShell collections={collections} products={products}>
          {children}
        </StoreShell>
      </CartProvider>
    </I18nProvider>
  );
}
