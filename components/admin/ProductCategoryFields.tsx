'use client';

import { useMemo, useState } from 'react';
import { isJewelryCategoryPath } from '@/lib/categories';
import { useI18n } from '@/components/shiny/I18nProvider';

type CategoryOption = {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
};

type CollectionOption = {
  id: string;
  name: string;
};

const fieldClass =
  'mt-1 h-10 w-full border border-warm-300 bg-transparent px-2 text-sm dark:border-warm-700';

export function ProductCategoryFields({
  categories,
  collections,
  initialCategoryId,
  initialCollectionId,
}: {
  categories: CategoryOption[];
  collections: CollectionOption[];
  initialCategoryId?: string | null;
  initialCollectionId?: string | null;
}) {
  const { dict } = useI18n();
  const t = dict.admin.productCategory;
  const c = dict.admin.common;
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
  const showCollection = isJewelryCategoryPath(categoryId, categories);

  return (
    <div className="space-y-4 border border-warm-200 bg-warm-50 p-4 dark:border-warm-800 dark:bg-warm-900">
      <input type="hidden" name="categoryId" value={categoryId} />

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
          {t.categoryOptional}
          <select
            value={rootId}
            onChange={(event) => {
              setRootId(event.target.value);
              setSubId('');
            }}
            className={fieldClass}
          >
            <option value="">{c.noCategory}</option>
            {roots.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
          {t.subcategoryOptional}
          <select
            value={subId}
            onChange={(event) => setSubId(event.target.value)}
            disabled={!rootId || subcategories.length === 0}
            className={`${fieldClass} disabled:opacity-50`}
          >
            <option value="">{c.noSubcategory}</option>
            {subcategories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      {showCollection ? (
        <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
          {t.collectionOptional}
          <select
            name="collectionId"
            defaultValue={initialCollectionId ?? ''}
            className={fieldClass}
          >
            <option value="">{c.noCollection}</option>
            {collections.map((collection) => (
              <option key={collection.id} value={collection.id}>
                {collection.name}
              </option>
            ))}
          </select>
        </label>
      ) : (
        <input type="hidden" name="collectionId" value="" />
      )}

      <p className="text-xs text-warm-500 dark:text-warm-400">{t.help}</p>
    </div>
  );
}
