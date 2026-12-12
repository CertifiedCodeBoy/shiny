import {
  GetObjectCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3ServiceException,
} from '@aws-sdk/client-s3';
import { revalidateTag, unstable_cache } from 'next/cache';
import { imageRoute, productImageStorage } from './product-images';

const productKey = /^products\/([0-9a-f-]{36})\.json$/;
const photoKey = /^photos\/([0-9a-f-]{36})\.(?:jpe?g|png|gif|webp|avif)$/;

export type R2Product = {
  id: string;
  name: string;
  priceDzd: number;
  images: string[];
  createdAt: string;
  slug?: string;
  sku?: string;
  stock?: number;
  status?: 'active' | 'draft';
  categorySlug?: string;
  collectionSlug?: string;
  description?: string;
  details?: string;
  materials?: string;
};

function storage() {
  const configured = productImageStorage();
  if (!configured) throw new Error('R2 product storage is not configured.');
  return configured;
}

export function photoUrl(key: string) {
  return photoKey.test(key) ? imageRoute + key.slice('photos/'.length) : null;
}

export function photoKeyFromUrl(url: string) {
  if (!url.startsWith(imageRoute)) return null;
  const key = `photos/${url.slice(imageRoute.length)}`;
  return photoKey.test(key) ? key : null;
}

function parseProduct(value: unknown, id: string): R2Product | null {
  if (!value || typeof value !== 'object') return null;
  const raw = value as Record<string, unknown>;
  if (
    raw.id !== id ||
    typeof raw.name !== 'string' ||
    !raw.name.trim() ||
    !Number.isInteger(raw.priceDzd) ||
    Number(raw.priceDzd) < 0 ||
    !Array.isArray(raw.images)
  )
    return null;
  const images = raw.images.filter(
    (key): key is string => typeof key === 'string' && photoKey.test(key),
  );
  if (images.length === 0) return null;
  const result: R2Product = {
    id,
    name: raw.name.trim(),
    priceDzd: Number(raw.priceDzd),
    images,
    createdAt:
      typeof raw.createdAt === 'string'
        ? raw.createdAt
        : new Date(0).toISOString(),
  };
  for (const field of [
    'slug',
    'sku',
    'categorySlug',
    'collectionSlug',
    'description',
    'details',
    'materials',
  ] as const) {
    if (typeof raw[field] === 'string' && raw[field])
      result[field] = raw[field] as string;
  }
  if (Number.isInteger(raw.stock) && Number(raw.stock) >= 0)
    result.stock = Number(raw.stock);
  if (raw.status === 'active' || raw.status === 'draft')
    result.status = raw.status;
  return result;
}

export async function getR2Product(id: string): Promise<R2Product | null> {
  if (!/^[0-9a-f-]{36}$/.test(id)) return null;
  const { client, bucket } = storage();
  try {
    const object = await client.send(
      new GetObjectCommand({ Bucket: bucket, Key: `products/${id}.json` }),
    );
    if (!object.Body) return null;
    return parseProduct(JSON.parse(await object.Body.transformToString()), id);
  } catch (error) {
    if (
      error instanceof S3ServiceException &&
      error.$metadata.httpStatusCode === 404
    )
      return null;
    throw error;
  }
}

async function readR2Products(): Promise<R2Product[]> {
  const { client, bucket } = storage();
  const ids: string[] = [];
  let cursor: string | undefined;
  do {
    const page = await client.send(
      new ListObjectsV2Command({
        Bucket: bucket,
        Prefix: 'products/',
        ContinuationToken: cursor,
      }),
    );
    for (const object of page.Contents ?? []) {
      const id = productKey.exec(object.Key ?? '')?.[1];
      if (id) ids.push(id);
    }
    cursor = page.IsTruncated ? page.NextContinuationToken : undefined;
  } while (cursor);
  const products = await Promise.all(ids.map(getR2Product));
  return products
    .filter((product): product is R2Product => product !== null)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

const cachedR2Products = unstable_cache(
  readR2Products,
  ['r2-products', process.env.R2_BUCKET_NAME ?? ''],
  { tags: ['r2-products'], revalidate: 10 },
);

export async function listR2Products(): Promise<R2Product[]> {
  return cachedR2Products();
}

export async function saveR2Product(product: R2Product) {
  const { client, bucket } = storage();
  await client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: `products/${product.id}.json`,
      Body: JSON.stringify(product),
      ContentType: 'application/json',
    }),
  );
  // Keep the standalone client's listing usable while the website reads each record.
  const index = await client
    .send(new GetObjectCommand({ Bucket: bucket, Key: 'products/index.json' }))
    .then(
      async (object) =>
        JSON.parse(await object.Body!.transformToString()) as unknown[],
    )
    .catch((error) => {
      if (
        error instanceof S3ServiceException &&
        error.$metadata.httpStatusCode === 404
      )
        return [];
      throw error;
    });
  const rows = Array.isArray(index)
    ? index.filter(
        (row) =>
          row &&
          typeof row === 'object' &&
          (row as { id?: string }).id !== product.id,
      )
    : [];
  rows.unshift({
    id: product.id,
    name: product.name,
    priceDzd: product.priceDzd,
    photoCount: product.images.length,
    createdAt: product.createdAt,
  });
  await client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: 'products/index.json',
      Body: JSON.stringify(rows),
      ContentType: 'application/json',
    }),
  );
  revalidateTag('r2-products');
}
