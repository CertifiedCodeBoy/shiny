import { S3Client } from '@aws-sdk/client-s3';

export const imageRoute = '/api/product-images/';
const imageName =
  /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\.(?:jpg|jpeg|png|gif|webp|avif)$/;

export function isProductImageUrl(url: string) {
  return (
    typeof url === 'string' &&
    url.startsWith(imageRoute) &&
    imageName.test(url.slice(imageRoute.length))
  );
}

export function productImageStorage() {
  const {
    R2_ACCOUNT_ID,
    R2_BUCKET_NAME,
    R2_ACCESS_KEY_ID,
    R2_SECRET_ACCESS_KEY,
  } = process.env;
  if (
    !R2_ACCOUNT_ID ||
    !R2_BUCKET_NAME ||
    !R2_ACCESS_KEY_ID ||
    !R2_SECRET_ACCESS_KEY
  )
    return null;
  const client = new S3Client({
    region: 'auto',
    endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: R2_ACCESS_KEY_ID,
      secretAccessKey: R2_SECRET_ACCESS_KEY,
    },
  });
  return { client, bucket: R2_BUCKET_NAME };
}

export function photoFormat(bytes: Buffer) {
  if (bytes.subarray(0, 3).equals(Buffer.from([255, 216, 255])))
    return { ext: 'jpg', type: 'image/jpeg' };
  if (bytes.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex')))
    return { ext: 'png', type: 'image/png' };
  if (['GIF87a', 'GIF89a'].includes(bytes.toString('ascii', 0, 6)))
    return { ext: 'gif', type: 'image/gif' };
  if (
    bytes.toString('ascii', 0, 4) === 'RIFF' &&
    bytes.toString('ascii', 8, 12) === 'WEBP'
  )
    return { ext: 'webp', type: 'image/webp' };
  return null;
}
