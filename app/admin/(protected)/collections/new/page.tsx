import Link from 'next/link';
import { createCollectionAction } from '@/app/admin/actions';
import { getRequestI18n } from '@/lib/i18n/server';

const fieldClass =
  'mt-1 h-10 w-full border border-warm-300 bg-transparent px-2 text-sm dark:border-warm-700';

export default async function AdminCollectionCreatePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const query = await searchParams;
  const { dict } = await getRequestI18n();
  const t = dict.admin.collections;
  const c = dict.admin.common;

  return (
    <div className="max-w-2xl">
      <Link
        href="/admin/collections"
        className="text-xs uppercase tracking-[0.1em] text-warm-500 underline underline-offset-4 dark:text-warm-400"
      >
        ← {t.title}
      </Link>
      <h1 className="mt-3 font-display text-3xl font-medium">
        {t.createTitle}
      </h1>

      {query.error ? (
        <p className="mt-4 border border-primary-300 bg-primary-50 px-4 py-3 text-sm text-primary-900 dark:border-primary-700 dark:bg-primary-950/50 dark:text-primary-100">
          {t.createError}
        </p>
      ) : null}

      <form
        action={createCollectionAction}
        className="mt-6 space-y-4 border border-warm-200 bg-warm-50 p-5 dark:border-warm-800 dark:bg-warm-900"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
            {c.name}
            <input name="name" className={fieldClass} required />
          </label>
          <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
            {c.slug}
            <input
              name="slug"
              placeholder={t.slugPlaceholder}
              className={fieldClass}
              required
            />
          </label>
          <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
            {c.imageUrl}
            <input name="image" className={fieldClass} />
          </label>
          <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
            {c.sortOrder}
            <input
              name="sortOrder"
              type="number"
              defaultValue={0}
              className={fieldClass}
            />
          </label>
        </div>
        <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
          {c.description}
          <textarea
            name="description"
            rows={3}
            className="mt-1 w-full border border-warm-300 bg-transparent px-2 py-2 text-sm dark:border-warm-700"
          />
        </label>
        <button
          type="submit"
          className="inline-flex h-10 items-center bg-primary-500 px-5 text-xs uppercase tracking-[0.12em] text-white hover:bg-primary-600"
        >
          {t.create}
        </button>
      </form>
    </div>
  );
}
