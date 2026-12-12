import { GetObjectCommand, S3ServiceException } from '@aws-sdk/client-s3';
import { prisma } from '@/lib/prisma';
import { getAdminSession } from '@/lib/auth';
import {
  imageRoute,
  isProductImageUrl,
  productImageStorage,
} from '@/lib/product-images';

export async function GET(
  _request: Request,
  context: { params: Promise<{ filename: string }> },
) {
  const { filename } = await context.params;
  const url = imageRoute + filename;
  if (!isProductImageUrl(url)) return new Response(null, { status: 404 });
  const published = await prisma.productImage.findFirst({
    where: { url, product: { status: 'active' } },
    select: { id: true },
  });
  if (!published && !(await getAdminSession()))
    return new Response(null, { status: 404 });
  const storage = productImageStorage();
  if (!storage) return new Response(null, { status: 503 });
  try {
    const object = await storage.client.send(
      new GetObjectCommand({
        Bucket: storage.bucket,
        Key: `photos/${filename}`,
      }),
    );
    if (!object.Body) return new Response(null, { status: 502 });
    return new Response(object.Body.transformToWebStream(), {
      headers: {
        'Content-Type': object.ContentType ?? 'application/octet-stream',
        'Content-Security-Policy': "default-src 'none'; sandbox",
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': published
          ? 'public, max-age=31536000, immutable'
          : 'private, no-store',
      },
    });
  } catch (error) {
    const missing =
      error instanceof S3ServiceException &&
      error.$metadata.httpStatusCode === 404;
    return new Response(null, { status: missing ? 404 : 502 });
  }
}
