import type { Locale } from './i18n/config';
import { formatDzd } from './pricing';

export const formatPrice = (value: number, locale: Locale = 'fr') =>
  formatDzd(value, locale);

export const primaryButton =
  'inline-flex h-12 items-center justify-center bg-primary-500 px-6 text-xs font-medium uppercase tracking-[0.16em] text-white transition-colors hover:bg-primary-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 focus-visible:ring-offset-2 focus-visible:ring-offset-warm-50 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-primary-400 dark:text-warm-950 dark:hover:bg-primary-300 dark:focus-visible:ring-offset-warm-950';

export const secondaryButton =
  'inline-flex h-12 items-center justify-center border border-warm-800 px-6 text-xs font-medium uppercase tracking-[0.16em] text-warm-900 transition-colors hover:bg-warm-900 hover:text-warm-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-warm-700 focus-visible:ring-offset-2 focus-visible:ring-offset-warm-50 dark:border-warm-200 dark:text-warm-100 dark:hover:bg-warm-100 dark:hover:text-warm-950 dark:focus-visible:ring-offset-warm-950';

export const outlinePrimaryButton =
  'inline-flex h-12 items-center justify-center border border-primary-500 px-6 text-xs font-medium uppercase tracking-[0.16em] text-primary-600 transition-colors hover:bg-primary-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 focus-visible:ring-offset-2 focus-visible:ring-offset-warm-50 dark:border-primary-400 dark:text-primary-300 dark:hover:bg-primary-950/40 dark:focus-visible:ring-offset-warm-950';

export const iconButton =
  'inline-flex h-10 w-10 items-center justify-center text-warm-900 transition-colors hover:text-primary-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 focus-visible:ring-offset-2 focus-visible:ring-offset-warm-50 dark:text-warm-100 dark:hover:text-primary-300 dark:focus-visible:ring-offset-warm-950';

export const sectionTitle =
  'font-display text-3xl font-medium leading-tight tracking-[-0.01em] sm:text-4xl';
