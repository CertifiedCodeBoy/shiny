import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { del, put } from '@vercel/blob';
import { isManagedMediaUrl } from './config';

export type MediaUploadMode = 'blob' | 'local' | 'disabled';

export function getMediaUploadMode(): MediaUploadMode {
  if (
    process.env.BLOB_READ_WRITE_TOKEN ||
    (process.env.BLOB_STORE_ID && process.env.VERCEL_OIDC_TOKEN)
  ) {
    return 'blob';
  }
  if (process.env.NODE_ENV !== 'production') {
    return 'local';
  }
  return 'disabled';
}

export async function storeImage(input: {
  buffer: Buffer;
  key: string;
  contentType: string;
}) {
  const mode = getMediaUploadMode();

  if (mode === 'blob') {
    const blob = await put(input.key, input.buffer, {
      access: 'public',
      addRandomSuffix: false,
      contentType: input.contentType,
    });
    return { url: blob.url, mode };
  }

  if (mode === 'local') {
    const filePath = path.join(process.cwd(), 'public', 'uploads', input.key);
    await mkdir(path.dirname(filePath), { recursive: true });
    await writeFile(filePath, input.buffer);
    return { url: `/uploads/${input.key}`, mode };
  }

  throw new Error(
    'Image uploads are not configured. Add BLOB_READ_WRITE_TOKEN or connect a Vercel Blob store.',
  );
}

export async function deleteManagedImage(url: string) {
  if (!isManagedMediaUrl(url)) {
    return;
  }

  try {
    if (url.startsWith('/uploads/')) {
      const relativePath = url.slice('/uploads/'.length);
      if (
        !relativePath ||
        relativePath.includes('..') ||
        path.isAbsolute(relativePath)
      ) {
        return;
      }
      await unlink(
        path.join(process.cwd(), 'public', 'uploads', relativePath),
      ).catch(() => undefined);
      return;
    }

    await del(url);
  } catch {
    // Image cleanup must never block saving product changes.
  }
}
