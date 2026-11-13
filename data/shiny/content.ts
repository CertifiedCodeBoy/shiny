import type { FaqItem, InfoSection } from './types';

export const brandName = 'SHINY';
export const brandTagline = 'It shines on you.';
export const currency = 'DZD';

export const brandDescription =
  'SHINY is a contemporary jewellery and accessories brand based in Algeria. Inspired by beauty in simplicity, our pieces are designed to complement every moment — from everyday wear to special occasions. We focus on considered details, accessible prices and a warm, welcoming shopping experience.';

export const catalogDescriptions: Record<string, string> = {
  All: 'Discover the SHINY collection — sculptural gold tones, luminous pearls and quietly expressive pieces designed to be worn every day.',
  Rings:
    'Sculptural bands and hand-set stones, made to be stacked, layered and lived in.',
  Necklaces:
    'Fine chains, considered pendants and luminous pearls. Layer them, wear them alone, and make them your own.',
  Bracelets:
    'Weighted chains, delicate bangles and pearl strands. The finishing touch that brings every look together.',
  Earrings:
    'Sculptural hoops and jewel-toned drops designed to frame the face with a warm, understated glow.',
};

export const infoSections: InfoSection[] = [
  {
    id: 'Delivery',
    label: 'Delivery',
    icon: 'truck',
    title: 'Delivery',
    description:
      'We deliver across all 58 Algerian wilayas. The final all-inclusive amount, including delivery, is shown clearly on the checkout page before you place your order.',
    topic: 'Delivery',
  },
  {
    id: 'Payment',
    label: 'Payment',
    icon: 'card',
    title: 'Payment',
    description:
      'Orders are placed directly through the website. Our team will confirm the available payment options with you after your order is received.',
    topic: 'Payment',
  },
  {
    id: 'Returns',
    label: 'Returns',
    icon: 'refresh',
    title: 'Returns',
    description:
      'If something is not right, contact us after delivery so we can help. Please keep the item unworn and in its original packaging.',
    topic: 'Returns',
  },
  {
    id: 'FAQ',
    label: 'FAQ',
    icon: 'help',
    title: 'Frequently Asked Questions',
    description: brandDescription,
    topic: 'FAQ',
  },
  {
    id: 'Terms & Conditions',
    label: 'Terms & Conditions',
    icon: 'file',
    title: 'Terms & Conditions',
    description:
      'By placing an order with SHINY you agree to our terms of sale. Prices are shown in Algerian dinars (DA). Product colours may vary slightly from screen to screen.',
    topic: 'Terms & Conditions',
  },
  {
    id: 'Privacy Policy',
    label: 'Privacy Policy',
    icon: 'file',
    title: 'Privacy Policy',
    description:
      'We only collect the information needed to process your order and improve your experience. We never sell your personal data.',
    topic: 'Privacy Policy',
  },
  {
    id: 'Contact Us',
    label: 'Contact Us',
    icon: 'chat',
    title: 'Contact Us',
    description:
      'Contact details will be published here once verified. In the meantime, you can reach us through the social channels linked from our profile.',
    topic: 'Contact Us',
  },
];

export const faqs: FaqItem[] = [
  {
    topic: 'Delivery',
    question: 'Where do you deliver?',
    answer:
      'We deliver to all 58 Algerian wilayas. You choose your wilaya at checkout and the final all-inclusive amount is shown before you confirm the order.',
  },
  {
    topic: 'Delivery',
    question: 'How long does delivery take?',
    answer:
      'Processing and delivery times vary by wilaya. Our team will contact you after your order to confirm the details.',
  },
  {
    topic: 'Payment',
    question: 'How do I pay?',
    answer:
      'Orders are placed directly on the website. Our team will confirm the available payment options with you after receiving your order.',
  },
  {
    topic: 'Returns',
    question: 'Can I return an item?',
    answer:
      'If something is not right, contact us after delivery. Items should be unworn and in their original packaging.',
  },
  {
    topic: 'FAQ',
    question: 'How should I care for my jewellery?',
    answer:
      'Keep your pieces away from water, perfume and harsh chemicals. Store them individually and polish gently with a soft cloth.',
  },
  {
    topic: 'FAQ',
    question: 'Are the pieces hypoallergenic?',
    answer:
      'Material information is listed on each product page. If you have very sensitive skin, please review the materials before ordering.',
  },
];

export const faqsByTopic = (topic: string) =>
  topic === 'FAQ'
    ? faqs
    : faqs.filter((faq) => faq.topic === topic);
