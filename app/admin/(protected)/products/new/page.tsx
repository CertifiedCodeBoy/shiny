import Link from 'next/link';
import { createProductAction } from '@/app/admin/actions';
import { ProductCategoryFields } from '@/components/admin/ProductCategoryFields';
import { prisma } from '@/lib/prisma';

const fieldClass =
  'mt-1 h-10 w-full border border-warm-300 bg-transparent px-2 text-sm dark:border-warm-700';

export default async function AdminProductCreatePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const query = await searchParams;
  const [collections, categories] = await Promise.all([
    prisma.collection.findMany({ orderBy: { sortOrder: 'asc' } }),
    prisma.category.findMany({
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      select: { id: true, name: true, parentId: true },
    }),
  ]);

  return (
    <div className="max-w-4xl">
      <Link
        href="/admin/products"
        className="text-xs uppercase tracking-[0.1em] text-warm-500 underline underline-offset-4 dark:text-warm-400"
      >
        ← Products
      </Link>
      <h1 className="mt-3 font-display text-3xl font-medium">Add product</h1>

      {query.error ? (
        <p className="mt-4 border border-primary-300 bg-primary-50 px-4 py-3 text-sm text-primary-900 dark:border-primary-700 dark:bg-primary-950/50 dark:text-primary-100">
          Could not create the product. Check the name, price, stock and unique
          fields.
        </p>
      ) : null}

      <form action={createProductAction} className="mt-6 space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
            Product name
            <input name="name" className={fieldClass} required />
          </label>
          <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
            Slug (optional)
            <input
              name="slug"
              placeholder="Generated from the name when empty"
              className={fieldClass}
            />
          </label>
          <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
            Price (DA)
            <input
              name="priceDzd"
              type="number"
              min={0}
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
              defaultValue={10}
              className={fieldClass}
              required
            />
          </label>
          <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
            SKU (optional)
            <input
              name="sku"
              placeholder="Generated automatically when empty"
              className={fieldClass}
            />
          </label>
          <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
            Collection (optional)
            <select name="collectionId" className={fieldClass}>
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
            <select name="status" defaultValue="active" className={fieldClass}>
              <option value="active">Published</option>
              <option value="draft">Draft</option>
            </select>
          </label>
        </div>

        <ProductCategoryFields categories={categories} />

        <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
          Description (optional)
          <textarea
            name="description"
            rows={3}
            className="mt-1 w-full border border-warm-300 bg-transparent px-2 py-2 text-sm dark:border-warm-700"
          />
        </label>

        <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
          Image URLs (one per line, optional)
          <textarea
            name="images"
            rows={4}
            placeholder="https://example.com/image.jpg"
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
                rows={3}
                className="mt-1 w-full border border-warm-300 bg-transparent px-2 py-2 text-sm dark:border-warm-700"
              />
            </label>
            <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
              Materials
              <input name="materials" className={fieldClass} />
            </label>
          </div>
        </details>

        <button
          type="submit"
          className="inline-flex h-11 items-center bg-primary-500 px-6 text-xs uppercase tracking-[0.14em] text-white hover:bg-primary-600"
        >
          Create product
        </button>
      </form>
    </div>
  );
}
