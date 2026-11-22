import type {
  BundleComponent,
  CategoryNode,
  Collection,
  CategorySummary,
  Product,
  ProductType,
} from '@/data/shiny/types';
import { getBundleAvailability } from './bundles';
import { prisma } from './prisma';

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
  status: string;
  productType: string;
  sku: string | null;
  categoryId: string | null;
  categoryRef: CategoryRelation | null;
  collection: { slug: string } | null;
  images: { url: string; alt: string | null; sortOrder: number }[];
  variants: {
    id: string;
    metal: string;
    size: string;
    stock: number;
    sku: string | null;
  }[];
  bundleItems: {
    id: string;
    quantity: number;
    component: {
      id: string;
      slug: string;
      name: string;
      priceDzd: number;
      status: string;
      images: { url: string }[];
      variants: { id: string; stock: number }[];
    };
  }[];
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
  variants: { orderBy: [{ metal: 'asc' as const }, { size: 'asc' as const }] },
  bundleItems: {
    orderBy: { sortOrder: 'asc' as const },
    include: {
      component: {
        include: {
          images: { orderBy: { sortOrder: 'asc' as const } },
          variants: true,
        },
      },
    },
  },
};

function productTypeOf(value: string): ProductType {
  return value === 'BUNDLE' || value === 'SET' ? value : 'SIMPLE';
}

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

  const variants = record.variants.map((variant) => ({
    id: variant.id,
    metal: variant.metal,
    size: variant.size,
    stock: variant.stock,
    sku: variant.sku,
  }));

  const productType = productTypeOf(record.productType);
  const bundleItems: BundleComponent[] = record.bundleItems.map((item) => ({
    id: item.id,
    productId: item.component.id,
    slug: item.component.slug,
    name: item.component.name,
    image: item.component.images[0]?.url ?? '/images/shiny/p1.jpg',
    price: item.component.priceDzd,
    quantity: item.quantity,
  }));

  const ownStock = variants.reduce(
    (total, variant) => total + variant.stock,
    0,
  );
  const stock =
    productType === 'SIMPLE'
      ? ownStock
      : getBundleAvailability(
          ownStock,
          record.bundleItems.map((item) => ({
            id: item.id,
            quantity: item.quantity,
            variants:
              item.component.status === 'active'
                ? item.component.variants.map((variant) => ({
                    id: variant.id,
                    stock: variant.stock,
                  }))
                : [],
          })),
        );

  return {
    id: record.id,
    slug: record.slug,
    name: record.name,
    price: record.priceDzd,
    category: record.category,
    categoryId: record.categoryId,
    categoryPath: categoryPathOf(record.categoryRef),
    productType,
    sku: record.sku,
    collectionSlug: record.collection?.slug ?? null,
    description: record.description,
    details: record.details,
    materials: record.materials,
    images: images.length > 0 ? images : ['/images/shiny/p1.jpg'],
    metals: unique(variants.map((variant) => variant.metal)),
    sizes: unique(variants.map((variant) => variant.size)),
    variants,
    stock,
    bundleItems,
  };
}

export async function getProducts(): Promise<Product[]> {
  const products = await prisma.product.findMany({
    where: { status: 'active' },
    include: productInclude,
    orderBy: { createdAt: 'asc' },
  });
  return products.map(toProduct);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const product = await prisma.product.findUnique({
    where: { slug },
    include: productInclude,
  });
  return product && product.status === 'active' ? toProduct(product) : null;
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
      (product) => product.categoryId === node.id,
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
    if (visibleOnly && subtreeCount(node) === 0) {
      return null;
    }
    const children = node.children
      .map(filterTree)
      .filter((child): child is CategoryNode => child !== null);
    if (visibleOnly && children.length === 0 && subtreeCount(node) === 0) {
      return null;
    }
    return { ...node, children };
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
  return products.filter(
    (product) => product.categoryId && ids.has(product.categoryId),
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
