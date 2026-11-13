import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { formatPrice } from '@/lib/shiny';

export default async function AdminDashboardPage() {
  const [productCount, orderCount, pendingCount, revenue, recentOrders] =
    await Promise.all([
      prisma.product.count(),
      prisma.order.count(),
      prisma.order.count({ where: { status: 'pending' } }),
      prisma.order.aggregate({
        where: { status: { not: 'cancelled' } },
        _sum: { totalDzd: true },
      }),
      prisma.order.findMany({
        orderBy: { createdAt: 'desc' },
        take: 5,
      }),
    ]);

  const cards = [
    { label: 'Products', value: String(productCount) },
    { label: 'Orders', value: String(orderCount) },
    { label: 'Pending orders', value: String(pendingCount) },
    { label: 'Recorded revenue', value: formatPrice(revenue._sum.totalDzd ?? 0) },
  ];

  return (
    <div>
      <h1 className="font-display text-3xl font-medium">Dashboard</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className="border border-warm-200 bg-warm-50 p-5 dark:border-warm-800 dark:bg-warm-900"
          >
            <p className="text-[0.625rem] uppercase tracking-[0.14em] text-warm-500 dark:text-warm-400">
              {card.label}
            </p>
            <p className="mt-2 font-display text-2xl font-medium">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-10">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-medium">Recent orders</h2>
          <Link
            href="/admin/orders"
            className="text-xs uppercase tracking-[0.1em] text-primary-600 underline underline-offset-4 dark:text-primary-300"
          >
            View all
          </Link>
        </div>
        {recentOrders.length === 0 ? (
          <p className="mt-4 text-sm text-warm-600 dark:text-warm-300">
            No orders yet.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-warm-200 border-y border-warm-200 dark:divide-warm-800 dark:border-warm-800">
            {recentOrders.map((order) => (
              <li key={order.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <Link
                    href={`/admin/orders/${order.id}`}
                    className="font-medium underline underline-offset-4"
                  >
                    {order.reference}
                  </Link>
                  <p className="text-xs text-warm-500 dark:text-warm-400">
                    {order.customerName} · {order.wilaya}
                  </p>
                </div>
                <div className="text-right text-sm">
                  <p>{formatPrice(order.totalDzd)}</p>
                  <p className="text-xs uppercase tracking-[0.1em] text-warm-500 dark:text-warm-400">
                    {order.status}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
