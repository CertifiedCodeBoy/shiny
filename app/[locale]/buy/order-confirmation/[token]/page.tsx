import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { OrderConfirmationContent } from '@/components/shiny/OrderConfirmationContent';
import { prisma } from '@/lib/prisma';
import { defaultLocale, isLocale } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n/dictionaries';

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function DirectOrderConfirmationPage({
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

  return <OrderConfirmationContent order={order} locale={locale} dict={dict} />;
}
