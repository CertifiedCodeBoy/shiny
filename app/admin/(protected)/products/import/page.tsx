import Link from 'next/link';
import { ProductImportForm } from '@/components/admin/ProductImportForm';
import { getRequestI18n } from '@/lib/i18n/server';

export default async function AdminProductImportPage() {
  const { dict } = await getRequestI18n();
  const t = dict.admin.import;

  return (
    <div className="max-w-6xl">
      <Link
        href="/admin/products"
        className="text-xs uppercase tracking-[0.1em] text-warm-500 underline underline-offset-4 dark:text-warm-400"
      >
        ← {t.back}
      </Link>
      <h1 className="mt-3 font-display text-3xl font-medium">{t.title}</h1>
      <p className="mt-2 max-w-2xl text-sm leading-7 text-warm-600 dark:text-warm-300">
        {t.intro}
      </p>

      <div className="mt-6">
        <ProductImportForm />
      </div>
    </div>
  );
}
