'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { destroyAdminSession, requireAdmin } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import {
  isJewelryCategoryPath,
  OTHERS_CATEGORY_NAME,
  OTHERS_CATEGORY_SLUG,
} from '@/lib/categories';
import { IMAGE_MAX_PER_PRODUCT, isManagedMediaUrl } from '@/lib/media/config';
import { deleteManagedImage } from '@/lib/media/storage';
import { wilayas } from '@/data/shiny/wilayas';

function parseList(value: FormDataEntryValue | null, fallback: string[]) {
  const parsed = String(value ?? '')
    .split(/[\n,]/)
    .map((entry) => entry.trim())
    .filter(Boolean);

  return parsed.length > 0 ? Array.from(new Set(parsed)) : fallback;
}

function slugify(value: string) {
  return (
    value
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'product'
  );
}

async function uniqueProductSlug(base: string, excludeId?: string) {
  let candidate = base;
  let index = 1;
  while (
    await prisma.product.findFirst({
      where: {
        slug: candidate,
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
      select: { id: true },
    })
  ) {
    index += 1;
    candidate = `${base}-${index}`;
  }
  return candidate;
}

async function uniqueSku(base: string, excludeId?: string) {
  let candidate = base;
  let index = 1;
  while (
    await prisma.product.findFirst({
      where: {
        sku: candidate,
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
      select: { id: true },
    })
  ) {
    index += 1;
    candidate = `${base}-${index}`;
  }
  return candidate;
}

async function resolveCategory(formData: FormData) {
  const categoryId = String(formData.get('categoryId') ?? '') || null;
  const fallback = String(formData.get('category') ?? '').trim();

  if (!categoryId) {
    const others = await prisma.category.findUnique({
      where: { slug: OTHERS_CATEGORY_SLUG },
    });
    return {
      category: others?.name ?? OTHERS_CATEGORY_NAME,
      categoryId: others?.id ?? null,
    };
  }

  const category = await prisma.category.findUnique({
    where: { id: categoryId },
  });
  if (!category) {
    return { category: fallback, categoryId: null };
  }

  if (!category.parentId) {
    const othersChild = await prisma.category.findFirst({
      where: { parentId: category.id, name: OTHERS_CATEGORY_NAME },
      orderBy: { sortOrder: 'asc' },
    });
    if (othersChild) {
      return { category: othersChild.name, categoryId: othersChild.id };
    }
  }

  return {
    category: category.name,
    categoryId: category.id,
  };
}

type ImageInput = { id?: string; url: string };

function parseImageInputs(formData: FormData): ImageInput[] | null {
  const raw = formData.get('imagesJson');
  if (raw === null) {
    return null;
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(String(raw));
  } catch {
    redirect('/admin/products/new?error=invalid');
  }

  if (!Array.isArray(parsed) || parsed.length > IMAGE_MAX_PER_PRODUCT) {
    redirect('/admin/products/new?error=invalid');
  }

  return parsed.map((entry) => {
    if (!entry || typeof entry !== 'object') {
      redirect('/admin/products/new?error=invalid');
    }
    const record = entry as { id?: unknown; url?: unknown };
    const url = typeof record.url === 'string' ? record.url.trim() : '';
    const id = typeof record.id === 'string' ? record.id : undefined;
    if (!url && !id) {
      redirect('/admin/products/new?error=invalid');
    }
    return { id, url };
  });
}

async function resolveCollectionId(
  categoryId: string | null,
  collectionId: string | null,
) {
  if (!categoryId || !collectionId) {
    return null;
  }
  const categories = await prisma.category.findMany({
    select: { id: true, slug: true, parentId: true },
  });
  return isJewelryCategoryPath(categoryId, categories) ? collectionId : null;
}

function buildImagePlan(
  inputs: ImageInput[],
  existingImages: { id: string; url: string; alt: string | null }[],
  productName: string,
) {
  const existingById = new Map(
    existingImages.map((image) => [image.id, image]),
  );
  const kept: { id: string; url: string; alt: string | null; sortOrder: number }[] =
    [];
  const created: { url: string; alt: string; sortOrder: number }[] = [];

  inputs.forEach((input, index) => {
    if (input.id) {
      const image = existingById.get(input.id);
      if (!image) {
        redirect('/admin/products?error=invalid');
      }
      kept.push({
        id: image.id,
        url: image.url,
        alt: image.alt,
        sortOrder: index,
      });
      return;
    }

    if (!isManagedMediaUrl(input.url)) {
      redirect('/admin/products?error=invalid');
    }
    created.push({
      url: input.url,
      alt: `${productName} image ${index + 1}`,
      sortOrder: index,
    });
  });

  const keptIds = new Set(kept.map((image) => image.id));
  return {
    kept,
    created,
    removed: existingImages.filter((image) => !keptIds.has(image.id)),
  };
}

export async function logoutAction() {
  await requireAdmin();
  await destroyAdminSession();
  redirect('/admin/login');
}

export async function createProductAction(formData: FormData) {
  await requireAdmin();

  const name = String(formData.get('name') ?? '').trim();
  const requestedSlug = String(formData.get('slug') ?? '').trim();
  const priceDzd = Number(formData.get('priceDzd'));
  const stock = Math.max(0, Math.round(Number(formData.get('stock') ?? 0)));
  const status = String(formData.get('status') ?? 'active');
  const description = String(formData.get('description') ?? '').trim();
  const details = String(formData.get('details') ?? '').trim();
  const materials = String(formData.get('materials') ?? '').trim();
  const requestedCollectionId =
    String(formData.get('collectionId') ?? '') || null;
  const images = parseImageInputs(formData) ?? [];
  const requestedSku = String(formData.get('sku') ?? '').trim();

  if (!name || !Number.isFinite(priceDzd) || !Number.isFinite(stock)) {
    redirect('/admin/products/new?error=invalid');
  }

  const { category, categoryId } = await resolveCategory(formData);
  const collectionId = await resolveCollectionId(
    categoryId,
    requestedCollectionId,
  );
  const slug = await uniqueProductSlug(slugify(requestedSlug || name));
  const sku = await uniqueSku(requestedSku || `PRD-${slug.toUpperCase()}`);

  for (const image of images) {
    if (!image.url || !isManagedMediaUrl(image.url)) {
      redirect('/admin/products/new?error=invalid');
    }
  }

  let product;
  try {
    product = await prisma.product.create({
      data: {
        name,
        slug,
        category,
        categoryId,
        priceDzd: Math.max(0, Math.round(priceDzd)),
        stock,
        status: status === 'draft' ? 'draft' : 'active',
        sku,
        description,
        details,
        materials,
        collectionId,
        images: {
          create: images.map((image, index) => ({
            url: image.url,
            alt: `${name} image ${index + 1}`,
            sortOrder: index,
          })),
        },
      },
    });
  } catch {
    redirect('/admin/products/new?error=save');
  }

  revalidatePath('/store');
  revalidatePath('/admin/products');
  redirect(`/admin/products/${product.id}?saved=1`);
}

export async function updateProductAction(formData: FormData) {
  await requireAdmin();

  const id = String(formData.get('id') ?? '');
  const name = String(formData.get('name') ?? '').trim();
  const requestedSlug = String(formData.get('slug') ?? '').trim();
  const priceDzd = Number(formData.get('priceDzd'));
  const nextStock = Math.max(0, Math.round(Number(formData.get('stock') ?? 0)));
  const status = String(formData.get('status') ?? 'active');
  const description = String(formData.get('description') ?? '').trim();
  const details = String(formData.get('details') ?? '').trim();
  const materials = String(formData.get('materials') ?? '').trim();
  const requestedCollectionId =
    String(formData.get('collectionId') ?? '') || null;
  const images = parseImageInputs(formData);
  const requestedSku = String(formData.get('sku') ?? '').trim();

  if (
    !id ||
    !name ||
    !Number.isFinite(priceDzd) ||
    !Number.isFinite(nextStock)
  ) {
    redirect(`/admin/products/${id}?error=invalid`);
  }

  const existing = await prisma.product.findUnique({
    where: { id },
    include: { images: { orderBy: { sortOrder: 'asc' } } },
  });
  if (!existing) {
    redirect('/admin/products?error=missing');
  }

  const { category, categoryId } = await resolveCategory(formData);
  const collectionId = await resolveCollectionId(
    categoryId,
    requestedCollectionId,
  );
  const slug = await uniqueProductSlug(slugify(requestedSlug || name), id);
  const sku = await uniqueSku(requestedSku || `PRD-${slug.toUpperCase()}`, id);
  const imagePlan =
    images === null ? null : buildImagePlan(images, existing.images, name);

  const stockDelta = nextStock - existing.stock;

  await prisma.product.update({
    where: { id },
    data: {
      name,
      slug,
      category,
      categoryId,
      priceDzd: Math.max(0, Math.round(priceDzd)),
      stock: nextStock,
      status: status === 'draft' ? 'draft' : 'active',
      sku,
      description,
      details,
      materials,
      collectionId,
    },
  });

  if (stockDelta !== 0) {
    await prisma.inventoryMovement.create({
      data: {
        productId: id,
        productName: name,
        type: 'adjustment',
        quantity: stockDelta,
        note: 'Admin stock adjustment',
      },
    });
  }

  if (imagePlan) {
    await prisma.$transaction(async (tx) => {
      if (imagePlan.kept.length > 0) {
        await tx.productImage.deleteMany({
          where: {
            productId: id,
            id: { notIn: imagePlan.kept.map((image) => image.id) },
          },
        });
      } else {
        await tx.productImage.deleteMany({ where: { productId: id } });
      }

      for (const image of imagePlan.kept) {
        await tx.productImage.update({
          where: { id: image.id },
          data: { sortOrder: image.sortOrder },
        });
      }
      for (const image of imagePlan.created) {
        await tx.productImage.create({
          data: { productId: id, ...image },
        });
      }
    });

    await Promise.all(
      imagePlan.removed.map((image) => deleteManagedImage(image.url)),
    );
  }

  revalidatePath('/store');
  revalidatePath('/admin/products');
  revalidatePath(`/admin/products/${id}`);
  redirect(`/admin/products/${id}?saved=1`);
}

export async function createCollectionAction(formData: FormData) {
  await requireAdmin();

  const name = String(formData.get('name') ?? '').trim();
  const slug = String(formData.get('slug') ?? '').trim();
  const description = String(formData.get('description') ?? '').trim() || null;
  const image = String(formData.get('image') ?? '').trim() || null;
  const sortOrder = Math.round(Number(formData.get('sortOrder') ?? 0)) || 0;

  if (!name || !slug) {
    redirect('/admin/collections/new?error=invalid');
  }

  try {
    await prisma.collection.create({
      data: { name, slug, description, image, sortOrder },
    });
  } catch {
    redirect('/admin/collections/new?error=save');
  }

  revalidatePath('/store');
  revalidatePath('/admin/collections');
  redirect('/admin/collections?saved=1');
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

export async function createCategoryAction(formData: FormData) {
  await requireAdmin();

  const name = String(formData.get('name') ?? '').trim();
  const slug = String(formData.get('slug') ?? '').trim();
  const description = String(formData.get('description') ?? '').trim() || null;
  const image = String(formData.get('image') ?? '').trim() || null;
  const parentId = String(formData.get('parentId') ?? '') || null;
  const active = formData.get('active') !== 'false';
  const sortOrder = Math.round(Number(formData.get('sortOrder') ?? 0)) || 0;

  if (!name || !slug) {
    redirect('/admin/categories/new?error=invalid');
  }

  try {
    await prisma.category.create({
      data: { name, slug, description, image, parentId, active, sortOrder },
    });
  } catch {
    redirect('/admin/categories/new?error=save');
  }

  revalidatePath('/store');
  revalidatePath('/admin/categories');
  redirect('/admin/categories?saved=1');
}

export async function updateCategoryAction(formData: FormData) {
  await requireAdmin();

  const id = String(formData.get('id') ?? '');
  if (!id) {
    redirect('/admin/categories?error=invalid');
  }
  const rawParentId = String(formData.get('parentId') ?? '') || null;
  const parentId = rawParentId === id ? null : rawParentId;

  await prisma.category.update({
    where: { id },
    data: {
      name: String(formData.get('name') ?? '').trim(),
      slug: String(formData.get('slug') ?? '').trim(),
      description: String(formData.get('description') ?? '').trim() || null,
      image: String(formData.get('image') ?? '').trim() || null,
      parentId,
      active: formData.get('active') === 'true',
      sortOrder: Math.round(Number(formData.get('sortOrder') ?? 0)) || 0,
    },
  });

  revalidatePath('/store');
  revalidatePath('/admin/categories');
  redirect('/admin/categories?saved=1');
}

export async function deleteCategoryAction(formData: FormData) {
  await requireAdmin();

  const id = String(formData.get('id') ?? '');
  if (!id) {
    redirect('/admin/categories?error=invalid');
  }

  await prisma.category.delete({ where: { id } });

  revalidatePath('/store');
  revalidatePath('/admin/categories');
  redirect('/admin/categories?saved=deleted');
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
    include: { items: { include: { allocations: true } } },
  });

  if (!order) {
    redirect('/admin/orders?error=missing');
  }

  if (
    status === 'cancelled' &&
    order.status !== 'cancelled' &&
    !order.restockedAt
  ) {
    await prisma.$transaction(async (tx) => {
      if (order.stockMode === 'product') {
        for (const item of order.items) {
          if (!item.productId) {
            continue;
          }
          await tx.product.update({
            where: { id: item.productId },
            data: { stock: { increment: item.quantity } },
          });
          await tx.inventoryMovement.create({
            data: {
              productId: item.productId,
              productName: item.productName,
              type: 'cancellation',
              quantity: item.quantity,
              note: `Order ${order.reference} cancelled`,
            },
          });
        }
      } else {
        for (const item of order.items) {
          if (item.allocations.length > 0) {
            for (const allocation of item.allocations) {
              await tx.productVariant.update({
                where: { id: allocation.variantId },
                data: { stock: { increment: allocation.quantity } },
              });
              await tx.inventoryMovement.create({
                data: {
                  variantId: allocation.variantId,
                  productName: item.productName,
                  type: 'cancellation',
                  quantity: allocation.quantity,
                  note: `Order ${order.reference} cancelled`,
                },
              });
            }
            continue;
          }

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
          if (variant) {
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
        }
      }

      await tx.order.update({
        where: { id },
        data: { status, restockedAt: new Date() },
      });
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

export async function updateDeliveryFeesAction(formData: FormData) {
  await requireAdmin();

  const fees: Record<string, number> = {};

  for (const wilaya of wilayas) {
    const raw = formData.get(`deliveryFee:${wilaya}`);
    const value = Number(raw);
    if (raw === null || !Number.isFinite(value) || value < 0) {
      redirect('/admin/settings?error=invalid');
    }
    fees[wilaya] = Math.round(value);
  }

  await prisma.storeSetting.upsert({
    where: { key: 'delivery_fees' },
    update: { value: JSON.stringify(fees) },
    create: { key: 'delivery_fees', value: JSON.stringify(fees) },
  });

  revalidatePath('/store');
  revalidatePath('/admin/settings');
  redirect('/admin/settings?saved=fees');
}
