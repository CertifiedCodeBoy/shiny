import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { updateProductAction } from '@/app/admin/actions';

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

  const [product, collections, categories, components] = await Promise.all([
    prisma.product.findUnique({
      where: { id },
      include: {
        images: { orderBy: { sortOrder: 'asc' } },
        variants: true,
        bundleItems: { orderBy: { sortOrder: 'asc' } },
      },
    }),
    prisma.collection.findMany({ orderBy: { sortOrder: 'asc' } }),
    prisma.category.findMany({
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    }),
    prisma.product.findMany({
      where: { productType: 'SIMPLE' },
      orderBy: { name: 'asc' },
      select: { id: true, name: true },
    }),
  ]);

  if (!product) {
    notFound();
  }

  const bundleRows = [
    ...product.bundleItems.map((item) => ({
      componentId: item.componentId,
      quantity: item.quantity,
    })),
    { componentId: '', quantity: 1 },
  ];

  return (
    <div className="max-w-4xl">
      <Link
        href="/admin/products"
        className="text-xs uppercase tracking-[0.1em] text-warm-500 underline underline-offset-4 dark:text-warm-400"
      >
        ← Products
      </Link>
      <h1 className="mt-3 font-display text-3xl font-medium">{product.name}</h1>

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
            Name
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
              required
            />
          </label>
          <input
            type="hidden"
            name="category"
            defaultValue={product.category}
          />
          <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
            Category
            <select
              name="categoryId"
              defaultValue={product.categoryId ?? ''}
              className={fieldClass}
              required
            >
              <option value="">Select a category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
            Product type
            <select
              name="productType"
              defaultValue={product.productType}
              className={fieldClass}
            >
              <option value="SIMPLE">Simple product</option>
              <option value="BUNDLE">Bundle / set</option>
            </select>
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
            Collection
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
              <option value="active">Active (published)</option>
              <option value="draft">Draft</option>
            </select>
          </label>
        </div>

        <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
          Description
          <textarea
            name="description"
            defaultValue={product.description}
            rows={3}
            className="mt-1 w-full border border-warm-300 bg-transparent px-2 py-2 text-sm dark:border-warm-700"
          />
        </label>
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
        <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
          Image URLs (one per line)
          <textarea
            name="images"
            defaultValue={product.images.map((image) => image.url).join('\n')}
            rows={4}
            className="mt-1 w-full border border-warm-300 bg-transparent px-2 py-2 text-sm dark:border-warm-700"
          />
        </label>

        <div>
          <h2 className="font-display text-xl font-medium">
            Bundle components
          </h2>
          <p className="mt-1 text-xs text-warm-500 dark:text-warm-400">
            Select this section only for bundles. Stock is calculated from the
            selected components.
          </p>
          <div className="mt-3 space-y-2">
            {bundleRows.map((row, index) => (
              <div
                key={`${row.componentId || 'empty'}-${index}`}
                className="grid gap-2 sm:grid-cols-[1fr_100px]"
              >
                <select
                  name="bundleComponentId"
                  defaultValue={row.componentId}
                  className={fieldClass}
                >
                  <option value="">No component</option>
                  {components
                    .filter((component) => component.id !== product.id)
                    .map((component) => (
                      <option key={component.id} value={component.id}>
                        {component.name}
                      </option>
                    ))}
                </select>
                <input
                  name="bundleQuantity"
                  type="number"
                  min={1}
                  defaultValue={row.quantity}
                  className={fieldClass}
                  aria-label="Component quantity"
                />
              </div>
            ))}
          </div>
        </div>

        <div>
          <h2 className="font-display text-xl font-medium">Variant stock</h2>
          <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {product.variants.map((variant) => (
              <label
                key={variant.id}
                className="flex items-center justify-between gap-3 border border-warm-200 px-3 py-2 text-xs dark:border-warm-800"
              >
                <span>
                  {variant.metal} · {variant.size}
                </span>
                <input
                  name={`stock-${variant.id}`}
                  type="number"
                  min={0}
                  defaultValue={variant.stock}
                  className="h-8 w-20 border border-warm-300 bg-transparent px-2 dark:border-warm-700"
                />
              </label>
            ))}
          </div>
        </div>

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
