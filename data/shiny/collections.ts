import type { Category, NavigationItem } from './types';

export const heroImage =
  'https://images.pexels.com/photos/4550866/pexels-photo-4550866.jpeg?auto=compress&cs=tinysrgb&w=1600&h=1000&fit=crop&crop=faces';
export const campaignImage =
  'https://images.unsplash.com/photo-1764974345389-09da4244809c?auto=format&fit=crop&w=1600&q=80';
export const featuredCollectionImage =
  'https://images.unsplash.com/photo-1741071520895-47d81779c11e?auto=format&fit=crop&w=1200&q=80';

export const headerNavigation: NavigationItem[] = [
  { label: 'Catalog', href: '/store/collections' },
  { label: 'About Us', href: '/store#about' },
  { label: 'Delivery', href: '/store#delivery' },
];

export const footerColumns: {
  title: string;
  links: {
    label: string;
    href?: string;
    category?: Category;
    info?: string;
  }[];
}[] = [
  {
    title: 'Catalog',
    links: [
      { label: 'All jewellery', href: '/store/collections' },
      { label: 'Earrings', category: 'Earrings' },
      { label: 'Rings', category: 'Rings' },
      { label: 'Bracelets', category: 'Bracelets' },
      { label: 'Necklaces', category: 'Necklaces' },
    ],
  },
  {
    title: 'Information',
    links: [
      { label: 'About Us', href: '/store#about' },
      { label: 'Delivery', info: 'Delivery' },
      { label: 'Terms & Conditions', info: 'Terms & Conditions' },
      { label: 'Privacy Policy', info: 'Privacy Policy' },
      { label: 'Payment & FAQ', info: 'FAQ' },
    ],
  },
  {
    title: 'Shopping',
    links: [
      { label: 'Your cart', href: '/store/cart' },
      { label: 'Checkout', href: '/store/checkout' },
      { label: 'Contact Us', info: 'Contact Us' },
    ],
  },
];
