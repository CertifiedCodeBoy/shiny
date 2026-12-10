import { unzipSync } from 'fflate';
import {
  IMAGE_MAX_BYTES,
  IMAGE_MAX_PER_PRODUCT,
  ZIP_MAX_BYTES,
  ZIP_MAX_UNCOMPRESSED_BYTES,
  imageTypeFromName,
} from './config';

export type ZipImageGroup = {
  sku: string;
  productName: string;
  files: File[];
  errors: string[];
};

export type ZipPreview = {
  groups: ZipImageGroup[];
  errors: string[];
  warnings: string[];
  totalFiles: number;
  totalBytes: number;
};

function naturalCompare(a: string, b: string) {
  return a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });
}

function isIgnoredPath(name: string) {
  const segments = name.replace(/\\/g, '/').split('/').filter(Boolean);
  return (
    segments.length === 0 ||
    segments.some(
      (segment) =>
        !segment ||
        segment.startsWith('.') ||
        segment === '__MACOSX',
    )
  );
}

export async function readZipImageGroups(
  zipFile: File,
  rows: { resolvedSku: string; name: string }[],
): Promise<ZipPreview> {
  if (zipFile.size > ZIP_MAX_BYTES) {
    throw new Error('The ZIP file is too large. Use a ZIP under 100 MB.');
  }

  const rowsBySku = new Map(
    rows.map((row) => [row.resolvedSku.trim().toUpperCase(), row]),
  );
  const bytes = new Uint8Array(await zipFile.arrayBuffer());

  let entries: Record<string, Uint8Array>;
  try {
    entries = unzipSync(bytes);
  } catch {
    throw new Error('The ZIP file could not be read.');
  }

  const groupMap = new Map<string, ZipImageGroup>();
  const warnings = new Set<string>();
  const errors: string[] = [];
  let totalFiles = 0;
  let totalBytes = 0;
  let uncompressedBytes = 0;

  for (const [rawName, content] of Object.entries(entries)) {
    if (rawName.endsWith('/') || isIgnoredPath(rawName)) {
      continue;
    }

    uncompressedBytes += content.byteLength;
    if (uncompressedBytes > ZIP_MAX_UNCOMPRESSED_BYTES) {
      throw new Error('The ZIP contents are too large. Use a smaller ZIP.');
    }

    const path = rawName.replace(/\\/g, '/');
    const segments = path.split('/').filter(Boolean);
    const fileName = segments[segments.length - 1] ?? path;
    const skuSegment = segments.find((segment) =>
      rowsBySku.has(segment.toUpperCase()),
    );

    if (!skuSegment) {
      warnings.add(
        `No product SKU matched the folder path "${segments[0] ?? fileName}".`,
      );
      continue;
    }

    const sku = skuSegment.toUpperCase();
    const row = rowsBySku.get(sku);
    if (!row) {
      continue;
    }

    const group =
      groupMap.get(sku) ??
      ({
        sku: row.resolvedSku,
        productName: row.name,
        files: [],
        errors: [],
      } satisfies ZipImageGroup);
    groupMap.set(sku, group);

    const type = imageTypeFromName(fileName);
    if (!type) {
      group.errors.push(
        `"${fileName}" is not a JPEG, PNG, WebP, or AVIF image.`,
      );
      continue;
    }
    if (content.byteLength > IMAGE_MAX_BYTES) {
      group.errors.push(`"${fileName}" is larger than 10 MB.`);
      continue;
    }
    if (group.files.length >= IMAGE_MAX_PER_PRODUCT) {
      group.errors.push(
        `Only the first ${IMAGE_MAX_PER_PRODUCT} images are used.`,
      );
      continue;
    }

    group.files.push(
      new File([new Uint8Array(content)], fileName, {
        type,
      }),
    );
    totalFiles += 1;
    totalBytes += content.byteLength;
  }

  for (const group of groupMap.values()) {
    group.files.sort((a, b) => naturalCompare(a.name, b.name));
  }

  if (totalFiles === 0 && warnings.size === 0) {
    errors.push('No product images were found in the ZIP file.');
  }

  return {
    groups: Array.from(groupMap.values()).sort((a, b) =>
      a.sku.localeCompare(b.sku),
    ),
    errors,
    warnings: Array.from(warnings),
    totalFiles,
    totalBytes,
  };
}
