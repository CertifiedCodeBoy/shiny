import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ClearCartOnMount } from '@/components/shiny/ClearCartOnMount';
import { OrderConfirmationContent } from '@/components/shiny/OrderConfirmationContent';
import { prisma } from '@/lib/prisma';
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

  return {
    ...buildStoreMetadata({
      locale,
      path: '/store/order-confirmation',
      title: dict.meta.confirmationTitle,
      description: dict.order.received.replace('{phone}', ''),
    }),
    robots: { index: false, follow: false },
  };
}

export default async function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ locale: string; token: string }>;
}) {
  const { locale: rawLocale, token } = await params;
  const locale = isLocale(rawLocale) ? rawLocale : defaultLocale;
  const dict = getDictionary(locale);
  const order = await prisma.order.findUnique({
    where: { token },
    include: { items: true },
  });

  if (!order) {
    notFound();
  }

  return (
    <>
      <ClearCartOnMount />
      <OrderConfirmationContent order={order} locale={locale} dict={dict} />
    </>
  );
}
