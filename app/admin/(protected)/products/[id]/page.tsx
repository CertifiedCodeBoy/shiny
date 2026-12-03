import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { updateProductAction } from '@/app/admin/actions';
import { ProductCategoryFields } from '@/components/admin/ProductCategoryFields';
import { CopyBuyLink } from '@/components/admin/CopyBuyLink';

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
  const query = await searchParams;

  const [product, collections, categories] = await Promise.all([
    prisma.product.findUnique({
      where: { id },
      include: { images: { orderBy: { sortOrder: 'asc' } } },
    }),
    prisma.collection.findMany({ orderBy: { sortOrder: 'asc' } }),
    prisma.category.findMany({
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      select: { id: true, name: true, parentId: true },
    }),
  ]);

  if (!product) {
    notFound();
  }

  return (
    <div className="max-w-4xl">
      <Link
        href="/admin/products"
        className="text-xs uppercase tracking-[0.1em] text-warm-500 underline underline-offset-4 dark:text-warm-400"
      >
        ← Products
      </Link>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-medium">{product.name}</h1>
        <CopyBuyLink slug={product.slug} />
      </div>

      {query.saved ? (
        <p className="mt-4 border border-primary-300 bg-primary-50 px-4 py-3 text-sm text-primary-900 dark:border-primary-700 dark:bg-primary-950/50 dark:text-primary-100">
          Product saved.
        </p>
      ) : null}
      {query.error ? (
        <p className="mt-4 border border-primary-300 bg-primary-50 px-4 py-3 text-sm text-primary-900 dark:border-primary-700 dark:bg-primary-950/50 dark:text-primary-100">
          Could not save. Check the required fields.
        </p>
      ) : null}

      <form action={updateProductAction} className="mt-6 space-y-5">
        <input type="hidden" name="id" value={product.id} />

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
            Product name
            <input
              name="name"
              defaultValue={product.name}
              className={fieldClass}
              required
            />
          </label>
          <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
            Slug
            <input
              name="slug"
              defaultValue={product.slug}
              className={fieldClass}
            />
          </label>
          <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
            Price (DA)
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
            Stock quantity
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
            SKU
            <input
              name="sku"
              defaultValue={product.sku ?? ''}
              className={fieldClass}
            />
          </label>
          <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
            Collection (optional)
            <select
              name="collectionId"
              defaultValue={product.collectionId ?? ''}
              className={fieldClass}
            >
              <option value="">No collection</option>
              {collections.map((collection) => (
                <option key={collection.id} value={collection.id}>
                  {collection.name}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
            Status
            <select
              name="status"
              defaultValue={product.status}
              className={fieldClass}
            >
              <option value="active">Published</option>
              <option value="draft">Draft</option>
            </select>
          </label>
        </div>

        <ProductCategoryFields
          categories={categories}
          initialCategoryId={product.categoryId}
        />

        <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
          Description (optional)
          <textarea
            name="description"
            defaultValue={product.description}
            rows={3}
            className="mt-1 w-full border border-warm-300 bg-transparent px-2 py-2 text-sm dark:border-warm-700"
          />
        </label>

        <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
          Image URLs (one per line)
          <textarea
            name="images"
            defaultValue={product.images.map((image) => image.url).join('\n')}
            rows={4}
            className="mt-1 w-full border border-warm-300 bg-transparent px-2 py-2 text-sm dark:border-warm-700"
          />
        </label>

        <details className="border border-warm-200 p-4 dark:border-warm-800">
          <summary className="cursor-pointer text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
            Additional details (optional)
          </summary>
          <div className="mt-4 space-y-4">
            <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
              Details
              <textarea
                name="details"
                defaultValue={product.details}
                rows={3}
                className="mt-1 w-full border border-warm-300 bg-transparent px-2 py-2 text-sm dark:border-warm-700"
              />
            </label>
            <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
              Materials
              <input
                name="materials"
                defaultValue={product.materials}
                className={fieldClass}
              />
            </label>
          </div>
        </details>

        <p className="text-xs text-warm-500 dark:text-warm-400">
          Changes to stock are recorded automatically in inventory history.
        </p>

        <button
          type="submit"
          className="inline-flex h-11 items-center bg-primary-500 px-6 text-xs uppercase tracking-[0.14em] text-white hover:bg-primary-600"
        >
          Save product
        </button>
      </form>
    </div>
  );
}
