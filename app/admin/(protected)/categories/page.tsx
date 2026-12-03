import Link from 'next/link';
import {
  createCategoryAction,
  deleteCategoryAction,
  updateCategoryAction,
} from '@/app/admin/actions';
import { prisma } from '@/lib/prisma';

const fieldClass =
  'mt-1 h-10 w-full border border-warm-300 bg-transparent px-2 text-sm dark:border-warm-700';

export default async function AdminCategoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const query = await searchParams;
  const categories = await prisma.category.findMany({
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
  });

  const childrenByParent = new Map<
    string | null,
    (typeof categories)[number][]
  >();
  for (const category of categories) {
    const siblings = childrenByParent.get(category.parentId) ?? [];
    siblings.push(category);
    childrenByParent.set(category.parentId, siblings);
  }

  const rows: { category: (typeof categories)[number]; depth: number }[] = [];
  const visited = new Set<string>();
  const walk = (parentId: string | null, depth: number) => {
    for (const category of childrenByParent.get(parentId) ?? []) {
      if (visited.has(category.id)) {
        continue;
      }
      visited.add(category.id);
      rows.push({ category, depth });
      walk(category.id, depth + 1);
    }
  };
  walk(null, 0);
  for (const category of categories) {
    if (!visited.has(category.id)) {
      rows.push({ category, depth: 0 });
    }
  }

  return (
    <div className="max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-medium">Categories</h1>
          <p className="mt-2 text-sm text-warm-600 dark:text-warm-300">
            Manage the storefront hierarchy. Empty categories stay hidden from
            customers until they contain published products, except Autres,
            which is always visible for uncategorized products.
          </p>
        </div>
        <Link
          href="/admin/categories/new"
          className="inline-flex h-10 items-center bg-primary-500 px-4 text-xs uppercase tracking-[0.14em] text-white hover:bg-primary-600"
        >
          Add category
        </Link>
      </div>

      {query.saved ? (
        <p className="mt-6 border border-primary-300 bg-primary-50 px-4 py-3 text-sm text-primary-900 dark:border-primary-700 dark:bg-primary-950/50 dark:text-primary-100">
          Category saved.
        </p>
      ) : null}
      {query.error ? (
        <p className="mt-6 border border-primary-300 bg-primary-50 px-4 py-3 text-sm text-primary-900 dark:border-primary-700 dark:bg-primary-950/50 dark:text-primary-100">
          Could not save category. Check the name and unique slug.
        </p>
      ) : null}

      <div className="mt-8 space-y-4">
        {rows.map(({ category, depth }) => (
          <div
            key={category.id}
            className="border border-warm-200 bg-warm-50 p-4 dark:border-warm-800 dark:bg-warm-900"
            style={{ marginInlineStart: `${depth * 20}px` }}
          >
            <form
              action={updateCategoryAction}
              className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
            >
              <input type="hidden" name="id" value={category.id} />
              <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
                Name
                <input
                  name="name"
                  defaultValue={category.name}
                  className={fieldClass}
                  required
                />
              </label>
              <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
                Slug
                <input
                  name="slug"
                  defaultValue={category.slug}
                  className={fieldClass}
                  required
                />
              </label>
              <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
                Parent
                <select
                  name="parentId"
                  defaultValue={category.parentId ?? ''}
                  className={fieldClass}
                >
                  <option value="">Root category</option>
                  {categories
                    .filter((candidate) => candidate.id !== category.id)
                    .map((candidate) => (
                      <option key={candidate.id} value={candidate.id}>
                        {candidate.name}
                      </option>
                    ))}
                </select>
              </label>
              <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
                Sort order
                <input
                  name="sortOrder"
                  type="number"
                  defaultValue={category.sortOrder}
                  className={fieldClass}
                />
              </label>
              <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
                Image URL
                <input
                  name="image"
                  defaultValue={category.image ?? ''}
                  className={fieldClass}
                />
              </label>
              <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
                Active
                <select
                  name="active"
                  defaultValue={String(category.active)}
                  className={fieldClass}
                >
                  <option value="true">Active</option>
                  <option value="false">Hidden</option>
                </select>
              </label>
              <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300 sm:col-span-2">
                Description
                <input
                  name="description"
                  defaultValue={category.description ?? ''}
                  className={fieldClass}
                />
              </label>
              <div className="flex items-end">
                <button
                  type="submit"
                  className="inline-flex h-10 items-center bg-primary-500 px-5 text-xs uppercase tracking-[0.14em] text-white hover:bg-primary-600"
                >
                  Save
                </button>
              </div>
            </form>
            <form action={deleteCategoryAction} className="mt-3">
              <input type="hidden" name="id" value={category.id} />
              <button
                type="submit"
                className="text-[0.6875rem] uppercase tracking-[0.12em] text-warm-500 underline underline-offset-4 transition-colors hover:text-primary-600 dark:text-warm-400 dark:hover:text-primary-300"
              >
                Delete
              </button>
            </form>
          </div>
        ))}
      </div>
    </div>
  );
}
