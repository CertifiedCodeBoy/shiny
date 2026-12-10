import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { formatPrice } from '@/lib/shiny';
import { getRequestI18n } from '@/lib/i18n/server';

export default async function AdminOrdersPage() {
  const { dict } = await getRequestI18n();
  const t = dict.admin.orders;
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div>
      <h1 className="font-display text-3xl font-medium">{t.title}</h1>
      <p className="mt-2 text-sm text-warm-600 dark:text-warm-300">
        {orders.length} {t.intro}
      </p>

      {orders.length === 0 ? (
        <p className="mt-6 text-sm text-warm-600 dark:text-warm-300">
          {t.empty}
        </p>
      ) : (
        <div className="mt-6 overflow-x-auto border border-warm-200 dark:border-warm-800">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-warm-50 text-[0.625rem] uppercase tracking-[0.12em] text-warm-500 dark:bg-warm-900 dark:text-warm-400">
              <tr>
                <th className="px-4 py-3">{t.thReference}</th>
                <th className="px-4 py-3">{t.thCustomer}</th>
                <th className="px-4 py-3">{t.thWilaya}</th>
                <th className="px-4 py-3">{t.thTotal}</th>
                <th className="px-4 py-3">{t.thStatus}</th>
                <th className="px-4 py-3">{t.thDate}</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-warm-200 dark:divide-warm-800">
              {orders.map((order) => (
                <tr key={order.id}>
                  <td className="px-4 py-3">{order.reference}</td>
                  <td className="px-4 py-3">{order.customerName}</td>
                  <td className="px-4 py-3">{order.wilaya}</td>
                  <td className="px-4 py-3">{formatPrice(order.totalDzd)}</td>
                  <td className="px-4 py-3 uppercase tracking-[0.08em]">
                    {t.statuses[
                      order.status as keyof typeof t.statuses
                    ] ?? order.status}
                  </td>
                  <td className="px-4 py-3">
                    {order.createdAt.toISOString().slice(0, 10)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="text-xs uppercase tracking-[0.1em] text-primary-600 underline underline-offset-4 dark:text-primary-300"
                    >
                      {t.view}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
