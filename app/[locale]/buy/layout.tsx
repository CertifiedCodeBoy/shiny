import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BrandWordmark } from '@/components/shiny/BrandWordmark';
import { I18nProvider } from '@/components/shiny/I18nProvider';
import { LanguageSwitcher } from '@/components/shiny/LanguageSwitcher';
import { isLocale, localizedPath } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n/dictionaries';

export default async function BuyLayout({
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

  const dict = getDictionary(locale);

  return (
    <I18nProvider locale={locale}>
      <div className="flex min-h-screen w-full flex-col bg-warm-50 text-warm-900 dark:bg-warm-950 dark:text-warm-100">
        <header className="border-b border-warm-200 bg-warm-50/95 dark:border-warm-800 dark:bg-warm-950/95">
          <div className="mx-auto flex w-full max-w-[1100px] items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
            <Link
              href={localizedPath(locale, '/store')}
              aria-label={dict.nav.homeAria}
              className="inline-flex"
            >
              <BrandWordmark className="text-3xl" />
            </Link>
            <div className="flex items-center gap-4">
              <span className="text-[0.625rem] uppercase tracking-[0.16em] text-primary-600 dark:text-primary-300">
                {dict.checkout.title}
              </span>
              <LanguageSwitcher />
            </div>
          </div>
        </header>

        <main className="flex-1">{children}</main>

        <footer className="border-t border-warm-200 bg-warm-50 dark:border-warm-800 dark:bg-warm-950">
          <div className="mx-auto flex w-full max-w-[1100px] flex-wrap items-center justify-between gap-3 px-4 py-6 text-xs text-warm-500 dark:text-warm-400 sm:px-6 lg:px-8">
            <span>{dict.footer.deliveryNote}</span>
            <Link
              href={localizedPath(locale, '/store')}
              className="uppercase tracking-[0.12em] underline underline-offset-4"
            >
              {dict.footer.titles.Catalog}
            </Link>
          </div>
        </footer>
      </div>
    </I18nProvider>
  );
}
