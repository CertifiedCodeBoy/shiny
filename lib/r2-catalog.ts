import { cache } from 'react';
import { prisma } from './prisma';
import { listR2Products, photoUrl } from './r2-products';

function slugify(value: string) {
  return (
    value
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'product'
  );
}

/** R2 owns the catalogue; Prisma mirrors it for checkout, stock, and orders. */
export const syncR2Catalog = cache(async () => {
  const records = await listR2Products();
  const ids = records.map((record) => record.id);
  const [existing, categories, collections] = await Promise.all([
    prisma.product.findMany({
      where: { id: { in: ids } },
      include: { images: { orderBy: { sortOrder: 'asc' } } },
    }),
    prisma.category.findMany({ select: { id: true, slug: true, name: true } }),
    prisma.collection.findMany({ select: { id: true, slug: true } }),
  ]);
  const byId = new Map(existing.map((product) => [product.id, product]));
  const categoryBySlug = new Map(
    categories.map((category) => [category.slug, category]),
  );
  const collectionBySlug = new Map(
    collections.map((collection) => [collection.slug, collection]),
  );

  for (const record of records) {
    const category = record.categorySlug
      ? categoryBySlug.get(record.categorySlug)
      : undefined;
    const collection = record.collectionSlug
      ? collectionBySlug.get(record.collectionSlug)
      : undefined;
    const fields = {
      name: record.name,
      slug: record.slug || `${slugify(record.name)}-${record.id.slice(0, 8)}`,
      priceDzd: record.priceDzd,
      category: category?.name ?? '',
      categoryId: category?.id ?? null,
      collectionId: collection?.id ?? null,
      description: record.description ?? '',
      details: record.details ?? '',
      materials: record.materials ?? '',
      sku: record.sku ?? null,
      status: record.status ?? 'active',
    };
    const images = record.images
      .map(photoUrl)
      .filter((url): url is string => url !== null);
    const current = byId.get(record.id);
    if (!current) {
      await prisma.product.create({
        data: {
          id: record.id,
          ...fields,
          stock: record.stock ?? 10,
          productType: 'SIMPLE',
          images: {
            create: images.map((url, sortOrder) => ({
              url,
              sortOrder,
              alt: `${record.name} image ${sortOrder + 1}`,
            })),
          },
        },
      });
      continue;
    }
    if (
      Object.entries(fields).some(
        ([key, value]) => current[key as keyof typeof fields] !== value,
      )
    ) {
      await prisma.product.update({ where: { id: record.id }, data: fields });
    }
    if (
      JSON.stringify(current.images.map((image) => image.url)) !==
      JSON.stringify(images)
    ) {
      await prisma.$transaction([
        prisma.productImage.deleteMany({ where: { productId: record.id } }),
        prisma.productImage.createMany({
          data: images.map((url, sortOrder) => ({
            productId: record.id,
            url,
            sortOrder,
            alt: `${record.name} image ${sortOrder + 1}`,
          })),
        }),
      ]);
    }
  }
  return ids;
});
