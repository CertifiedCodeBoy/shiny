import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { updateCollectionAction } from '@/app/admin/actions';
import { getRequestI18n } from '@/lib/i18n/server';

const fieldClass =
  'mt-1 h-9 w-full border border-warm-300 bg-transparent px-2 text-sm dark:border-warm-700';

export default async function AdminCollectionsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const query = await searchParams;
  const { dict } = await getRequestI18n();
  const t = dict.admin.collections;
  const c = dict.admin.common;
  const collections = await prisma.collection.findMany({
    orderBy: { sortOrder: 'asc' },
  });

  return (
    <div className="max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-medium">{t.title}</h1>
          <p className="mt-2 text-sm text-warm-600 dark:text-warm-300">
            {t.intro}
          </p>
        </div>
        <Link
          href="/admin/collections/new"
          className="inline-flex h-10 items-center bg-primary-500 px-5 text-xs uppercase tracking-[0.12em] text-white hover:bg-primary-600"
        >
          {t.add}
        </Link>
      </div>

      {query.saved ? (
        <p className="mt-4 border border-primary-300 bg-primary-50 px-4 py-3 text-sm text-primary-900 dark:border-primary-700 dark:bg-primary-950/50 dark:text-primary-100">
          {t.saved}
        </p>
      ) : null}
      {query.error ? (
        <p className="mt-4 border border-primary-300 bg-primary-50 px-4 py-3 text-sm text-primary-900 dark:border-primary-700 dark:bg-primary-950/50 dark:text-primary-100">
          {t.saveError}
        </p>
      ) : null}

      <div className="mt-6 space-y-6">
        {collections.map((collection) => (
          <form
            key={collection.id}
            action={updateCollectionAction}
            className="border border-warm-200 bg-warm-50 p-4 dark:border-warm-800 dark:bg-warm-900"
          >
            <input type="hidden" name="id" value={collection.id} />
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
                {c.name}
                <input name="name" defaultValue={collection.name} className={fieldClass} required />
              </label>
              <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
                {c.slug}
                <input name="slug" defaultValue={collection.slug} className={fieldClass} required />
              </label>
              <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
                {c.imageUrl}
                <input name="image" defaultValue={collection.image ?? ''} className={fieldClass} />
              </label>
              <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
                {c.sortOrder}
                <input
                  name="sortOrder"
                  type="number"
                  defaultValue={collection.sortOrder}
                  className={fieldClass}
                />
              </label>
            </div>
            <label className="mt-3 block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
              {c.description}
              <textarea
                name="description"
                defaultValue={collection.description ?? ''}
                rows={2}
                className="mt-1 w-full border border-warm-300 bg-transparent px-2 py-2 text-sm dark:border-warm-700"
              />
            </label>
            <button
              type="submit"
              className="mt-3 inline-flex h-9 items-center bg-primary-500 px-4 text-[0.6875rem] uppercase tracking-[0.12em] text-white hover:bg-primary-600"
            >
              {c.save}
            </button>
          </form>
        ))}
      </div>
    </div>
  );
}
