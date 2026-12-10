'use client';

import { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  GripVertical,
  ImagePlus,
  Star,
  Trash2,
} from 'lucide-react';
import {
  ALLOWED_IMAGE_TYPES,
  IMAGE_MAX_PER_PRODUCT,
  imageTypeFromName,
  isAllowedImageType,
} from '@/lib/media/config';
import {
  deleteUploadedImage,
  uploadImageFile,
} from '@/lib/media/client';

export type ProductImageInput = {
  id?: string;
  url: string;
  alt?: string | null;
};

type ImageItem = {
  key: string;
  id?: string;
  url: string;
  previewUrl: string;
  alt?: string | null;
  name: string;
  status: 'uploading' | 'ready' | 'error';
  error?: string;
  isNew: boolean;
};

function makeKey() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function fileType(file: File) {
  if (isAllowedImageType(file.type)) {
    return file.type;
  }
  const inferred = imageTypeFromName(file.name);
  return inferred ?? file.type;
}

export function ProductImageUploader({
  initialImages,
  uploadEnabled,
}: {
  initialImages: ProductImageInput[];
  uploadEnabled: boolean;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const itemsRef = useRef<ImageItem[]>([]);
  const dragIndexRef = useRef<number | null>(null);
  const [items, setItems] = useState<ImageItem[]>(() =>
    initialImages.map((image, index) => ({
      key: image.id ?? `existing-${index}`,
      id: image.id,
      url: image.url,
      previewUrl: image.url,
      alt: image.alt,
      name: image.alt ?? `Image ${index + 1}`,
      status: 'ready',
      isNew: false,
    })),
  );
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  useEffect(() => {
    return () => {
      for (const item of itemsRef.current) {
        if (item.previewUrl.startsWith('blob:')) {
          URL.revokeObjectURL(item.previewUrl);
        }
      }
    };
  }, []);

  useEffect(() => {
    const form = rootRef.current?.closest('form');
    if (!form) {
      return;
    }
    const preventPendingSubmit = (event: Event) => {
      if (itemsRef.current.some((item) => item.status === 'uploading')) {
        event.preventDefault();
        setError('Wait for the images to finish uploading before saving.');
      }
    };
    form.addEventListener('submit', preventPendingSubmit, true);
    return () =>
      form.removeEventListener('submit', preventPendingSubmit, true);
  }, []);

  function setNextItems(
    updater: (current: ImageItem[]) => ImageItem[],
  ) {
    const next = updater(itemsRef.current);
    itemsRef.current = next;
    setItems(next);
  }

  function updateItem(key: string, changes: Partial<ImageItem>) {
    setNextItems((current) =>
      current.map((item) =>
        item.key === key ? { ...item, ...changes } : item,
      ),
    );
  }

  async function addFiles(files: File[]) {
    if (!uploadEnabled) {
      setError(
        'Image uploads are not configured. Add BLOB_READ_WRITE_TOKEN to enable uploads.',
      );
      return;
    }

    const current = itemsRef.current;
    const available = Math.max(0, IMAGE_MAX_PER_PRODUCT - current.length);
    if (available === 0) {
      setError(
        `You can add up to ${IMAGE_MAX_PER_PRODUCT} images per product.`,
      );
      return;
    }

    const accepted = files.slice(0, available);
    if (files.length > available) {
      setError(
        `Only ${available} more image${available === 1 ? '' : 's'} can be added.`,
      );
    } else {
      setError(null);
    }

    const pending: { item: ImageItem; file: File }[] = [];
    for (const file of accepted) {
      const type = fileType(file);
      if (!isAllowedImageType(type)) {
        setError('Use JPEG, PNG, WebP, or AVIF images.');
        continue;
      }

      const normalized =
        type === file.type
          ? file
          : new File([file], file.name, { type });
      const item: ImageItem = {
        key: makeKey(),
        url: '',
        previewUrl: URL.createObjectURL(normalized),
        name: normalized.name,
        status: 'uploading',
        isNew: true,
      };
      pending.push({ item, file: normalized });
    }

    if (pending.length === 0) {
      return;
    }

    setNextItems((itemsNow) => [
      ...itemsNow,
      ...pending.map(({ item }) => item),
    ]);

    for (const { item, file } of pending) {
      try {
        const uploaded = await uploadImageFile(file);
        if (!itemsRef.current.some((currentItem) => currentItem.key === item.key)) {
          await deleteUploadedImage(uploaded.url);
          continue;
        }
        updateItem(item.key, {
          url: uploaded.url,
          status: 'ready',
          error: undefined,
        });
      } catch (uploadError) {
        updateItem(item.key, {
          status: 'error',
          error:
            uploadError instanceof Error
              ? uploadError.message
              : 'The image could not be uploaded.',
        });
      }
    }
  }

  function removeItem(key: string) {
    const item = itemsRef.current.find((current) => current.key === key);
    if (item?.isNew && item.url) {
      void deleteUploadedImage(item.url);
    }
    if (item?.previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(item.previewUrl);
    }
    setNextItems((current) => current.filter((item) => item.key !== key));
  }

  function moveItem(from: number, to: number) {
    if (to < 0 || to >= itemsRef.current.length) {
      return;
    }
    setNextItems((current) => {
      const next = [...current];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
  }

  function handleDropFiles(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    void addFiles(Array.from(event.dataTransfer.files));
  }

  function handleItemDrop(index: number) {
    const from = dragIndexRef.current;
    dragIndexRef.current = null;
    if (from !== null) {
      moveItem(from, index);
    }
  }

  const readyImages: ProductImageInput[] = items
    .filter((item) => item.status === 'ready' && item.url)
    .map((item) => ({
      ...(item.id ? { id: item.id } : {}),
      url: item.url,
      alt: item.alt,
    }));
  const uploading = items.some((item) => item.status === 'uploading');

  return (
    <div ref={rootRef} className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
          Product images
        </span>
        <span className="text-xs text-warm-500 dark:text-warm-400">
          {items.length} / {IMAGE_MAX_PER_PRODUCT}
        </span>
      </div>

      <input
        type="hidden"
        name="imagesJson"
        value={JSON.stringify(readyImages)}
        readOnly
      />

      {uploadEnabled ? (
        <div
          onDragEnter={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragOver={(event) => event.preventDefault()}
          onDragLeave={(event) => {
            if (event.currentTarget === event.target) {
              setDragging(false);
            }
          }}
          onDrop={handleDropFiles}
          className={`border border-dashed px-4 py-6 text-center transition-colors ${
            dragging
              ? 'border-primary-500 bg-primary-50 dark:bg-primary-950/40'
              : 'border-warm-300 bg-warm-50 dark:border-warm-700 dark:bg-warm-900'
          }`}
        >
          <ImagePlus className="mx-auto h-6 w-6 text-warm-400" aria-hidden="true" />
          <p className="mt-2 text-sm text-warm-600 dark:text-warm-300">
            Drag images here, or choose files from your device.
          </p>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={items.length >= IMAGE_MAX_PER_PRODUCT}
            className="mt-3 inline-flex h-10 items-center border border-warm-300 px-4 text-xs uppercase tracking-[0.12em] text-warm-700 hover:border-warm-700 disabled:opacity-50 dark:border-warm-700 dark:text-warm-200 dark:hover:border-warm-400"
          >
            Choose images
          </button>
          <input
            ref={inputRef}
            type="file"
            accept={ALLOWED_IMAGE_TYPES.join(',')}
            multiple
            className="sr-only"
            onChange={(event) => {
              void addFiles(Array.from(event.target.files ?? []));
              event.target.value = '';
            }}
          />
          <p className="mt-2 text-[0.6875rem] text-warm-500 dark:text-warm-400">
            JPEG, PNG, WebP or AVIF · up to 10 MB each. Large images are
            compressed before upload.
          </p>
        </div>
      ) : (
        <p className="border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100">
          Image uploads are disabled because Blob storage is not configured.
          You can still save drafts without images.
        </p>
      )}

      {error ? (
        <p className="text-sm text-red-700 dark:text-red-300" role="alert">
          {error}
        </p>
      ) : null}

      {items.length > 0 ? (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((item, index) => (
            <li
              key={item.key}
              draggable
              onDragStart={() => {
                dragIndexRef.current = index;
              }}
              onDragOver={(event) => event.preventDefault()}
              onDrop={() => handleItemDrop(index)}
              className="group relative border border-warm-200 bg-white dark:border-warm-800 dark:bg-warm-950"
            >
              <div className="relative aspect-square overflow-hidden bg-warm-100 dark:bg-warm-900">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.previewUrl}
                  alt={item.alt ?? item.name}
                  className="h-full w-full object-cover"
                />
                {item.status === 'uploading' ? (
                  <div className="absolute inset-0 flex items-center justify-center bg-warm-950/55 text-xs uppercase tracking-[0.12em] text-white">
                    Uploading…
                  </div>
                ) : null}
                {item.status === 'error' ? (
                  <div className="absolute inset-0 flex items-center justify-center bg-red-950/70 p-2 text-center text-[0.6875rem] leading-4 text-white">
                    {item.error ?? 'Upload failed'}
                  </div>
                ) : null}
                {index === 0 && item.status === 'ready' ? (
                  <span className="absolute left-2 top-2 bg-primary-500 px-2 py-1 text-[0.5625rem] uppercase tracking-[0.12em] text-white">
                    Primary
                  </span>
                ) : null}
                <span className="absolute right-2 top-2 cursor-grab bg-warm-950/55 p-1 text-white">
                  <GripVertical className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <div className="flex items-center justify-between gap-1 border-t border-warm-200 p-1.5 dark:border-warm-800">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => moveItem(index, 0)}
                    disabled={index === 0}
                    aria-label="Make primary image"
                    className="p-1.5 text-warm-500 hover:text-primary-600 disabled:opacity-30 dark:text-warm-400 dark:hover:text-primary-300"
                  >
                    <Star className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveItem(index, index - 1)}
                    disabled={index === 0}
                    aria-label="Move image earlier"
                    className="p-1.5 text-warm-500 hover:text-warm-800 disabled:opacity-30 dark:text-warm-400 dark:hover:text-warm-100"
                  >
                    <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveItem(index, index + 1)}
                    disabled={index === items.length - 1}
                    aria-label="Move image later"
                    className="p-1.5 text-warm-500 hover:text-warm-800 disabled:opacity-30 dark:text-warm-400 dark:hover:text-warm-100"
                  >
                    <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(item.key)}
                  aria-label="Remove image"
                  className="p-1.5 text-warm-500 hover:text-red-600 dark:text-warm-400 dark:hover:text-red-300"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-warm-500 dark:text-warm-400">
          No images yet. Drafts can be saved without images.
        </p>
      )}

      {uploading ? (
        <p className="text-xs text-warm-500 dark:text-warm-400">
          Keep this page open while images finish uploading.
        </p>
      ) : null}
    </div>
  );
}
