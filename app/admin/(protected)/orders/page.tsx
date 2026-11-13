import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { formatPrice } from '@/lib/shiny';

export default async function AdminOrdersPage() {
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div>
      <h1 className="font-display text-3xl font-medium">Orders</h1>
      <p className="mt-2 text-sm text-warm-600 dark:text-warm-300">
        {orders.length} orders.
      </p>

      {orders.length === 0 ? (
        <p className="mt-6 text-sm text-warm-600 dark:text-warm-300">
          No orders yet.
        </p>
      ) : (
        <div className="mt-6 overflow-x-auto border border-warm-200 dark:border-warm-800">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-warm-50 text-[0.625rem] uppercase tracking-[0.12em] text-warm-500 dark:bg-warm-900 dark:text-warm-400">
              <tr>
                <th className="px-4 py-3">Reference</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Wilaya</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Date</th>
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
                    {order.status}
                  </td>
                  <td className="px-4 py-3">
                    {order.createdAt.toISOString().slice(0, 10)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="text-xs uppercase tracking-[0.1em] text-primary-600 underline underline-offset-4 dark:text-primary-300"
                    >
                      View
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
