import Link from 'next/link';
import { createCategoryAction } from '@/app/admin/actions';
import { prisma } from '@/lib/prisma';
import { getRequestI18n } from '@/lib/i18n/server';

const fieldClass =
  'mt-1 h-10 w-full border border-warm-300 bg-transparent px-2 text-sm dark:border-warm-700';

export default async function AdminCategoryCreatePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const query = await searchParams;
  const { dict } = await getRequestI18n();
  const t = dict.admin.categories;
  const c = dict.admin.common;
  const categories = await prisma.category.findMany({
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
  });

  return (
    <div className="max-w-3xl">
      <Link
        href="/admin/categories"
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

      <form action={createCategoryAction} className="mt-6 space-y-5">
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
            {t.parent}
            <select name="parentId" className={fieldClass}>
              <option value="">{c.rootCategory}</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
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
          <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
            {c.imageUrl}
            <input name="image" className={fieldClass} />
          </label>
          <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
            {c.active}
            <select name="active" defaultValue="true" className={fieldClass}>
              <option value="true">{c.active}</option>
              <option value="false">{c.hidden}</option>
            </select>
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
          className="inline-flex h-11 items-center bg-primary-500 px-6 text-xs uppercase tracking-[0.14em] text-white hover:bg-primary-600"
        >
          {t.create}
        </button>
      </form>
    </div>
  );
}
