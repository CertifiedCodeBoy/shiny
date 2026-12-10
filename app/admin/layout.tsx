import { I18nProvider } from '@/components/shiny/I18nProvider';
import { getRequestLocale } from '@/lib/i18n/server';

export default async function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await getRequestLocale();

  return <I18nProvider locale={locale}>{children}</I18nProvider>;
}
