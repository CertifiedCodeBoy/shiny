import { I18nProvider } from '@/components/shiny/I18nProvider';
import { getDirection } from '@/lib/i18n/config';
import { getRequestLocale } from '@/lib/i18n/server';

export default async function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await getRequestLocale();

  return (
    <I18nProvider locale={locale}>
      <div dir={getDirection(locale)} className="min-h-screen">
        {children}
      </div>
    </I18nProvider>
  );
}
