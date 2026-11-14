import {
  brandDescription,
  faqs,
  infoSections,
} from '@/data/shiny/content';

export const en = {
  meta: {
    homeTitle: 'SHINY | Jewellery & Accessories in Algeria',
    homeDescription:
      'Discover SHINY jewellery — rings, necklaces, bracelets and earrings with delivery across all 58 Algerian wilayas.',
    collectionsTitle: 'The Collection',
    collectionsDescription: 'Browse all SHINY jewellery pieces.',
    cartTitle: 'Shopping Cart',
    checkoutTitle: 'Checkout',
    confirmationTitle: 'Order Confirmation',
    collectionFallbackTitle: 'Collection',
    collectionFallbackDescription: 'Browse the SHINY collection.',
    productFallbackTitle: 'Product',
    productFallbackDescription: 'SHINY jewellery.',
  },
  nav: {
    breadcrumb: 'Breadcrumb',
    home: 'Home',
    catalog: 'Catalog',
    about: 'About Us',
    delivery: 'Delivery',
    information: 'Information',
    shopByCategory: 'Shop by category',
    clientCare: 'Client care',
    mobileNavigation: 'Mobile navigation',
    primaryNavigation: 'Primary navigation',
    openMenu: 'Open menu',
    closeNavigation: 'Close navigation',
    homeAria: 'SHINY home',
    searchJewellery: 'Search jewellery',
    shoppingBag: 'Shopping bag',
    items: 'items',
  },
  hero: {
    eyebrow: 'SHINY — It shines on you',
    titleLine1: 'Jewellery That',
    titleLine2: 'Speaks for You',
    description:
      'Discover rings, necklaces, bracelets and earrings designed to complement every moment — thoughtfully selected and delivered across Algeria.',
    shopNow: 'Shop Now',
    discover: 'Discover SHINY',
    imageAlt: 'Smiling woman wearing gold jewellery',
  },
  home: {
    aboutEyebrow: 'About SHINY',
    aboutTitle: 'Jewellery made for everyday moments',
    aboutBody: brandDescription,
    brandTagline: 'It shines on you.',
    exploreCollection: 'Explore the collection',
    deliveryTitle: 'Nationwide delivery',
    deliveryText:
      'We deliver to all 58 Algerian wilayas. Choose your wilaya at checkout and see one clear all-inclusive total before you order.',
    selectionTitle: 'Considered selection',
    selectionText:
      'Each piece is selected for its finish, comfort and versatility. Product details and materials are listed clearly on every page.',
    simpleTitle: 'Shopping made simple',
    simpleText:
      'Browse freely, add pieces to your bag and check out as a guest. No account is required.',
  },
  editorial: {
    eyebrow: 'The SHINY Edit',
    title: 'Made to be worn every day',
    aria: 'SHINY jewellery',
  },
  catalog: {
    all: 'All',
    pieces: 'pieces',
    sortBy: 'Sort by',
    featured: 'Featured',
    priceAsc: 'Price: low to high',
    priceDesc: 'Price: high to low',
    name: 'Name',
    noPieces: 'No pieces are available here yet. Explore',
    allJewellery: 'all jewellery',
    descriptionFallback:
      'Discover considered pieces designed to be worn every day.',
    descriptions: {
      All: 'Discover the SHINY collection — sculptural gold tones, luminous pearls and quietly expressive pieces designed to be worn every day.',
      Rings:
        'Sculptural bands and hand-set stones, made to be stacked, layered and lived in.',
      Necklaces:
        'Fine chains, considered pendants and luminous pearls. Layer them, wear them alone, and make them your own.',
      Bracelets:
        'Weighted chains, delicate bangles and pearl strands. The finishing touch that brings every look together.',
      Earrings:
        'Sculptural hoops and jewel-toned drops designed to frame the face with a warm, understated glow.',
    } as Record<string, string>,
  },
  product: {
    metal: 'Metal',
    size: 'Size',
    inStock: 'In stock — ready to be prepared for delivery.',
    unavailable: 'Currently unavailable in this combination.',
    addToCart: 'Add to Cart',
    quantity: 'quantity of',
    decreaseQuantity: 'Decrease quantity of',
    increaseQuantity: 'Increase quantity of',
    deliveryNotice:
      'Delivery across all 58 Algerian wilayas. The all-inclusive total is shown at checkout.',
    details: 'Product details',
    materials: 'Materials',
    deliveryInfo: 'Delivery information',
    deliveryInfoText:
      'We deliver to all 58 Algerian wilayas. Choose your wilaya at checkout to see the all-inclusive total before placing your order.',
    returns: 'Returns',
    returnsText:
      'If something is not right, contact us after delivery. Items should be unworn and in their original packaging.',
    youMayLike: 'You may also like',
    completeLook: 'Complete the look',
    soldOut: 'Sold out',
    detailView: 'detail view',
    previousProducts: 'Previous products',
    nextProducts: 'Next products',
  },
  cart: {
    title: 'Shopping Cart',
    deliveryBanner: 'Delivery available across all 58 Algerian wilayas',
    emptyTitle: 'Your bag is empty',
    emptyBody: 'Discover considered pieces made to be worn every day.',
    continueShopping: 'Continue Shopping',
    total: 'Total',
    allInclusive: 'All-inclusive, including delivery.',
    viewCart: 'View Cart',
    checkout: 'Checkout',
    items: 'Items',
    orderSummary: 'Order Summary',
    subtotal: 'Subtotal',
    emptyCartTitle: 'Your shopping cart is empty.',
    emptyCartBody:
      'Explore the collection and find the piece that feels like you.',
    continueShoppingLower: 'Continue shopping',
    totalInclusive:
      'All-inclusive total, including delivery to your wilaya.',
    closeAria: 'Close shopping cart',
    decrease: 'Decrease quantity of',
    increase: 'Increase quantity of',
    remove: 'Remove',
  },
  checkout: {
    title: 'Checkout',
    intro:
      'No account needed. Enter your delivery details and review the all-inclusive total before placing your order.',
    fullName: 'Full name',
    phone: 'Phone number',
    email: 'Email (optional)',
    wilaya: 'Wilaya',
    selectWilaya: 'Select your wilaya',
    commune: 'Commune',
    address: 'Delivery address',
    notes: 'Order notes (optional)',
    placeOrder: 'Place order',
    placing: 'Placing order…',
    backToCart: 'Back to cart',
    orderSummary: 'Order Summary',
    pieces: 'pieces',
    delivery: 'Delivery',
    totalAllInclusive: 'Total (all-inclusive)',
    finalAmount:
      'This is the final amount for your order, including delivery to your wilaya.',
    cartEmptyTitle: 'Your cart is empty',
    cartEmptyBody:
      'Add a piece to your cart before continuing to checkout.',
    exploreCollection: 'Explore the collection',
    errors: {
      checkFields: 'Please check the highlighted fields and try again.',
      name: 'Please enter your full name.',
      nameLong: 'Name is too long.',
      phone:
        'Enter a valid Algerian phone number (e.g. 0550 00 00 00).',
      email: 'Enter a valid email.',
      wilaya: 'Please choose your wilaya.',
      commune: 'Please enter your commune.',
      address: 'Please enter your delivery address.',
      cartEmpty: 'Your cart is empty.',
      cartUnreadable:
        'Your cart could not be read. Please refresh and retry.',
      cartInvalid: 'Your cart is invalid. Please refresh and retry.',
      productUnavailable:
        'A product in your cart is no longer available.',
      variantUnavailable: '{product} is no longer available in that option.',
      stockLeft: 'Only {stock} of {product} left in that option.',
      orderFailed: 'We could not place your order. Please try again.',
    },
  },
  search: {
    title: 'Search',
    placeholder: 'Search rings, necklaces, earrings…',
    aria: 'Search products',
    results: 'results',
    browse: 'Browse pieces',
    noResults: 'No pieces match “{query}”. Try another search.',
    close: 'Close dialog',
  },
  footer: {
    tagline: 'It shines on you.',
    description:
      'Contemporary jewellery and accessories, selected to be worn every day.',
    rights: 'All rights reserved.',
    deliveryNote:
      'Delivery available across all 58 Algerian wilayas.',
    titles: {
      Catalog: 'Catalog',
      Information: 'Information',
      Shopping: 'Shopping',
    } as Record<string, string>,
    labels: {
      'All jewellery': 'All jewellery',
      'About Us': 'About Us',
      Delivery: 'Delivery',
      'Terms & Conditions': 'Terms & Conditions',
      'Privacy Policy': 'Privacy Policy',
      'Payment & FAQ': 'Payment & FAQ',
      'Your cart': 'Your cart',
      Checkout: 'Checkout',
      'Contact Us': 'Contact Us',
    } as Record<string, string>,
  },
  info: {
    sections: infoSections,
    faqs,
  },
  language: {
    label: 'Language',
    fr: 'Français',
    en: 'English',
    ar: 'العربية',
    switchTo: 'Switch language',
  },
  order: {
    thankYou: 'Thank you, {name}',
    received:
      'Your order has been received. Our team will contact you on {phone} to confirm the details.',
    reference: 'Order reference',
    summary: 'Order summary',
    total: 'Total (all-inclusive)',
    deliveryDetails: 'Delivery details',
    next: 'What happens next',
    nextText:
      'We will confirm your order and the available payment options. No payment has been taken on this website.',
    continueShopping: 'Continue shopping',
  },
};

export type Dictionary = typeof en;
