import {
  IMAGE_COMPRESS_TARGET_BYTES,
  IMAGE_MAX_BYTES,
  IMAGE_MAX_DIMENSION,
  isAllowedImageType,
} from './config';

type DecodedImage = {
  source: CanvasImageSource;
  width: number;
  height: number;
  close: () => void;
};

async function decodeImage(file: File): Promise<DecodedImage> {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file, {
        imageOrientation: 'from-image',
      });
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        close: () => bitmap.close(),
      };
    } catch {
      // Fall back to an HTML image for browsers with partial support.
    }
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () => reject(new Error('Unsupported image file.'));
      element.src = objectUrl;
    });
    return {
      source: image,
      width: image.naturalWidth,
      height: image.naturalHeight,
      close: () => URL.revokeObjectURL(objectUrl),
    };
  } catch (error) {
    URL.revokeObjectURL(objectUrl);
    throw error;
  }
}

function canvasToFile(
  canvas: HTMLCanvasElement,
  name: string,
  quality: number,
) {
  return new Promise<File>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('The image could not be prepared for upload.'));
          return;
        }
        resolve(
          new File([blob], name.replace(/\.[^.]+$/, '') + '.webp', {
            type: 'image/webp',
          }),
        );
      },
      'image/webp',
      quality,
    );
  });
}

export async function prepareImageFile(file: File) {
  if (!isAllowedImageType(file.type)) {
    throw new Error('Use a JPEG, PNG, WebP, or AVIF image.');
  }
  if (file.size > IMAGE_MAX_BYTES) {
    throw new Error('Each image must be smaller than 10 MB.');
  }

  const decoded = await decodeImage(file);
  try {
    const needsResize =
      decoded.width > IMAGE_MAX_DIMENSION ||
      decoded.height > IMAGE_MAX_DIMENSION;
    if (!needsResize && file.size <= IMAGE_COMPRESS_TARGET_BYTES) {
      return file;
    }

    const scale = Math.min(
      1,
      IMAGE_MAX_DIMENSION / Math.max(decoded.width, decoded.height),
    );
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(decoded.width * scale));
    canvas.height = Math.max(1, Math.round(decoded.height * scale));

    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Your browser could not prepare this image.');
    }
    context.drawImage(decoded.source, 0, 0, canvas.width, canvas.height);

    let result = await canvasToFile(canvas, file.name, 0.82);
    if (result.size > IMAGE_COMPRESS_TARGET_BYTES) {
      result = await canvasToFile(canvas, file.name, 0.68);
    }
    if (result.size > IMAGE_MAX_BYTES) {
      throw new Error('The compressed image is still too large.');
    }
    return result;
  } finally {
    decoded.close();
  }
}

export async function uploadImageFile(file: File) {
  const prepared = await prepareImageFile(file);
  const formData = new FormData();
  formData.append('file', prepared);

  const response = await fetch('/api/admin/media', {
    method: 'POST',
    body: formData,
  });
  const payload = (await response.json().catch(() => ({}))) as {
    url?: string;
    error?: string;
  };

  if (!response.ok || !payload.url) {
    throw new Error(payload.error ?? 'The image could not be uploaded.');
  }

  return { url: payload.url, size: prepared.size };
}

export async function deleteUploadedImage(url: string) {
  try {
    await fetch(`/api/admin/media?url=${encodeURIComponent(url)}`, {
      method: 'DELETE',
    });
  } catch {
    // Best-effort cleanup only.
  }
}
