'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { destroyAdminSession, requireAdmin } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function logoutAction() {
  await requireAdmin();
  await destroyAdminSession();
  redirect('/admin/login');
}

export async function updateProductAction(formData: FormData) {
  await requireAdmin();

  const id = String(formData.get('id') ?? '');
  const name = String(formData.get('name') ?? '').trim();
  const slug = String(formData.get('slug') ?? '').trim();
  const category = String(formData.get('category') ?? '').trim();
  const priceDzd = Number(formData.get('priceDzd'));
  const status = String(formData.get('status') ?? 'active');
  const description = String(formData.get('description') ?? '').trim();
  const details = String(formData.get('details') ?? '').trim();
  const materials = String(formData.get('materials') ?? '').trim();
  const collectionId = String(formData.get('collectionId') ?? '') || null;
  const imageText = String(formData.get('images') ?? '');

  if (!id || !name || !slug || !category || !Number.isFinite(priceDzd)) {
    redirect(`/admin/products/${id}?error=invalid`);
  }

  await prisma.product.update({
    where: { id },
    data: {
      name,
      slug,
      category,
      priceDzd: Math.max(0, Math.round(priceDzd)),
      status: status === 'draft' ? 'draft' : 'active',
      description,
      details,
      materials,
      collectionId,
    },
  });

  const urls = imageText
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  if (urls.length > 0) {
    await prisma.productImage.deleteMany({ where: { productId: id } });
    await prisma.productImage.createMany({
      data: urls.map((url, index) => ({
        productId: id,
        url,
        alt: `${name} image ${index + 1}`,
        sortOrder: index,
      })),
    });
  }

  const variants = await prisma.productVariant.findMany({
    where: { productId: id },
  });

  for (const variant of variants) {
    const raw = formData.get(`stock-${variant.id}`);
    if (raw === null) {
      continue;
    }
    const nextStock = Math.max(0, Math.round(Number(raw)));
    if (nextStock === variant.stock) {
      continue;
    }
    await prisma.$transaction([
      prisma.productVariant.update({
        where: { id: variant.id },
        data: { stock: nextStock },
      }),
      prisma.inventoryMovement.create({
        data: {
          variantId: variant.id,
          productName: name,
          type: 'adjustment',
          quantity: nextStock - variant.stock,
          note: 'Admin stock adjustment',
        },
      }),
    ]);
  }

  revalidatePath('/store');
  revalidatePath('/admin/products');
  redirect(`/admin/products/${id}?saved=1`);
}

export async function updateCollectionAction(formData: FormData) {
  await requireAdmin();

  const id = String(formData.get('id') ?? '');
  if (!id) {
    redirect('/admin/collections?error=invalid');
  }

  await prisma.collection.update({
    where: { id },
    data: {
      name: String(formData.get('name') ?? '').trim(),
      slug: String(formData.get('slug') ?? '').trim(),
      description: String(formData.get('description') ?? '').trim() || null,
      image: String(formData.get('image') ?? '').trim() || null,
      sortOrder: Math.round(Number(formData.get('sortOrder') ?? 0)) || 0,
    },
  });

  revalidatePath('/store');
  revalidatePath('/admin/collections');
  redirect('/admin/collections?saved=1');
}

export async function updateOrderStatusAction(formData: FormData) {
  await requireAdmin();

  const id = String(formData.get('id') ?? '');
  const status = String(formData.get('status') ?? '');
  const allowed = ['pending', 'confirmed', 'delivered', 'cancelled'];

  if (!id || !allowed.includes(status)) {
    redirect(`/admin/orders/${id}?error=invalid`);
  }

  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: true },
  });

  if (!order) {
    redirect('/admin/orders?error=missing');
  }

  if (status === 'cancelled' && order.status !== 'cancelled') {
    await prisma.$transaction(async (tx) => {
      for (const item of order.items) {
        if (!item.productId) {
          continue;
        }
        const variant = await tx.productVariant.findFirst({
          where: {
            productId: item.productId,
            metal: item.metal,
            size: item.size,
          },
        });
        if (!variant) {
          continue;
        }
        await tx.productVariant.update({
          where: { id: variant.id },
          data: { stock: { increment: item.quantity } },
        });
        await tx.inventoryMovement.create({
          data: {
            variantId: variant.id,
            productName: item.productName,
            type: 'cancellation',
            quantity: item.quantity,
            note: `Order ${order.reference} cancelled`,
          },
        });
      }
      await tx.order.update({ where: { id }, data: { status } });
    });
  } else {
    await prisma.order.update({ where: { id }, data: { status } });
  }

  revalidatePath('/admin/orders');
  revalidatePath(`/admin/orders/${id}`);
  redirect(`/admin/orders/${id}?saved=1`);
}

export async function updateDeliveryFeeAction(formData: FormData) {
  await requireAdmin();

  const value = Math.max(0, Math.round(Number(formData.get('deliveryFeeDzd'))));
  if (!Number.isFinite(value)) {
    redirect('/admin/settings?error=invalid');
  }

  await prisma.storeSetting.upsert({
    where: { key: 'delivery_fee_dzd' },
    update: { value: String(value) },
    create: { key: 'delivery_fee_dzd', value: String(value) },
  });

  revalidatePath('/store');
  revalidatePath('/admin/settings');
  redirect('/admin/settings?saved=1');
}
