export const IMAGE_MAX_BYTES = 10 * 1024 * 1024;
export const IMAGE_UPLOAD_MAX_BYTES = 4 * 1024 * 1024;
export const IMAGE_COMPRESS_TARGET_BYTES = 1_750_000;
export const IMAGE_MAX_DIMENSION = 2000;
export const IMAGE_MAX_PER_PRODUCT = 12;
export const ZIP_MAX_BYTES = 100 * 1024 * 1024;
export const ZIP_MAX_UNCOMPRESSED_BYTES = 250 * 1024 * 1024;

export const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
] as const;

export type AllowedImageType = (typeof ALLOWED_IMAGE_TYPES)[number];

export const IMAGE_EXTENSION_BY_TYPE: Record<AllowedImageType, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
};

export const IMAGE_TYPE_BY_EXTENSION: Record<string, AllowedImageType> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  avif: 'image/avif',
};

export function isAllowedImageType(
  value: string,
): value is AllowedImageType {
  return (ALLOWED_IMAGE_TYPES as readonly string[]).includes(value);
}

export function imageTypeFromName(name: string) {
  const extension = name.split('.').pop()?.toLowerCase() ?? '';
  return IMAGE_TYPE_BY_EXTENSION[extension] ?? null;
}

export function isManagedMediaUrl(value: string) {
  if (value.startsWith('/uploads/')) {
    return true;
  }

  try {
    const url = new URL(value);
    return (
      url.protocol === 'https:' &&
      url.hostname.endsWith('.public.blob.vercel-storage.com')
    );
  } catch {
    return false;
  }
}
