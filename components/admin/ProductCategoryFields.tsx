'use client';

import { useMemo, useState } from 'react';

type CategoryOption = {
  id: string;
  name: string;
  parentId: string | null;
};

const fieldClass =
  'mt-1 h-10 w-full border border-warm-300 bg-transparent px-2 text-sm dark:border-warm-700';

export function ProductCategoryFields({
  categories,
  initialCategoryId,
}: {
  categories: CategoryOption[];
  initialCategoryId?: string | null;
}) {
  const initial = categories.find(
    (category) => category.id === initialCategoryId,
  );
  const [rootId, setRootId] = useState(initial?.parentId ?? initial?.id ?? '');
  const [subId, setSubId] = useState(initial?.parentId ? initial.id : '');

  const roots = useMemo(
    () => categories.filter((category) => !category.parentId),
    [categories],
  );
  const subcategories = useMemo(
    () => categories.filter((category) => category.parentId === rootId),
    [categories, rootId],
  );
  const categoryId = subId || rootId;

  return (
    <div className="space-y-4 border border-warm-200 bg-warm-50 p-4 dark:border-warm-800 dark:bg-warm-900">
      <input type="hidden" name="categoryId" value={categoryId} />

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
          Category (optional)
          <select
            value={rootId}
            onChange={(event) => {
              setRootId(event.target.value);
              setSubId('');
            }}
            className={fieldClass}
          >
            <option value="">No category</option>
            {roots.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
          Subcategory (optional)
          <select
            value={subId}
            onChange={(event) => setSubId(event.target.value)}
            disabled={!rootId || subcategories.length === 0}
            className={`${fieldClass} disabled:opacity-50`}
          >
            <option value="">No subcategory</option>
            {subcategories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid gap-4 border-t border-warm-200 pt-4 dark:border-warm-800 sm:grid-cols-2">
        <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
          Or create a new category
          <input
            name="newCategoryName"
            placeholder="e.g. New arrivals"
            className={fieldClass}
          />
        </label>
        <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
          Place new category under
          <select name="newCategoryParentId" className={fieldClass}>
            <option value="">Root category</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="text-xs text-warm-500 dark:text-warm-400">
        Products with no category are placed in Autres. If you choose a
        top-level category without a subcategory, the product is placed in that
        category's Autres subcategory.
      </p>
    </div>
  );
}
