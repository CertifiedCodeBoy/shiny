import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CheckCircle2 } from 'lucide-react';
import { LocaleLink } from '@/components/shiny/LocaleLink';
import { prisma } from '@/lib/prisma';
import { formatPrice, primaryButton } from '@/lib/shiny';
import { defaultLocale, isLocale } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { buildStoreMetadata } from '@/lib/i18n/metadata';
import { ClearCartOnMount } from '@/components/shiny/ClearCartOnMount';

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
    <div className="mx-auto w-full max-w-[900px] px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <ClearCartOnMount />

      <div className="flex flex-col items-center text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-primary-100 text-primary-700 dark:bg-primary-950 dark:text-primary-200">
          <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
        </span>
        <h1 className="mt-6 font-display text-3xl font-medium tracking-[-0.02em] sm:text-4xl">
          {dict.order.thankYou.replace(
            '{name}',
            order.customerName.split(' ')[0],
          )}
        </h1>
        <p className="mt-3 max-w-lg text-sm leading-7 text-warm-600 dark:text-warm-300">
          {dict.order.received.replace('{phone}', order.customerPhone)}
        </p>
        <p className="mt-4 border border-warm-200 px-4 py-2 text-xs uppercase tracking-[0.14em] text-warm-600 dark:border-warm-800 dark:text-warm-300">
          {dict.order.reference}: {order.reference}
        </p>
      </div>

      <div className="mt-10 border border-warm-200 bg-warm-100 p-6 dark:border-warm-800 dark:bg-warm-900">
        <h2 className="font-display text-2xl font-medium">
          {dict.order.summary}
        </h2>
        <ul className="mt-4 divide-y divide-warm-200 dark:divide-warm-800">
          {order.items.map((item) => (
            <li
              key={item.id}
              className="flex flex-wrap items-baseline justify-between gap-2 py-3 text-sm"
            >
              <span className="text-warm-700 dark:text-warm-200">
                {item.productName} · {item.metal}
                {item.size ? ` · ${item.size}` : ''} × {item.quantity}
              </span>
              <span>{formatPrice(item.lineTotalDzd, locale)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex items-baseline justify-between border-t border-warm-200 pt-4 dark:border-warm-800">
          <span className="font-display text-xl font-medium">
            {dict.order.total}
          </span>
          <span className="font-display text-xl font-medium">
            {formatPrice(order.totalDzd, locale)}
          </span>
        </div>
      </div>

      <div className="mt-8 grid gap-6 text-sm leading-7 text-warm-600 dark:text-warm-300 sm:grid-cols-2">
        <div>
          <h2 className="font-display text-lg font-medium text-warm-900 dark:text-warm-100">
            {dict.order.deliveryDetails}
          </h2>
          <p className="mt-2">
            {order.customerName}
            <br />
            {order.address}
            <br />
            {order.commune}, {order.wilaya}
          </p>
        </div>
        <div>
          <h2 className="font-display text-lg font-medium text-warm-900 dark:text-warm-100">
            {dict.order.next}
          </h2>
          <p className="mt-2">{dict.order.nextText}</p>
        </div>
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <LocaleLink href="/store/collections" className={primaryButton}>
          {dict.order.continueShopping}
        </LocaleLink>
      </div>
    </div>
  );
}
