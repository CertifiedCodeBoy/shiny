import { z } from 'zod';
import { prisma } from './prisma';
import { getDeliveryFeeDzd } from './pricing';
import { wilayas } from '@/data/shiny/wilayas';
import { syncR2Catalog } from './r2-catalog';

export type OrderCustomer = {
  customerName: string;
  customerPhone: string;
  customerEmail?: string | null;
  wilaya: string;
  commune: string;
  address: string;
  notes?: string | null;
};

export type OrderErrors = {
  productUnavailable: string;
  stockLeft: string;
  orderFailed: string;
};

export const orderItemSchema = z.object({
  productId: z.string().min(1),
  quantity: z.coerce.number().int().min(1).max(20),
});

export type OrderItemRequest = z.infer<typeof orderItemSchema>;

export function createCustomerSchema(errors: {
  name: string;
  nameLong: string;
  phone: string;
  email: string;
  wilaya: string;
  commune: string;
  address: string;
}) {
  return z.object({
    customerName: z
      .string()
      .trim()
      .min(2, errors.name)
      .max(80, errors.nameLong),
    customerPhone: z
      .string()
      .trim()
      .regex(/^(?:\+213|0)[0-9\s-]{8,}$/, errors.phone),
    customerEmail: z
      .union([z.string().trim().email(errors.email), z.literal('')])
      .optional(),
    wilaya: z
      .string()
      .refine((value) => (wilayas as readonly string[]).includes(value), {
        message: errors.wilaya,
      }),
    commune: z.string().trim().min(2, errors.commune).max(80),
    address: z.string().trim().min(5, errors.address).max(240),
    notes: z.string().trim().max(500).optional(),
  });
}

const reference = () =>
  `SHINY-${Date.now().toString(36).toUpperCase()}${Math.random()
    .toString(36)
    .slice(2, 5)
    .toUpperCase()}`;

/**
 * Creates an order using the unified product-level inventory model.
 * Both the cart checkout and the social direct-purchase flow use this.
 */
export async function createProductOrder(
  customer: OrderCustomer,
  requested: OrderItemRequest[],
  errors: OrderErrors,
): Promise<{ token?: string; error?: string }> {
  const deliveryDzd = await getDeliveryFeeDzd(customer.wilaya);

  const totals = new Map<string, number>();
  for (const item of requested) {
    totals.set(
      item.productId,
      (totals.get(item.productId) ?? 0) + item.quantity,
    );
  }
  const productIds = Array.from(totals.keys());
  const liveProductIds = await syncR2Catalog();
  if (productIds.some((id) => !liveProductIds.includes(id))) {
    return { error: errors.productUnavailable };
  }

  if (productIds.length === 0) {
    return { error: errors.productUnavailable };
  }

  try {
    const token = await prisma.$transaction(async (tx) => {
      const products = await tx.product.findMany({
        where: { id: { in: productIds }, status: 'active' },
        include: { images: { orderBy: { sortOrder: 'asc' } } },
      });

      const productById = new Map(
        products.map((product) => [product.id, product]),
      );

      for (const productId of productIds) {
        if (!productById.has(productId)) {
          throw new Error(errors.productUnavailable);
        }
      }

      const lines = productIds.map((productId) => {
        const product = productById.get(productId)!;
        const quantity = totals.get(productId)!;
        const available = Math.max(0, product.stock);

        if (available < quantity) {
          throw new Error(
            errors.stockLeft
              .replace('{stock}', String(available))
              .replace('{product}', product.name),
          );
        }

        return {
          product,
          quantity,
          unitPriceDzd: product.priceDzd,
          lineTotalDzd: product.priceDzd * quantity,
        };
      });

      const subtotalDzd = lines.reduce(
        (sum, line) => sum + line.lineTotalDzd,
        0,
      );
      const totalDzd = subtotalDzd + deliveryDzd;
      const orderToken = crypto.randomUUID();

      await tx.order.create({
        data: {
          reference: reference(),
          token: orderToken,
          status: 'pending',
          stockMode: 'product',
          customerName: customer.customerName,
          customerPhone: customer.customerPhone,
          customerEmail: customer.customerEmail || null,
          wilaya: customer.wilaya,
          commune: customer.commune,
          address: customer.address,
          notes: customer.notes || null,
          subtotalDzd,
          deliveryDzd,
          totalDzd,
          items: {
            create: lines.map((line) => ({
              productId: line.product.id,
              productName: line.product.name,
              productSlug: line.product.slug,
              image: line.product.images[0]?.url ?? null,
              metal: '',
              size: '',
              unitPriceDzd: line.unitPriceDzd,
              quantity: line.quantity,
              lineTotalDzd: line.lineTotalDzd,
            })),
          },
        },
      });

      for (const line of lines) {
        const result = await tx.product.updateMany({
          where: {
            id: line.product.id,
            stock: { gte: line.quantity },
          },
          data: { stock: { decrement: line.quantity } },
        });

        if (result.count !== 1) {
          throw new Error(
            errors.stockLeft
              .replace('{stock}', String(line.product.stock))
              .replace('{product}', line.product.name),
          );
        }

        await tx.inventoryMovement.create({
          data: {
            productId: line.product.id,
            productName: line.product.name,
            type: 'order',
            quantity: -line.quantity,
            note: `Order ${customer.customerName}`,
          },
        });
      }

      return orderToken;
    });

    return { token };
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : errors.orderFailed,
    };
  }
}
