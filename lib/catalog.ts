import type { Collection, Product } from '@/data/shiny/types';
import { prisma } from './prisma';

type DbProduct = {
  id: string;
  slug: string;
  name: string;
  description: string;
  details: string;
  materials: string;
  category: string;
  priceDzd: number;
  collection: { slug: string } | null;
  images: { url: string; alt: string | null; sortOrder: number }[];
  variants: { id: string; metal: string; size: string; stock: number; sku: string | null }[];
};

const unique = <T,>(values: T[]) => Array.from(new Set(values));

export function toProduct(record: DbProduct): Product {
  const images = [...record.images]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((image) => image.url);

  const variants = record.variants.map((variant) => ({
    id: variant.id,
    metal: variant.metal,
    size: variant.size,
    stock: variant.stock,
    sku: variant.sku,
  }));

  return {
    id: record.id,
    slug: record.slug,
    name: record.name,
    price: record.priceDzd,
    category: record.category,
    collectionSlug: record.collection?.slug ?? null,
    description: record.description,
    details: record.details,
    materials: record.materials,
    images: images.length > 0 ? images : ['/images/shiny/p1.jpg'],
    metals: unique(variants.map((variant) => variant.metal)),
    sizes: unique(variants.map((variant) => variant.size)),
    variants,
    stock: variants.reduce((total, variant) => total + variant.stock, 0),
  };
}

export const productInclude = {
  collection: { select: { slug: true } },
  images: { orderBy: { sortOrder: 'asc' as const } },
  variants: { orderBy: [{ metal: 'asc' as const }, { size: 'asc' as const }] },
};

export async function getProducts(): Promise<Product[]> {
  const products = await prisma.product.findMany({
    where: { status: 'active' },
    include: productInclude,
    orderBy: { createdAt: 'asc' },
  });
  return products.map(toProduct);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const product = await prisma.product.findUnique({
    where: { slug },
    include: productInclude,
  });
  return product && product.status === 'active' ? toProduct(product) : null;
}

export async function getCollections(): Promise<Collection[]> {
  const collections = await prisma.collection.findMany({
    orderBy: { sortOrder: 'asc' },
  });

  return collections.map((collection) => ({
    id: collection.id,
    slug: collection.slug,
    name: collection.name,
    description: collection.description,
    image: collection.image ?? '/images/shiny/p1.jpg',
    alt: `${collection.name} collection`,
  }));
}

export async function getCollectionBySlug(
  slug: string,
): Promise<Collection | null> {
  const collection = await prisma.collection.findUnique({ where: { slug } });
  if (!collection) {
    return null;
  }
  return {
    id: collection.id,
    slug: collection.slug,
    name: collection.name,
    description: collection.description,
    image: collection.image ?? '/images/shiny/p1.jpg',
    alt: `${collection.name} collection`,
  };
}

export async function getRelatedProducts(
  product: Product,
  limit = 4,
): Promise<Product[]> {
  const products = await getProducts();
  const sameCategory = products.filter(
    (item) => item.category === product.category && item.id !== product.id,
  );
  const others = products.filter(
    (item) => item.category !== product.category && item.id !== product.id,
  );
  return [...sameCategory, ...others].slice(0, limit);
}
