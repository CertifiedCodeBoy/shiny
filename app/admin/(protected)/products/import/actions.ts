'use server';

import { revalidatePath } from 'next/cache';
import * as XLSX from 'xlsx';
import { requireAdmin } from '@/lib/auth';
import { OTHERS_CATEGORY_NAME, OTHERS_CATEGORY_SLUG } from '@/lib/categories';
import { prisma } from '@/lib/prisma';

export type RawImportRow = {
  rowNumber: number;
  name: string;
  price: string;
  stock: string;
  description: string;
  category: string;
  subcategory: string;
  sku: string;
  image: string;
};

export type ImportRow = RawImportRow & {
  priceDzd: number | null;
  stockQuantity: number | null;
  slug: string;
  resolvedSku: string;
  categoryId: string | null;
  resolvedCategory: string;
  imageUrl: string | null;
  errors: string[];
  status: 'new' | 'update' | 'error';
};

export type ImportPreviewState = {
  error?: string;
  rows?: ImportRow[];
  rawRows?: RawImportRow[];
  summary?: {
    total: number;
    valid: number;
    invalid: number;
    updates: number;
  };
};

export type ImportConfirmState = {
  error?: string;
  imported?: number;
  updated?: number;
  skipped?: number;
  errors?: { rowNumber: number; message: string }[];
};

const HEADER_ALIASES: Record<string, keyof RawImportRow> = {
  'product name': 'name',
  name: 'name',
  'price dzd': 'price',
  price: 'price',
  'stock quantity': 'stock',
  stock: 'stock',
  description: 'description',
  category: 'category',
  subcategory: 'subcategory',
  sku: 'sku',
  'image filename': 'image',
  image: 'image',
  'image url': 'image',
};

function normaliseHeader(value: unknown) {
  return String(value ?? '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

function slugify(value: string) {
  return (
    value
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'product'
  );
}

function parseRowsFromBuffer(buffer: Buffer): RawImportRow[] {
  const workbook = XLSX.read(buffer, { type: 'buffer' });
  const sheetName = workbook.SheetNames[0];
  if (!sheetName) {
    return [];
  }
  const sheet = workbook.Sheets[sheetName];
  const grid = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
    header: 1,
    defval: '',
    raw: false,
  });
  if (grid.length === 0) {
    return [];
  }

  const headerRow = grid[0].map(normaliseHeader);
  const columnMap = new Map<keyof RawImportRow, number>();
  headerRow.forEach((header, index) => {
    const field = HEADER_ALIASES[header];
    if (field && !columnMap.has(field)) {
      columnMap.set(field, index);
    }
  });

  const required: (keyof RawImportRow)[] = ['name', 'price', 'stock'];
  const missing = required.filter((field) => !columnMap.has(field));
  if (missing.length > 0) {
    throw new Error(
      `Missing required column(s): ${missing.join(', ')}. Download the template to be sure.`,
    );
  }

  const rows: RawImportRow[] = [];
  for (let index = 1; index < grid.length; index += 1) {
    const cells = grid[index] ?? [];
    const get = (field: keyof RawImportRow) => {
      const column = columnMap.get(field);
      return column === undefined ? '' : String(cells[column] ?? '').trim();
    };

    const raw: RawImportRow = {
      rowNumber: index + 1,
      name: get('name'),
      price: get('price'),
      stock: get('stock'),
      description: get('description'),
      category: get('category'),
      subcategory: get('subcategory'),
      sku: get('sku'),
      image: get('image'),
    };

    if (
      !raw.name &&
      !raw.price &&
      !raw.stock &&
      !raw.description &&
      !raw.category &&
      !raw.subcategory &&
      !raw.sku &&
      !raw.image
    ) {
      continue;
    }

    rows.push(raw);
  }

  return rows;
}

type CategoryRecord = {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
};
type ExistingProduct = { id: string; sku: string | null; slug: string };

function validateRows(
  rawRows: RawImportRow[],
  categories: CategoryRecord[],
  existingProducts: ExistingProduct[],
): ImportRow[] {
  const categoryBySlug = new Map<string, CategoryRecord>();
  const categoriesByName = new Map<string, CategoryRecord[]>();
  for (const category of categories) {
    categoryBySlug.set(category.slug.trim().toLowerCase(), category);
    const key = category.name.trim().toLowerCase();
    const matches = categoriesByName.get(key) ?? [];
    matches.push(category);
    categoriesByName.set(key, matches);
  }

  const findImportedCategory = (value: string, parentId?: string) => {
    const key = value.trim().toLowerCase();
    const bySlug = categoryBySlug.get(key);
    if (bySlug) {
      if (parentId === undefined || bySlug.parentId === parentId) {
        return bySlug;
      }
    }

    const matches = categoriesByName.get(key) ?? [];
    if (parentId !== undefined) {
      return matches.find((category) => category.parentId === parentId);
    }
    return matches.find((category) => !category.parentId) ?? matches[0];
  };

  const existingBySku = new Map<string, ExistingProduct>();
  for (const product of existingProducts) {
    if (product.sku) {
      existingBySku.set(product.sku.toUpperCase(), product);
    }
  }

  const usedSlugs = new Set(existingProducts.map((product) => product.slug));
  const usedSkus = new Set(
    existingProducts
      .map((product) => product.sku?.toUpperCase())
      .filter((sku): sku is string => Boolean(sku)),
  );
  const seenFileSkus = new Set<string>();

  return rawRows.map((raw) => {
    const errors: string[] = [];
    const priceNumber = Number(raw.price.replace(/\s/g, '').replace(',', '.'));
    const stockNumber = Number(raw.stock.replace(/\s/g, ''));

    if (!raw.name) {
      errors.push('Product name is required.');
    }

    const priceDzd =
      raw.price && Number.isFinite(priceNumber) && priceNumber > 0
        ? Math.round(priceNumber)
        : null;
    if (!raw.price) {
      errors.push('Price DZD is required.');
    } else if (!Number.isFinite(priceNumber) || priceNumber <= 0) {
      errors.push('Price DZD must be a positive number.');
    }

    const stockQuantity =
      raw.stock !== '' && Number.isFinite(stockNumber) && stockNumber >= 0
        ? Math.round(stockNumber)
        : null;
    if (raw.stock === '') {
      errors.push('Stock quantity is required.');
    } else if (!Number.isFinite(stockNumber) || stockNumber < 0) {
      errors.push('Stock quantity cannot be negative.');
    }

    let categoryId: string | null = null;
    let resolvedCategory =
      categoryBySlug.get(OTHERS_CATEGORY_SLUG)?.name ?? OTHERS_CATEGORY_NAME;
    const categoryRecord = raw.category
      ? findImportedCategory(raw.category)
      : undefined;
    const subcategoryRecord = raw.subcategory
      ? findImportedCategory(raw.subcategory, categoryRecord?.id)
      : undefined;

    if (raw.category && !categoryRecord) {
      errors.push(`Unknown category "${raw.category}".`);
    }
    if (raw.subcategory && !subcategoryRecord) {
      errors.push(`Unknown subcategory "${raw.subcategory}".`);
    }
    if (categoryRecord && subcategoryRecord) {
      if (subcategoryRecord.parentId !== categoryRecord.id) {
        errors.push(
          `Subcategory "${raw.subcategory}" is not inside "${raw.category}".`,
        );
      } else {
        categoryId = subcategoryRecord.id;
      }
      resolvedCategory = subcategoryRecord.name;
    } else if (subcategoryRecord) {
      categoryId = subcategoryRecord.id;
      resolvedCategory = subcategoryRecord.name;
    } else if (categoryRecord) {
      const automaticChild = !categoryRecord.parentId
        ? findImportedCategory(OTHERS_CATEGORY_NAME, categoryRecord.id)
        : undefined;
      const chosenCategory = automaticChild ?? categoryRecord;
      categoryId = chosenCategory.id;
      resolvedCategory = chosenCategory.name;
    } else {
      const othersCategory = categoryBySlug.get(OTHERS_CATEGORY_SLUG);
      categoryId = othersCategory?.id ?? null;
      resolvedCategory = othersCategory?.name ?? OTHERS_CATEGORY_NAME;
    }

    const baseSlug = slugify(raw.name || 'product');
    const rawSku = raw.sku.trim();
    if (rawSku && seenFileSkus.has(rawSku.toUpperCase())) {
      errors.push(`Duplicate SKU "${rawSku}" in the import file.`);
    }
    const existing = rawSku
      ? existingBySku.get(rawSku.toUpperCase())
      : undefined;

    let slug: string;
    let resolvedSku: string;
    if (existing) {
      slug = existing.slug;
      resolvedSku = rawSku;
    } else {
      slug = baseSlug;
      let suffix = 1;
      while (usedSlugs.has(slug)) {
        suffix += 1;
        slug = `${baseSlug}-${suffix}`;
      }
      usedSlugs.add(slug);

      resolvedSku = rawSku || `PRD-${slug.toUpperCase()}`;
      if (!rawSku) {
        let skuSuffix = 1;
        const base = resolvedSku;
        while (usedSkus.has(resolvedSku.toUpperCase())) {
          skuSuffix += 1;
          resolvedSku = `${base}-${skuSuffix}`;
        }
      }
      usedSkus.add(resolvedSku.toUpperCase());
    }
    seenFileSkus.add(resolvedSku.toUpperCase());

    let imageUrl: string | null = null;
    if (raw.image) {
      imageUrl =
        /^https?:\/\//i.test(raw.image) || raw.image.startsWith('/')
          ? raw.image
          : `/images/shiny/${raw.image}`;
    }

    return {
      ...raw,
      priceDzd,
      stockQuantity,
      slug,
      resolvedSku,
      categoryId,
      resolvedCategory,
      imageUrl,
      errors,
      status: errors.length > 0 ? 'error' : existing ? 'update' : 'new',
    };
  });
}

async function loadValidationData() {
  const [categories, products] = await Promise.all([
    prisma.category.findMany(),
    prisma.product.findMany({
      select: { id: true, sku: true, slug: true },
    }),
  ]);
  return { categories, products };
}

export async function previewImportAction(
  _previous: ImportPreviewState,
  formData: FormData,
): Promise<ImportPreviewState> {
  await requireAdmin();

  const file = formData.get('file');
  if (!(file instanceof File) || file.size === 0) {
    return { error: 'Choose a CSV or Excel file to import.' };
  }
  if (file.size > 8 * 1024 * 1024) {
    return { error: 'The file is too large. Use a file under 8 MB.' };
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const rawRows = parseRowsFromBuffer(buffer);
    if (rawRows.length === 0) {
      return { error: 'No product rows were found in the file.' };
    }

    const { categories, products } = await loadValidationData();
    const rows = validateRows(rawRows, categories, products);
    const invalid = rows.filter((row) => row.errors.length > 0).length;
    const updates = rows.filter((row) => row.status === 'update').length;

    return {
      rows,
      rawRows,
      summary: {
        total: rows.length,
        valid: rows.length - invalid,
        invalid,
        updates,
      },
    };
  } catch (error) {
    return {
      error:
        error instanceof Error ? error.message : 'The file could not be read.',
    };
  }
}

export async function confirmImportAction(
  _previous: ImportConfirmState,
  formData: FormData,
): Promise<ImportConfirmState> {
  await requireAdmin();

  const rawJson = String(formData.get('rows') ?? '');
  const overwrite = formData.get('overwrite') === 'on';
  const status = formData.get('status') === 'draft' ? 'draft' : 'active';

  let rawRows: RawImportRow[];
  try {
    rawRows = JSON.parse(rawJson) as RawImportRow[];
    if (!Array.isArray(rawRows)) {
      throw new Error('invalid');
    }
  } catch {
    return { error: 'The preview data is invalid. Upload the file again.' };
  }

  const { categories, products } = await loadValidationData();
  const rows = validateRows(rawRows, categories, products);
  const existingBySku = new Map(
    products
      .filter((product) => product.sku)
      .map((product) => [product.sku!.toUpperCase(), product]),
  );

  const errors: { rowNumber: number; message: string }[] = [];
  let imported = 0;
  let updated = 0;
  let skipped = 0;

  for (const row of rows) {
    if (row.errors.length > 0) {
      skipped += 1;
      errors.push({
        rowNumber: row.rowNumber,
        message: row.errors.join(' '),
      });
      continue;
    }

    const existing = existingBySku.get(row.resolvedSku.toUpperCase());
    if (existing && !overwrite) {
      skipped += 1;
      errors.push({
        rowNumber: row.rowNumber,
        message: `SKU ${row.resolvedSku} already exists. Enable "Update existing products" to overwrite it.`,
      });
      continue;
    }

    try {
      if (existing) {
        const existingProduct = await prisma.product.findUnique({
          where: { id: existing.id },
        });
        await prisma.product.update({
          where: { id: existing.id },
          data: {
            name: row.name,
            description: row.description,
            categoryId: row.categoryId,
            category:
              categories.find((category) => category.id === row.categoryId)
                ?.name ?? '',
            priceDzd: row.priceDzd ?? 0,
            stock: row.stockQuantity ?? 0,
            status,
          },
        });
        if (
          existingProduct &&
          existingProduct.stock !== (row.stockQuantity ?? 0)
        ) {
          await prisma.inventoryMovement.create({
            data: {
              productId: existing.id,
              productName: row.name,
              type: 'adjustment',
              quantity: (row.stockQuantity ?? 0) - existingProduct.stock,
              note: 'Bulk import stock update',
            },
          });
        }
        if (row.imageUrl) {
          await prisma.productImage.deleteMany({
            where: { productId: existing.id },
          });
          await prisma.productImage.create({
            data: {
              productId: existing.id,
              url: row.imageUrl,
              alt: `${row.name} image 1`,
              sortOrder: 0,
            },
          });
        }
        updated += 1;
      } else {
        await prisma.product.create({
          data: {
            name: row.name,
            slug: row.slug,
            description: row.description,
            category:
              categories.find((category) => category.id === row.categoryId)
                ?.name ?? '',
            categoryId: row.categoryId,
            priceDzd: row.priceDzd ?? 0,
            stock: row.stockQuantity ?? 0,
            status,
            sku: row.resolvedSku,
            details: '',
            materials: '',
            images: row.imageUrl
              ? {
                  create: {
                    url: row.imageUrl,
                    alt: `${row.name} image 1`,
                    sortOrder: 0,
                  },
                }
              : undefined,
          },
        });
        imported += 1;
      }
    } catch (error) {
      skipped += 1;
      errors.push({
        rowNumber: row.rowNumber,
        message:
          error instanceof Error ? error.message : 'Could not import this row.',
      });
    }
  }

  revalidatePath('/store');
  revalidatePath('/admin/products');

  return { imported, updated, skipped, errors };
}
