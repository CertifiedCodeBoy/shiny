'use server';

import { redirect } from 'next/navigation';
import { z } from 'zod';
import { createCustomerSchema, createProductOrder } from '@/lib/orders';
import { defaultLocale, isLocale, localizedPath } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { prisma } from '@/lib/prisma';
import { syncR2Catalog } from '@/lib/r2-catalog';

export type DirectPurchaseState = {
  error?: string;
  fieldErrors?: Record<string, string>;
};

export async function placeDirectOrder(
  _previous: DirectPurchaseState,
  formData: FormData,
): Promise<DirectPurchaseState> {
  const rawLocale = formData.get('locale');
  const locale = isLocale(rawLocale) ? rawLocale : defaultLocale;
  const errors = getDictionary(locale).checkout.errors;
  const slug = String(formData.get('slug') ?? '').trim();

  const parsed = createCustomerSchema(errors)
    .extend({
      quantity: z.coerce.number().int().min(1).max(20),
    })
    .safeParse({
      customerName: formData.get('customerName'),
      customerPhone: formData.get('customerPhone'),
      customerEmail: formData.get('customerEmail') ?? '',
      wilaya: formData.get('wilaya'),
      commune: formData.get('commune'),
      address: formData.get('address'),
      notes: formData.get('notes') ?? '',
      quantity: formData.get('quantity') ?? 1,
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

  const productIds = await syncR2Catalog();
  const product = await prisma.product.findFirst({
    where: { id: { in: productIds }, slug, status: 'active' },
    select: { id: true },
  });

  if (!product) {
    return { error: errors.productUnavailable };
  }

  const result = await createProductOrder(
    {
      customerName: parsed.data.customerName,
      customerPhone: parsed.data.customerPhone,
      customerEmail: parsed.data.customerEmail,
      wilaya: parsed.data.wilaya,
      commune: parsed.data.commune,
      address: parsed.data.address,
      notes: parsed.data.notes,
    },
    [{ productId: product.id, quantity: parsed.data.quantity }],
    errors,
  );

  if (!result.token) {
    return { error: result.error ?? errors.orderFailed };
  }

  redirect(localizedPath(locale, `/buy/order-confirmation/${result.token}`));
}
