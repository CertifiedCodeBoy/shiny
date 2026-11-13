export type Category = string;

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
  collectionSlug?: string | null;
  description: string;
  details: string;
  materials: string;
  images: string[];
  metals: string[];
  sizes: string[];
  variants: ProductVariant[];
  stock: number;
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
