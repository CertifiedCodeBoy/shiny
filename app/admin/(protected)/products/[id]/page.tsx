import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { updateProductAction } from '@/app/admin/actions';
import { ProductCategoryFields } from '@/components/admin/ProductCategoryFields';
import { ProductImageUploader } from '@/components/admin/ProductImageUploader';
import { CopyBuyLink } from '@/components/admin/CopyBuyLink';
import { getMediaUploadMode } from '@/lib/media/storage';
import { getRequestI18n } from '@/lib/i18n/server';
import { syncR2Catalog } from '@/lib/r2-catalog';

const fieldClass =
  'mt-1 h-10 w-full border border-warm-300 bg-transparent px-2 text-sm dark:border-warm-700';

export default async function AdminProductEditPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const { id } = await params;
  const productIds = await syncR2Catalog();
  if (!productIds.includes(id)) notFound();
  const query = await searchParams;
  const { dict } = await getRequestI18n();
  const t = dict.admin.productForm;
  const c = dict.admin.common;

  const [product, collections, categories] = await Promise.all([
    prisma.product.findUnique({
      where: { id },
      include: { images: { orderBy: { sortOrder: 'asc' } } },
    }),
    prisma.collection.findMany({ orderBy: { sortOrder: 'asc' } }),
    prisma.category.findMany({
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      select: { id: true, name: true, slug: true, parentId: true },
    }),
  ]);
  const uploadEnabled = getMediaUploadMode() !== 'disabled';

  if (!product) {
    notFound();
  }

  return (
    <div className="max-w-4xl">
      <Link
        href="/admin/products"
        className="text-xs uppercase tracking-[0.1em] text-warm-500 underline underline-offset-4 dark:text-warm-400"
      >
        ← {t.back}
      </Link>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-medium">{product.name}</h1>
        <CopyBuyLink slug={product.slug} />
      </div>

      {query.saved ? (
        <p className="mt-4 border border-primary-300 bg-primary-50 px-4 py-3 text-sm text-primary-900 dark:border-primary-700 dark:bg-primary-950/50 dark:text-primary-100">
          {t.saved}
        </p>
      ) : null}
      {query.error ? (
        <p className="mt-4 border border-primary-300 bg-primary-50 px-4 py-3 text-sm text-primary-900 dark:border-primary-700 dark:bg-primary-950/50 dark:text-primary-100">
          {t.editError}
        </p>
      ) : null}

      <form action={updateProductAction} className="mt-6 space-y-5">
        <input type="hidden" name="id" value={product.id} />

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
            {t.name}
            <input
              name="name"
              defaultValue={product.name}
              className={fieldClass}
              required
            />
          </label>
          <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
            {c.slug}
            <input
              name="slug"
              defaultValue={product.slug}
              className={fieldClass}
            />
          </label>
          <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
            {t.price}
            <input
              name="priceDzd"
              type="number"
              min={0}
              defaultValue={product.priceDzd}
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
              defaultValue={product.stock}
              className={fieldClass}
              required
            />
          </label>
          <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
            {t.sku}
            <input
              name="sku"
              defaultValue={product.sku ?? ''}
              className={fieldClass}
            />
          </label>
          <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
            {t.status}
            <select
              name="status"
              defaultValue={product.status}
              className={fieldClass}
            >
              <option value="active">{c.published}</option>
              <option value="draft">{c.draft}</option>
            </select>
          </label>
        </div>

        <ProductCategoryFields
          categories={categories}
          collections={collections}
          initialCategoryId={product.categoryId}
          initialCollectionId={product.collectionId}
        />

        <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
          {t.descriptionOptional}
          <textarea
            name="description"
            defaultValue={product.description}
            rows={3}
            className="mt-1 w-full border border-warm-300 bg-transparent px-2 py-2 text-sm dark:border-warm-700"
          />
        </label>

        <ProductImageUploader
          initialImages={product.images.map((image) => ({
            id: image.id,
            url: image.url,
            alt: image.alt,
          }))}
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
                defaultValue={product.details}
                rows={3}
                className="mt-1 w-full border border-warm-300 bg-transparent px-2 py-2 text-sm dark:border-warm-700"
              />
            </label>
            <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
              {t.materials}
              <input
                name="materials"
                defaultValue={product.materials}
                className={fieldClass}
              />
            </label>
          </div>
        </details>

        <p className="text-xs text-warm-500 dark:text-warm-400">
          {t.stockNote}
        </p>

        <button
          type="submit"
          className="inline-flex h-11 items-center bg-primary-500 px-6 text-xs uppercase tracking-[0.14em] text-white hover:bg-primary-600"
        >
          {t.save}
        </button>
      </form>
    </div>
  );
}
