'use server';

import type { Prisma } from '@prisma/client';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getBundleAvailability, planBundleAllocation } from '@/lib/bundles';
import { getDeliveryFeeDzd } from '@/lib/pricing';
import { wilayas } from '@/data/shiny/wilayas';
import { defaultLocale, isLocale, localizedPath } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n/dictionaries';

type CheckoutProduct = Prisma.ProductGetPayload<{
  include: {
    variants: true;
    images: true;
    bundleItems: { include: { component: { include: { variants: true } } } };
  };
}>;

type PlannedAllocation = {
  variantId: string;
  quantity: number;
  productName: string;
};

type PlannedLine = {
  product: CheckoutProduct;
  metal: string;
  size: string;
  quantity: number;
  unitPriceDzd: number;
  lineTotalDzd: number;
  allocations: PlannedAllocation[];
};

const itemSchema = z.object({
  productId: z.string().min(1),
  metal: z.string().min(1),
  size: z.string().min(1),
  quantity: z.coerce.number().int().min(1).max(20),
});

function createCheckoutSchema(errors: {
  name: string;
  nameLong: string;
  phone: string;
  email: string;
  wilaya: string;
  commune: string;
  address: string;
  cartEmpty: string;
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
    items: z.string().min(2, errors.cartEmpty),
  });
}

export type CheckoutState = {
  error?: string;
  fieldErrors?: Record<string, string>;
};

const reference = () =>
  `SHINY-${Date.now().toString(36).toUpperCase()}${Math.random()
    .toString(36)
    .slice(2, 5)
    .toUpperCase()}`;

export async function placeOrder(
  _previous: CheckoutState,
  formData: FormData,
): Promise<CheckoutState> {
  const rawLocale = formData.get('locale');
  const locale = isLocale(rawLocale) ? rawLocale : defaultLocale;
  const errors = getDictionary(locale).checkout.errors;
  const checkoutSchema = createCheckoutSchema(errors);

  const parsed = checkoutSchema.safeParse({
    customerName: formData.get('customerName'),
    customerPhone: formData.get('customerPhone'),
    customerEmail: formData.get('customerEmail') ?? '',
    wilaya: formData.get('wilaya'),
    commune: formData.get('commune'),
    address: formData.get('address'),
    notes: formData.get('notes') ?? '',
    items: formData.get('items') ?? '',
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? 'form');
      fieldErrors[key] = issue.message;
    }
    return {
      error: errors.checkFields,
      fieldErrors,
    };
  }

  let rawItems: unknown;
  try {
    rawItems = JSON.parse(parsed.data.items);
  } catch {
    return { error: errors.cartUnreadable };
  }

  const itemsParsed = z.array(itemSchema).min(1).safeParse(rawItems);
  if (!itemsParsed.success) {
    return { error: errors.cartInvalid };
  }

  const requested = itemsParsed.data;
  const productIds = Array.from(
    new Set(requested.map((item) => item.productId)),
  );
  const deliveryDzd = await getDeliveryFeeDzd(parsed.data.wilaya);

  const stockError = (productName: string, stock: number) =>
    new Error(
      errors.stockLeft
        .replace('{stock}', String(stock))
        .replace('{product}', productName),
    );

  let token: string;
  try {
    token = await prisma.$transaction(async (tx) => {
      const products = await tx.product.findMany({
        where: { id: { in: productIds }, status: 'active' },
        include: {
          variants: true,
          images: { orderBy: { sortOrder: 'asc' } },
          bundleItems: {
            orderBy: { sortOrder: 'asc' },
            include: { component: { include: { variants: true } } },
          },
        },
      });

      const productById = new Map(
        products.map((product) => [product.id, product]),
      );
      const stockById = new Map<string, number>();
      const nameById = new Map<string, string>();

      for (const product of products) {
        for (const variant of product.variants) {
          stockById.set(variant.id, variant.stock);
          nameById.set(variant.id, product.name);
        }
        for (const item of product.bundleItems) {
          if (item.component.status !== 'active') {
            continue;
          }
          for (const variant of item.component.variants) {
            stockById.set(variant.id, variant.stock);
            nameById.set(variant.id, item.component.name);
          }
        }
      }

      const allocationsById = new Map<string, PlannedAllocation>();
      const addAllocations = (allocations: PlannedAllocation[]) => {
        for (const allocation of allocations) {
          const existing = allocationsById.get(allocation.variantId);
          allocationsById.set(allocation.variantId, {
            ...allocation,
            quantity: allocation.quantity + (existing?.quantity ?? 0),
          });
        }
      };

      const lines: PlannedLine[] = requested.map((item) => {
        const product = productById.get(item.productId);
        if (!product) {
          throw new Error(errors.productUnavailable);
        }

        const unitPriceDzd = product.priceDzd;
        const baseLine = {
          product,
          quantity: item.quantity,
          unitPriceDzd,
          lineTotalDzd: unitPriceDzd * item.quantity,
        };

        if (product.productType === 'SIMPLE') {
          const variant = product.variants.find(
            (candidate) =>
              candidate.metal === item.metal && candidate.size === item.size,
          );
          if (!variant) {
            throw new Error(
              errors.variantUnavailable.replace('{product}', product.name),
            );
          }
          const available = stockById.get(variant.id) ?? 0;
          if (available < item.quantity) {
            throw stockError(product.name, available);
          }
          const allocations = [
            {
              variantId: variant.id,
              quantity: item.quantity,
              productName: product.name,
            },
          ];
          addAllocations(allocations);
          return {
            ...baseLine,
            metal: variant.metal,
            size: variant.size,
            allocations,
          };
        }

        if (product.bundleItems.length === 0) {
          throw new Error(errors.productUnavailable);
        }

        const ownVariants = product.variants.map((variant) => ({
          id: variant.id,
          stock: stockById.get(variant.id) ?? 0,
        }));
        const componentItems = product.bundleItems.map((bundleItem) => ({
          id: bundleItem.id,
          quantity: bundleItem.quantity,
          variants:
            bundleItem.component.status === 'active'
              ? bundleItem.component.variants.map((variant) => ({
                  id: variant.id,
                  stock: stockById.get(variant.id) ?? 0,
                }))
              : [],
        }));
        const ownStock = ownVariants.reduce(
          (total, variant) => total + variant.stock,
          0,
        );
        const available = getBundleAvailability(ownStock, componentItems);
        if (available < item.quantity) {
          throw stockError(product.name, available);
        }

        let ownAllocations;
        let componentAllocations;
        try {
          ownAllocations = planBundleAllocation(
            [{ id: product.id, quantity: 1, variants: ownVariants }],
            item.quantity,
          );
          componentAllocations = planBundleAllocation(
            componentItems,
            item.quantity,
          );
        } catch {
          throw stockError(product.name, available);
        }

        const allocations = [...ownAllocations, ...componentAllocations].map(
          (allocation) => ({
            ...allocation,
            productName: nameById.get(allocation.variantId) ?? product.name,
          }),
        );
        addAllocations(allocations);

        const displayVariant =
          product.variants.find(
            (variant) =>
              variant.metal === item.metal && variant.size === item.size,
          ) ?? product.variants[0];

        return {
          ...baseLine,
          metal: displayVariant?.metal ?? 'Coffret',
          size: displayVariant?.size ?? 'Taille unique',
          allocations,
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
          customerName: parsed.data.customerName,
          customerPhone: parsed.data.customerPhone,
          customerEmail: parsed.data.customerEmail || null,
          wilaya: parsed.data.wilaya,
          commune: parsed.data.commune,
          address: parsed.data.address,
          notes: parsed.data.notes || null,
          subtotalDzd,
          deliveryDzd,
          totalDzd,
          items: {
            create: lines.map((line) => ({
              productId: line.product.id,
              productName: line.product.name,
              productSlug: line.product.slug,
              image: line.product.images[0]?.url ?? null,
              metal: line.metal,
              size: line.size,
              unitPriceDzd: line.unitPriceDzd,
              quantity: line.quantity,
              lineTotalDzd: line.lineTotalDzd,
              allocations: {
                create: line.allocations.map((allocation) => ({
                  variantId: allocation.variantId,
                  quantity: allocation.quantity,
                })),
              },
            })),
          },
        },
      });

      for (const allocation of allocationsById.values()) {
        const result = await tx.productVariant.updateMany({
          where: {
            id: allocation.variantId,
            stock: { gte: allocation.quantity },
          },
          data: { stock: { decrement: allocation.quantity } },
        });
        if (result.count !== 1) {
          throw stockError(allocation.productName, 0);
        }
        await tx.inventoryMovement.create({
          data: {
            variantId: allocation.variantId,
            productName: allocation.productName,
            type: 'order',
            quantity: -allocation.quantity,
            note: `Order ${parsed.data.customerName}`,
          },
        });
      }

      return orderToken;
    });
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : errors.orderFailed,
    };
  }

  redirect(localizedPath(locale, `/store/order-confirmation/${token}`));
}
