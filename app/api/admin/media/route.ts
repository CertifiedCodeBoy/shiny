import { NextResponse } from 'next/server';
import sizeOf from 'image-size';
import { getAdminSession } from '@/lib/auth';
import {
  IMAGE_EXTENSION_BY_TYPE,
  IMAGE_UPLOAD_MAX_BYTES,
  isAllowedImageType,
  isManagedMediaUrl,
} from '@/lib/media/config';
import { deleteManagedImage, storeImage } from '@/lib/media/storage';

export const runtime = 'nodejs';

function detectedImageType(buffer: Buffer) {
  try {
    const result = sizeOf(buffer);
    switch (result.type) {
      case 'jpg':
      case 'jpeg':
        return 'image/jpeg' as const;
      case 'png':
        return 'image/png' as const;
      case 'webp':
        return 'image/webp' as const;
      case 'avif':
        return 'image/avif' as const;
      default:
        return null;
    }
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get('file');

  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: 'Choose an image to upload.' }, {
      status: 400,
    });
  }
  if (file.size > IMAGE_UPLOAD_MAX_BYTES) {
    return NextResponse.json(
      { error: 'The image is too large. Use an image under 4 MB.' },
      { status: 400 },
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const detectedType = detectedImageType(buffer);
  if (!detectedType || !isAllowedImageType(detectedType)) {
    return NextResponse.json(
      { error: 'Use a JPEG, PNG, WebP, or AVIF image.' },
      { status: 400 },
    );
  }

  const now = new Date();
  const extension = IMAGE_EXTENSION_BY_TYPE[detectedType];
  const key = [
    'products',
    String(now.getUTCFullYear()),
    String(now.getUTCMonth() + 1).padStart(2, '0'),
    `${crypto.randomUUID()}.${extension}`,
  ].join('/');

  try {
    const result = await storeImage({
      buffer,
      key,
      contentType: detectedType,
    });
    return NextResponse.json({
      url: result.url,
      contentType: detectedType,
      size: file.size,
      mode: result.mode,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : 'The image could not be uploaded.',
      },
      { status: 500 },
    );
  }
}

export async function DELETE(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  const url = new URL(request.url).searchParams.get('url') ?? '';
  if (!isManagedMediaUrl(url)) {
    return NextResponse.json({ error: 'Invalid image URL.' }, { status: 400 });
  }

  await deleteManagedImage(url);
  return new NextResponse(null, { status: 204 });
}
