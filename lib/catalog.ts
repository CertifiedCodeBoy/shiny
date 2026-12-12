import type {
  CategoryNode,
  Collection,
  CategorySummary,
  Product,
} from '@/data/shiny/types';
import { prisma } from './prisma';
import { syncR2Catalog } from './r2-catalog';
import { isOthersCategorySlug, OTHERS_CATEGORY_SLUG } from './categories';

type CategoryRelation = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  image: string | null;
  active: boolean;
  sortOrder: number;
  parentId: string | null;
  parent?: CategoryRelation | null;
};

type DbProduct = {
  id: string;
  slug: string;
  name: string;
  description: string;
  details: string;
  materials: string;
  category: string;
  priceDzd: number;
  stock: number;
  status: string;
  sku: string | null;
  categoryId: string | null;
  categoryRef: CategoryRelation | null;
  collection: { slug: string } | null;
  images: { url: string; alt: string | null; sortOrder: number }[];
};

const unique = <T>(values: T[]) => Array.from(new Set(values));

const categorySelect = {
  id: true,
  slug: true,
  name: true,
  description: true,
  image: true,
  active: true,
  sortOrder: true,
  parentId: true,
  parent: {
    select: {
      id: true,
      slug: true,
      name: true,
      description: true,
      image: true,
      active: true,
      sortOrder: true,
      parentId: true,
      parent: {
        select: {
          id: true,
          slug: true,
          name: true,
          description: true,
          image: true,
          active: true,
          sortOrder: true,
          parentId: true,
        },
      },
    },
  },
};

export const productInclude = {
  categoryRef: { select: categorySelect },
  collection: { select: { slug: true } },
  images: { orderBy: { sortOrder: 'asc' as const } },
};

function categoryPathOf(category: CategoryRelation | null) {
  const path: Pick<CategorySummary, 'id' | 'slug' | 'name'>[] = [];
  let current: CategoryRelation | null | undefined = category;
  while (current) {
    path.unshift({ id: current.id, slug: current.slug, name: current.name });
    current = current.parent;
  }
  return path;
}

export function toProduct(record: DbProduct): Product {
  const images = [...record.images]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((image) => image.url);

  return {
    id: record.id,
    slug: record.slug,
    name: record.name,
    price: record.priceDzd,
    category: record.category,
    categoryId: record.categoryId,
    categoryPath: categoryPathOf(record.categoryRef),
    sku: record.sku,
    collectionSlug: record.collection?.slug ?? null,
    description: record.description,
    details: record.details,
    materials: record.materials,
    images,
    stock: Math.max(0, record.stock),
  };
}

export async function getProducts(): Promise<Product[]> {
  const ids = await syncR2Catalog();
  const products = await prisma.product.findMany({
    where: { id: { in: ids }, status: 'active' },
    include: productInclude,
    orderBy: { createdAt: 'asc' },
  });
  return products.map(toProduct);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const ids = await syncR2Catalog();
  const product = await prisma.product.findUnique({
    where: { slug },
    include: productInclude,
  });
  return product && ids.includes(product.id) && product.status === 'active'
    ? toProduct(product)
    : null;
}

export async function getCollections(): Promise<Collection[]> {
  const collections = await prisma.collection.findMany({
    orderBy: { sortOrder: 'asc' },
  });

  return collections.map((collection) => ({
    id: collection.id,
    slug: collection.slug,
    name: collection.name,
    description: collection.description,
    image: collection.image ?? '/images/shiny/p1.jpg',
    alt: `${collection.name} collection`,
  }));
}

export async function getCollectionBySlug(
  slug: string,
): Promise<Collection | null> {
  const collection = await prisma.collection.findUnique({ where: { slug } });
  if (!collection) {
    return null;
  }
  return {
    id: collection.id,
    slug: collection.slug,
    name: collection.name,
    description: collection.description,
    image: collection.image ?? '/images/shiny/p1.jpg',
    alt: `${collection.name} collection`,
  };
}

export async function getCategoryTree(
  visibleOnly = true,
): Promise<CategoryNode[]> {
  const [categories, products] = await Promise.all([
    prisma.category.findMany({
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    }),
    getProducts(),
  ]);

  const nodes = new Map<string, CategoryNode>();
  for (const category of categories) {
    nodes.set(category.id, { ...category, children: [] });
  }

  const roots: CategoryNode[] = [];
  for (const category of categories) {
    const node = nodes.get(category.id);
    if (!node) {
      continue;
    }
    const parent = category.parentId ? nodes.get(category.parentId) : undefined;
    if (parent) {
      parent.children.push(node);
    } else {
      roots.push(node);
    }
  }

  const subtreeCount = (
    node: CategoryNode,
    visited = new Set<string>(),
  ): number => {
    if (visited.has(node.id)) {
      return 0;
    }
    visited.add(node.id);
    const direct = products.filter(
      (product) =>
        product.categoryId === node.id ||
        (isOthersCategorySlug(node.slug) && !product.categoryId),
    ).length;
    return (
      direct +
      node.children.reduce(
        (total, child) => total + subtreeCount(child, visited),
        0,
      )
    );
  };

  const filterTree = (node: CategoryNode): CategoryNode | null => {
    if (!node.active) {
      return null;
    }
    const alwaysVisible = isOthersCategorySlug(node.slug);
    if (visibleOnly && subtreeCount(node) === 0 && !alwaysVisible) {
      return null;
    }
    const children = node.children
      .map(filterTree)
      .filter((child): child is CategoryNode => child !== null);
    if (
      visibleOnly &&
      children.length === 0 &&
      subtreeCount(node) === 0 &&
      !alwaysVisible
    ) {
      return null;
    }
    return {
      ...node,
      image:
        isOthersCategorySlug(node.slug) && !node.parentId
          ? (products.find((product) => !product.categoryId)?.images[0] ??
            node.image)
          : node.image,
      children,
    };
  };

  return roots
    .map(filterTree)
    .filter((node): node is CategoryNode => node !== null);
}

export async function getFlatCategories(
  visibleOnly = true,
): Promise<CategorySummary[]> {
  const tree = await getCategoryTree(visibleOnly);
  const result: CategorySummary[] = [];

  const walk = (nodes: CategoryNode[]) => {
    for (const node of nodes) {
      const { children, ...summary } = node;
      result.push(summary);
      walk(children);
    }
  };

  walk(tree);
  return result;
}

export function findCategory(
  categories: CategoryNode[],
  slug: string,
): CategoryNode | null {
  for (const category of categories) {
    if (category.slug === slug) {
      return category;
    }
    const match = findCategory(category.children, slug);
    if (match) {
      return match;
    }
  }
  return null;
}

export function findCategoryPath(
  categories: CategoryNode[],
  slug: string,
  trail: CategoryNode[] = [],
): CategoryNode[] {
  for (const category of categories) {
    const nextTrail = [...trail, category];
    if (category.slug === slug) {
      return nextTrail;
    }
    const match = findCategoryPath(category.children, slug, nextTrail);
    if (match.length > 0) {
      return match;
    }
  }
  return [];
}

function collectCategoryIds(
  node: CategoryNode,
  ids = new Set<string>(),
): Set<string> {
  ids.add(node.id);
  for (const child of node.children) {
    collectCategoryIds(child, ids);
  }
  return ids;
}

export async function getProductsForCategorySlug(
  slug: string,
): Promise<Product[]> {
  const [tree, products] = await Promise.all([
    getCategoryTree(),
    getProducts(),
  ]);
  const category = findCategory(tree, slug);
  if (!category) {
    return [];
  }
  const ids = collectCategoryIds(category);
  const includeUncategorized = category.slug === OTHERS_CATEGORY_SLUG;
  return products.filter(
    (product) =>
      (product.categoryId && ids.has(product.categoryId)) ||
      (includeUncategorized && !product.categoryId),
  );
}

export async function getRelatedProducts(
  product: Product,
  limit = 4,
): Promise<Product[]> {
  const products = await getProducts();
  const sameCategory = products.filter((item) => {
    if (product.categoryId && item.categoryId) {
      return item.categoryId === product.categoryId;
    }
    return item.category === product.category;
  });
  const others = products.filter(
    (item) => item.id !== product.id && !sameCategory.includes(item),
  );
  return [
    ...sameCategory.filter((item) => item.id !== product.id),
    ...others,
  ].slice(0, limit);
}
