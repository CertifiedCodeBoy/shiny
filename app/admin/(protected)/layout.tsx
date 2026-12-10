import Link from 'next/link';
import { requireAdmin } from '@/lib/auth';
import { getDirection } from '@/lib/i18n/config';
import { getRequestI18n } from '@/lib/i18n/server';
import { logoutAction } from '../actions';
import { BrandWordmark } from '@/components/shiny/BrandWordmark';
import { LanguageSwitcher } from '@/components/shiny/LanguageSwitcher';

export const dynamic = 'force-dynamic';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireAdmin();
  const { locale, dict } = await getRequestI18n();
  const dir = getDirection(locale);
  const t = dict.admin;

  const nav = [
    { label: t.nav.dashboard, href: '/admin' },
    { label: t.nav.products, href: '/admin/products' },
    { label: t.nav.categories, href: '/admin/categories' },
    { label: t.nav.collections, href: '/admin/collections' },
    { label: t.nav.orders, href: '/admin/orders' },
    { label: t.nav.settings, href: '/admin/settings' },
  ];

  return (
    <div
      dir={dir}
      className="min-h-screen w-full bg-warm-100 text-warm-900 dark:bg-warm-950 dark:text-warm-100"
    >
      <header className="border-b border-warm-200 bg-warm-50 dark:border-warm-800 dark:bg-warm-900">
        <div className="mx-auto flex w-full max-w-[1400px] flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <Link href="/admin" aria-label={t.nav.home}>
              <BrandWordmark className="text-3xl" />
            </Link>
            <span className="text-[0.625rem] uppercase tracking-[0.16em] text-warm-500 dark:text-warm-400">
              {t.nav.label}
            </span>
          </div>
          <div className="flex items-center gap-4 text-xs text-warm-500 dark:text-warm-400">
            <span>{session.email}</span>
            <Link href="/store" className="underline underline-offset-4">
              {t.nav.viewStore}
            </Link>
            <form action={logoutAction}>
              <button type="submit" className="underline underline-offset-4">
                {t.nav.logout}
              </button>
            </form>
          </div>
        </div>
        <nav
          aria-label={t.nav.navigation}
          className="mx-auto flex w-full max-w-[1400px] flex-wrap gap-1 px-4 pb-3 sm:px-6 lg:px-8"
        >
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="px-3 py-2 text-xs uppercase tracking-[0.1em] text-warm-600 transition-colors hover:bg-warm-100 hover:text-primary-600 dark:text-warm-300 dark:hover:bg-warm-800 dark:hover:text-primary-300"
            >
              {item.label}
            </Link>
          ))}
          <div className="ms-auto">
            <LanguageSwitcher mode="cookie" />
          </div>
        </nav>
      </header>
      <main className="mx-auto w-full max-w-[1400px] px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}
