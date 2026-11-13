import type { Locale } from './i18n/config';
import { prisma } from './prisma';

export const DEFAULT_DELIVERY_FEE_DZD = 500;

const currencyLabels: Record<Locale, string> = {
  fr: 'DA',
  en: 'DZD',
  ar: 'دج',
};

export async function getDeliveryFeeDzd(): Promise<number> {
  try {
    const setting = await prisma.storeSetting.findUnique({
      where: { key: 'delivery_fee_dzd' },
    });
    const parsed = Number(setting?.value);
    return Number.isFinite(parsed) && parsed >= 0
      ? Math.round(parsed)
      : DEFAULT_DELIVERY_FEE_DZD;
  } catch {
    return DEFAULT_DELIVERY_FEE_DZD;
  }
}

export function formatDzd(value: number, locale: Locale = 'fr'): string {
  const numberLocale =
    locale === 'ar' ? 'ar-DZ' : locale === 'en' ? 'en-DZ' : 'fr-DZ';

  return `${new Intl.NumberFormat(numberLocale, {
    maximumFractionDigits: 0,
  }).format(value)} ${currencyLabels[locale]}`;
}
