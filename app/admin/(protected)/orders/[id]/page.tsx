import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { formatPrice } from '@/lib/shiny';
import { updateOrderStatusAction } from '@/app/admin/actions';
import { getRequestI18n } from '@/lib/i18n/server';

const statuses = ['pending', 'confirmed', 'delivered', 'cancelled'] as const;

export default async function AdminOrderDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const { dict } = await getRequestI18n();
  const t = dict.admin.orders;
  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: true },
  });

  if (!order) {
    notFound();
  }

  return (
    <div className="max-w-4xl">
      <Link
        href="/admin/orders"
        className="text-xs uppercase tracking-[0.1em] text-warm-500 underline underline-offset-4 dark:text-warm-400"
      >
        ← {t.back}
      </Link>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-medium">{order.reference}</h1>
        <span className="border border-warm-300 px-3 py-1 text-xs uppercase tracking-[0.12em] dark:border-warm-700">
          {t.statuses[order.status as keyof typeof t.statuses] ?? order.status}
        </span>
      </div>

      {query.saved ? (
        <p className="mt-4 border border-primary-300 bg-primary-50 px-4 py-3 text-sm text-primary-900 dark:border-primary-700 dark:bg-primary-950/50 dark:text-primary-100">
          {t.updated}
        </p>
      ) : null}

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="border border-warm-200 bg-warm-50 p-4 text-sm dark:border-warm-800 dark:bg-warm-900">
          <h2 className="font-display text-xl font-medium">{t.customer}</h2>
          <p className="mt-2 leading-7">
            {order.customerName}
            <br />
            {order.customerPhone}
            {order.customerEmail ? (
              <>
                <br />
                {order.customerEmail}
              </>
            ) : null}
            <br />
            {order.address}
            <br />
            {order.commune}, {order.wilaya}
          </p>
          {order.notes ? (
            <p className="mt-3 border-t border-warm-200 pt-3 text-xs leading-6 dark:border-warm-800">
               {t.notes}: {order.notes}
            </p>
          ) : null}
        </div>

        <div className="border border-warm-200 bg-warm-50 p-4 dark:border-warm-800 dark:bg-warm-900">
          <h2 className="font-display text-xl font-medium">
            {t.updateStatus}
          </h2>
          <form action={updateOrderStatusAction} className="mt-3 space-y-3">
            <input type="hidden" name="id" value={order.id} />
            <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
              {t.thStatus}
              <select
                name="status"
                defaultValue={order.status}
                className="mt-1 h-9 w-full border border-warm-300 bg-transparent px-2 text-sm dark:border-warm-700"
              >
                {statuses.map((status) => (
                  <option key={status} value={status}>
                    {t.statuses[status]}
                  </option>
                ))}
              </select>
            </label>
            <p className="text-xs leading-6 text-warm-500 dark:text-warm-400">
              {t.cancelNote}
            </p>
            <button
              type="submit"
              className="inline-flex h-9 items-center bg-primary-500 px-4 text-[0.6875rem] uppercase tracking-[0.12em] text-white hover:bg-primary-600"
            >
              {t.saveStatus}
            </button>
          </form>
        </div>
      </div>

      <div className="mt-6 border border-warm-200 bg-warm-50 p-4 dark:border-warm-800 dark:bg-warm-900">
        <h2 className="font-display text-xl font-medium">{t.items}</h2>
        <ul className="mt-3 divide-y divide-warm-200 dark:divide-warm-800">
          {order.items.map((item) => (
            <li key={item.id} className="flex flex-wrap justify-between gap-2 py-2 text-sm">
              <span>
                {item.productName}
                {item.metal ? ` · ${item.metal}` : ''}
                {item.size ? ` · ${item.size}` : ''} × {item.quantity}
              </span>
              <span>{formatPrice(item.lineTotalDzd)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex justify-between border-t border-warm-200 pt-3 text-sm dark:border-warm-800">
          <span>{t.subtotal}</span>
          <span>{formatPrice(order.subtotalDzd)}</span>
        </div>
        <div className="mt-1 flex justify-between text-sm">
          <span>{t.delivery}</span>
          <span>{formatPrice(order.deliveryDzd)}</span>
        </div>
        <div className="mt-2 flex justify-between border-t border-warm-200 pt-2 font-display text-lg font-medium dark:border-warm-800">
          <span>{t.total}</span>
          <span>{formatPrice(order.totalDzd)}</span>
        </div>
      </div>
    </div>
  );
}
