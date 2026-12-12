import { DeleteObjectCommand, PutObjectCommand } from '@aws-sdk/client-s3';
import { imageRoute, productImageStorage } from '@/lib/product-images';
import { photoKeyFromUrl } from '@/lib/r2-products';

export type MediaUploadMode = 'r2' | 'disabled';

export function getMediaUploadMode(): MediaUploadMode {
  return productImageStorage() ? 'r2' : 'disabled';
}

export async function storeImage(input: {
  buffer: Buffer;
  key: string;
  contentType: string;
}) {
  const storage = productImageStorage();
  if (!storage) throw new Error('R2 product storage is not configured.');
  await storage.client.send(
    new PutObjectCommand({
      Bucket: storage.bucket,
      Key: input.key,
      Body: input.buffer,
      ContentType: input.contentType,
    }),
  );
  return {
    url: imageRoute + input.key.slice('photos/'.length),
    mode: 'r2' as const,
  };
}

export async function deleteManagedImage(url: string) {
  const key = photoKeyFromUrl(url);
  const storage = productImageStorage();
  if (!key || !storage) return;
  await storage.client.send(
    new DeleteObjectCommand({ Bucket: storage.bucket, Key: key }),
  );
}
