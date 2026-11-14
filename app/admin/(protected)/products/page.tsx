import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { formatPrice } from '@/lib/shiny';

export default async function AdminProductsPage() {
  const products = await prisma.product.findMany({
    include: { variants: true, collection: true },
    orderBy: { createdAt: 'asc' },
  });

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-medium">Products</h1>
          <p className="mt-2 text-sm text-warm-600 dark:text-warm-300">
            {products.length} products. Edit pricing, publish status, images and
            variant stock.
          </p>
        </div>
        <Link
          href="/admin/products/new"
          className="inline-flex h-10 items-center bg-primary-500 px-5 text-xs uppercase tracking-[0.12em] text-white hover:bg-primary-600"
        >
          Add product
        </Link>
      </div>

      <div className="mt-6 overflow-x-auto border border-warm-200 dark:border-warm-800">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-warm-50 text-[0.625rem] uppercase tracking-[0.12em] text-warm-500 dark:bg-warm-900 dark:text-warm-400">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-warm-200 dark:divide-warm-800">
            {products.map((product) => {
              const stock = product.variants.reduce(
                (sum, variant) => sum + variant.stock,
                0,
              );
              return (
                <tr key={product.id}>
                  <td className="px-4 py-3">
                    <span className="font-medium">{product.name}</span>
                    <span className="block text-xs text-warm-500 dark:text-warm-400">
                      /{product.slug}
                    </span>
                  </td>
                  <td className="px-4 py-3">{product.category}</td>
                  <td className="px-4 py-3">{formatPrice(product.priceDzd)}</td>
                  <td className="px-4 py-3">{stock}</td>
                  <td className="px-4 py-3 uppercase tracking-[0.08em]">
                    {product.status}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/admin/products/${product.id}`}
                      className="text-xs uppercase tracking-[0.1em] text-primary-600 underline underline-offset-4 dark:text-primary-300"
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
