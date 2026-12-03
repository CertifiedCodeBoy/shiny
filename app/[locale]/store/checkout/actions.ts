'use server';

import { redirect } from 'next/navigation';
import { z } from 'zod';
import {
  createCustomerSchema,
  createProductOrder,
  orderItemSchema,
} from '@/lib/orders';
import { defaultLocale, isLocale, localizedPath } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n/dictionaries';

export type CheckoutState = {
  error?: string;
  fieldErrors?: Record<string, string>;
};

export async function placeOrder(
  _previous: CheckoutState,
  formData: FormData,
): Promise<CheckoutState> {
  const rawLocale = formData.get('locale');
  const locale = isLocale(rawLocale) ? rawLocale : defaultLocale;
  const errors = getDictionary(locale).checkout.errors;
  const checkoutSchema = createCustomerSchema(errors).extend({
    items: z.string().min(2, errors.cartEmpty),
  });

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

  const itemsParsed = z.array(orderItemSchema).min(1).safeParse(rawItems);
  if (!itemsParsed.success) {
    return { error: errors.cartInvalid };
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
    itemsParsed.data,
    errors,
  );

  if (!result.token) {
    return { error: result.error ?? errors.orderFailed };
  }

  redirect(localizedPath(locale, `/store/order-confirmation/${result.token}`));
}
