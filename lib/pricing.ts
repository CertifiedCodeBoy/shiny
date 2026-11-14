import type { Locale } from './i18n/config';
import { prisma } from './prisma';
import { wilayas } from '@/data/shiny/wilayas';

export const DEFAULT_DELIVERY_FEE_DZD = 500;

const DELIVERY_FEE_KEY = 'delivery_fee_dzd';
const DELIVERY_FEES_KEY = 'delivery_fees';

export type DeliveryFees = Record<string, number>;

const currencyLabels: Record<Locale, string> = {
  fr: 'DA',
  en: 'DZD',
  ar: 'دج',
};

function parseAmount(value: unknown, fallback: number): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? Math.round(parsed) : fallback;
}

export async function getDefaultDeliveryFeeDzd(): Promise<number> {
  try {
    const setting = await prisma.storeSetting.findUnique({
      where: { key: DELIVERY_FEE_KEY },
    });
    return parseAmount(setting?.value, DEFAULT_DELIVERY_FEE_DZD);
  } catch {
    return DEFAULT_DELIVERY_FEE_DZD;
  }
}

export async function getDeliveryFees(): Promise<DeliveryFees> {
  const [defaultFee, setting] = await Promise.all([
    getDefaultDeliveryFeeDzd(),
    prisma.storeSetting
      .findUnique({ where: { key: DELIVERY_FEES_KEY } })
      .catch(() => null),
  ]);

  let stored: Record<string, unknown> = {};
  if (setting?.value) {
    try {
      const parsed = JSON.parse(setting.value);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        stored = parsed as Record<string, unknown>;
      }
    } catch {
      stored = {};
    }
  }

  return Object.fromEntries(
    wilayas.map((wilaya) => [wilaya, parseAmount(stored[wilaya], defaultFee)]),
  );
}

export async function getDeliveryFeeDzd(wilaya?: string): Promise<number> {
  if (!wilaya) {
    return getDefaultDeliveryFeeDzd();
  }

  const fees = await getDeliveryFees();
  return fees[wilaya] ?? (await getDefaultDeliveryFeeDzd());
}

export function formatDzd(value: number, locale: Locale = 'fr'): string {
  const numberLocale =
    locale === 'ar' ? 'ar-DZ' : locale === 'en' ? 'en-DZ' : 'fr-DZ';

  return `${new Intl.NumberFormat(numberLocale, {
    maximumFractionDigits: 0,
  }).format(value)} ${currencyLabels[locale]}`;
}
