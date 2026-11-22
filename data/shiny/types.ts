export type Category = string;

export type ProductType = 'SIMPLE' | 'BUNDLE' | 'SET';

export type CategorySummary = {
  id: string;
  slug: string;
  name: string;
  description?: string | null;
  image?: string | null;
  active: boolean;
  parentId?: string | null;
  sortOrder: number;
};

export type CategoryNode = CategorySummary & {
  children: CategoryNode[];
};

export type BundleComponent = {
  id: string;
  productId: string;
  slug: string;
  name: string;
  image: string;
  price: number;
  quantity: number;
};

export type ProductVariant = {
  id: string;
  metal: string;
  size: string;
  stock: number;
  sku?: string | null;
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  price: number;
  category: Category;
  categoryId?: string | null;
  categoryPath: Pick<CategorySummary, 'id' | 'slug' | 'name'>[];
  productType: ProductType;
  sku?: string | null;
  collectionSlug?: string | null;
  description: string;
  details: string;
  materials: string;
  images: string[];
  metals: string[];
  sizes: string[];
  variants: ProductVariant[];
  stock: number;
  bundleItems: BundleComponent[];
};

export type Collection = {
  id: string;
  slug: string;
  name: string;
  description?: string | null;
  image: string;
  alt: string;
};

export type FaqItem = {
  question: string;
  answer: string;
  topic: string;
};

export type InfoSection = {
  id: string;
  label: string;
  icon: 'truck' | 'card' | 'refresh' | 'help' | 'file' | 'chat';
  title: string;
  description: string;
  topic: string;
};

export type NavigationItem = {
  label: string;
  href: string;
};
