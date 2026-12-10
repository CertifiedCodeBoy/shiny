import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { formatPrice } from '@/lib/shiny';
import { getRequestI18n } from '@/lib/i18n/server';

const fieldClass =
  'h-10 border border-warm-300 bg-transparent px-2 text-sm dark:border-warm-700';

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; categoryId?: string }>;
}) {
  const query = await searchParams;
  const { dict } = await getRequestI18n();
  const t = dict.admin.products;
  const c = dict.admin.common;
  const search = (query.q ?? '').trim();
  const status = query.status === 'draft' || query.status === 'active'
    ? query.status
    : '';
  const categoryId = query.categoryId ?? '';

  const [categories, products] = await Promise.all([
    prisma.category.findMany({
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      select: { id: true, name: true, parentId: true },
    }),
    prisma.product.findMany({
      where: {
        ...(status ? { status } : {}),
        ...(categoryId ? { categoryId } : {}),
        ...(search
          ? {
              OR: [
                { name: { contains: search } },
                { slug: { contains: search } },
                { sku: { contains: search } },
                { category: { contains: search } },
              ],
            }
          : {}),
      },
      include: { collection: true },
      orderBy: { createdAt: 'asc' },
    }),
  ]);

  const categoryName = new Map(
    categories.map((category) => [category.id, category.name]),
  );

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-medium">{t.title}</h1>
          <p className="mt-2 text-sm text-warm-600 dark:text-warm-300">
            {products.length} {t.intro}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/products/import"
            className="inline-flex h-10 items-center border border-warm-300 px-4 text-xs uppercase tracking-[0.12em] text-warm-700 hover:border-warm-700 dark:border-warm-700 dark:text-warm-200 dark:hover:border-warm-400"
          >
            {t.import}
          </Link>
          <Link
            href="/admin/products/new"
            className="inline-flex h-10 items-center bg-primary-500 px-5 text-xs uppercase tracking-[0.12em] text-white hover:bg-primary-600"
          >
            {t.add}
          </Link>
        </div>
      </div>

      <form className="mt-6 flex flex-wrap items-end gap-3 border border-warm-200 p-4 dark:border-warm-800">
        <label className="block text-[0.625rem] uppercase tracking-[0.12em] text-warm-500 dark:text-warm-400">
          {c.search}
          <input
            name="q"
            defaultValue={search}
            placeholder={t.searchPlaceholder}
            className={`mt-1 block w-56 ${fieldClass}`}
          />
        </label>
        <label className="block text-[0.625rem] uppercase tracking-[0.12em] text-warm-500 dark:text-warm-400">
          {c.status}
          <select name="status" defaultValue={status} className={`mt-1 block ${fieldClass}`}>
            <option value="">{c.allStatuses}</option>
            <option value="active">{c.published}</option>
            <option value="draft">{c.draft}</option>
          </select>
        </label>
        <label className="block text-[0.625rem] uppercase tracking-[0.12em] text-warm-500 dark:text-warm-400">
          {c.category}
          <select
            name="categoryId"
            defaultValue={categoryId}
            className={`mt-1 block ${fieldClass}`}
          >
            <option value="">{c.allCategories}</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.parentId
                  ? `${categoryName.get(category.parentId) ?? ''} — ${category.name}`
                  : category.name}
              </option>
            ))}
          </select>
        </label>
        <button
          type="submit"
          className="inline-flex h-10 items-center bg-warm-900 px-4 text-xs uppercase tracking-[0.12em] text-warm-50 hover:bg-warm-700 dark:bg-warm-100 dark:text-warm-950 dark:hover:bg-warm-300"
        >
          {c.filter}
        </button>
        {search || status || categoryId ? (
          <Link
            href="/admin/products"
            className="text-xs uppercase tracking-[0.1em] text-warm-500 underline underline-offset-4 dark:text-warm-400"
          >
            {c.clear}
          </Link>
        ) : null}
      </form>

      <div className="mt-6 overflow-x-auto border border-warm-200 dark:border-warm-800">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="bg-warm-50 text-[0.625rem] uppercase tracking-[0.12em] text-warm-500 dark:bg-warm-900 dark:text-warm-400">
            <tr>
              <th className="px-4 py-3">{t.thProduct}</th>
              <th className="px-4 py-3">{t.thCategory}</th>
              <th className="px-4 py-3">{t.thPrice}</th>
              <th className="px-4 py-3">{t.thStock}</th>
              <th className="px-4 py-3">{t.thStatus}</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-warm-200 dark:divide-warm-800">
            {products.map((product) => (
              <tr key={product.id}>
                <td className="px-4 py-3">
                  <span className="font-medium">{product.name}</span>
                  <span className="block text-xs text-warm-500 dark:text-warm-400">
                    /{product.slug}
                    {product.sku ? ` · ${product.sku}` : ''}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {product.categoryId
                    ? categoryName.get(product.categoryId) ?? product.category
                    : '—'}
                </td>
                <td className="px-4 py-3">{formatPrice(product.priceDzd)}</td>
                <td className="px-4 py-3">{product.stock}</td>
                <td className="px-4 py-3 uppercase tracking-[0.08em]">
                  {product.status === 'active'
                    ? t.statusPublished
                    : t.statusDraft}
                </td>
                <td className="px-4 py-3 text-right">
                  <Link
                    href={`/admin/products/${product.id}`}
                    className="text-xs uppercase tracking-[0.1em] text-primary-600 underline underline-offset-4 dark:text-primary-300"
                  >
                    {c.edit}
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
