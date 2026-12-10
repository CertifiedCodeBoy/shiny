import Link from 'next/link';
import { createProductAction } from '@/app/admin/actions';
import { ProductCategoryFields } from '@/components/admin/ProductCategoryFields';
import { ProductImageUploader } from '@/components/admin/ProductImageUploader';
import { getMediaUploadMode } from '@/lib/media/storage';
import { prisma } from '@/lib/prisma';
import { getRequestI18n } from '@/lib/i18n/server';

const fieldClass =
  'mt-1 h-10 w-full border border-warm-300 bg-transparent px-2 text-sm dark:border-warm-700';

export default async function AdminProductCreatePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const query = await searchParams;
  const { dict } = await getRequestI18n();
  const t = dict.admin.productForm;
  const c = dict.admin.common;
  const [collections, categories] = await Promise.all([
    prisma.collection.findMany({ orderBy: { sortOrder: 'asc' } }),
    prisma.category.findMany({
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      select: { id: true, name: true, slug: true, parentId: true },
    }),
  ]);
  const uploadEnabled = getMediaUploadMode() !== 'disabled';

  return (
    <div className="max-w-4xl">
      <Link
        href="/admin/products"
        className="text-xs uppercase tracking-[0.1em] text-warm-500 underline underline-offset-4 dark:text-warm-400"
      >
        ← {t.back}
      </Link>
      <h1 className="mt-3 font-display text-3xl font-medium">{t.addTitle}</h1>

      {query.error ? (
        <p className="mt-4 border border-primary-300 bg-primary-50 px-4 py-3 text-sm text-primary-900 dark:border-primary-700 dark:bg-primary-950/50 dark:text-primary-100">
          {t.createError}
        </p>
      ) : null}

      <form action={createProductAction} className="mt-6 space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
            {t.name}
            <input name="name" className={fieldClass} required />
          </label>
          <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
            {t.slugOptional}
            <input
              name="slug"
              placeholder={t.slugPlaceholder}
              className={fieldClass}
            />
          </label>
          <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
            {t.price}
            <input
              name="priceDzd"
              type="number"
              min={0}
              className={fieldClass}
              required
            />
          </label>
          <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
            {t.stockQuantity}
            <input
              name="stock"
              type="number"
              min={0}
              defaultValue={10}
              className={fieldClass}
              required
            />
          </label>
          <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
            {t.skuOptional}
            <input
              name="sku"
              placeholder={t.skuPlaceholder}
              className={fieldClass}
            />
          </label>
          <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
            {t.status}
            <select name="status" defaultValue="active" className={fieldClass}>
              <option value="active">{c.published}</option>
              <option value="draft">{c.draft}</option>
            </select>
          </label>
        </div>

        <ProductCategoryFields
          categories={categories}
          collections={collections}
        />

        <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
          {t.descriptionOptional}
          <textarea
            name="description"
            rows={3}
            className="mt-1 w-full border border-warm-300 bg-transparent px-2 py-2 text-sm dark:border-warm-700"
          />
        </label>

        <ProductImageUploader
          initialImages={[]}
          uploadEnabled={uploadEnabled}
        />

        <details className="border border-warm-200 p-4 dark:border-warm-800">
          <summary className="cursor-pointer text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
            {t.additionalDetails}
          </summary>
          <div className="mt-4 space-y-4">
            <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
              {t.details}
              <textarea
                name="details"
                rows={3}
                className="mt-1 w-full border border-warm-300 bg-transparent px-2 py-2 text-sm dark:border-warm-700"
              />
            </label>
            <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
              {t.materials}
              <input name="materials" className={fieldClass} />
            </label>
          </div>
        </details>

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
