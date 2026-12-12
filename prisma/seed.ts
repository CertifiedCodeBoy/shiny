import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { wilayas } from '../data/shiny/wilayas';

const prisma = new PrismaClient();

type SeedProduct = {
  slug: string;
  name: string;
  category: string;
  priceDzd: number;
  description: string;
  details: string;
  materials: string;
  metals: string[];
  sizes: string[];
  images: string[];
};

type SeedOrderLine = {
  productId: string;
  productName: string;
  productSlug: string;
  image: string | null;
  metal: string;
  size: string;
  unitPriceDzd: number;
  quantity: number;
  lineTotalDzd: number;
};

const collectionSeed = [
  {
    slug: 'rings',
    name: 'Bagues',
    description:
      'Des bandes sculptées et des pierres serties à la main, faites pour être accumulées.',
    image:
      'https://images.unsplash.com/photo-1603561596973-8166e9e089d1?auto=format&fit=crop&w=1200&q=80',
  },
  {
    slug: 'necklaces',
    name: 'Colliers',
    description:
      'Chaînes fines, pendentifs choisis et perles lumineuses à superposer ou à porter seuls.',
    image:
      'https://images.unsplash.com/photo-1595345705177-ffe090eb0784?auto=format&fit=crop&w=1200&q=80',
  },
  {
    slug: 'bracelets',
    name: 'Bracelets',
    description:
      'Chaînes structurées, bracelets délicats et rangées de perles — la touche finale.',
    image:
      'https://images.unsplash.com/photo-1741071520895-47d81779c11e?auto=format&fit=crop&w=1200&q=80',
  },
  {
    slug: 'earrings',
    name: "Boucles d'oreilles",
    description:
      'Créoles sculpturales et gouttes colorées pour encadrer le visage.',
    image:
      'https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=1200&q=80',
  },
];

const categorySeed: {
  slug: string;
  name: string;
  description: string;
  image?: string;
  parentSlug?: string;
  sortOrder: number;
}[] = [
  {
    slug: 'jewelry',
    name: 'Bijoux',
    description: 'Des pièces choisies pour être portées chaque jour.',
    image:
      'https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=1200&q=80',
    parentSlug: 'accessories',
    sortOrder: 0,
  },
  {
    slug: 'accessories',
    name: 'Accessoires',
    description: 'Bijoux, sacs et touches finales.',
    image:
      'https://images.pexels.com/photos/135620/pexels-photo-135620.jpeg?auto=compress&cs=tinysrgb&w=1200',
    sortOrder: 0,
  },
  {
    slug: 'rings',
    name: 'Bagues',
    description: 'Des bandes sculptées et des pierres serties à la main.',
    image:
      'https://images.unsplash.com/photo-1603561596973-8166e9e089d1?auto=format&fit=crop&w=1200&q=80',
    parentSlug: 'jewelry',
    sortOrder: 0,
  },
  {
    slug: 'necklaces',
    name: 'Colliers',
    description: 'Chaînes fines, pendentifs et perles lumineuses.',
    image:
      'https://images.unsplash.com/photo-1595345705177-ffe090eb0784?auto=format&fit=crop&w=1200&q=80',
    parentSlug: 'jewelry',
    sortOrder: 1,
  },
  {
    slug: 'earrings',
    name: "Boucles d'oreilles",
    description: 'Créoles, gouttes et formes sculpturales.',
    image:
      'https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=1200&q=80',
    parentSlug: 'jewelry',
    sortOrder: 2,
  },
  {
    slug: 'bracelets',
    name: 'Bracelets',
    description: 'Chaînes, bracelets rigides et rangées de perles.',
    image:
      'https://images.unsplash.com/photo-1741071520895-47d81779c11e?auto=format&fit=crop&w=1200&q=80',
    parentSlug: 'jewelry',
    sortOrder: 3,
  },
  {
    slug: 'jewelry-sets-bundles',
    name: 'Coffrets bijoux',
    description: 'Ensembles coordonés et coffrets sélectionnés.',
    image:
      'https://images.pexels.com/photos/34529440/pexels-photo-34529440.jpeg?auto=compress&cs=tinysrgb&w=1200',
    parentSlug: 'accessories',
    sortOrder: 1,
  },
  {
    slug: 'bags',
    name: 'Sacs',
    description: 'Sacs et cabas pour la vie de tous les jours.',
    image:
      'https://images.pexels.com/photos/135620/pexels-photo-135620.jpeg?auto=compress&cs=tinysrgb&w=1200',
    parentSlug: 'accessories',
    sortOrder: 2,
  },
  {
    slug: 'hair-accessories',
    name: 'Accessoires cheveux',
    description: 'Le détail qui complète chaque look.',
    image:
      'https://images.pexels.com/photos/8989582/pexels-photo-8989582.jpeg?auto=compress&cs=tinysrgb&w=1200',
    parentSlug: 'accessories',
    sortOrder: 3,
  },
  {
    slug: 'hair-brushes',
    name: 'Brosses à cheveux',
    description: 'Brosses et outils pour les soins capillaires quotidiens.',
    image:
      'https://images.pexels.com/photos/8989582/pexels-photo-8989582.jpeg?auto=compress&cs=tinysrgb&w=1200',
    parentSlug: 'accessories',
    sortOrder: 4,
  },
  {
    slug: 'other-accessories',
    name: 'Autres',
    description:
      'Les accessoires qui ne rentrent pas dans nos autres catégories.',
    image:
      'https://images.pexels.com/photos/34529440/pexels-photo-34529440.jpeg?auto=compress&cs=tinysrgb&w=1200',
    parentSlug: 'accessories',
    sortOrder: 5,
  },
  {
    slug: 'perfumes',
    name: 'Parfums',
    description: 'Des fragrances pour chaque humeur et chaque occasion.',
    image:
      'https://images.pexels.com/photos/31707005/pexels-photo-31707005/free-photo-of-elegant-perfume-bottle-spritzed-in-dark-setting.jpeg?auto=compress&cs=tinysrgb&w=1200',
    sortOrder: 1,
  },
  {
    slug: 'womens-perfumes',
    name: 'Parfums pour femmes',
    description: 'Des fragrances créées pour les femmes.',
    image:
      'https://images.pexels.com/photos/9790391/pexels-photo-9790391.jpeg?auto=compress&cs=tinysrgb&w=1200',
    parentSlug: 'perfumes',
    sortOrder: 0,
  },
  {
    slug: 'mens-perfumes',
    name: 'Parfums pour hommes',
    description: 'Des fragrances créées pour les hommes.',
    image:
      'https://images.pexels.com/photos/31707005/pexels-photo-31707005/free-photo-of-elegant-perfume-bottle-spritzed-in-dark-setting.jpeg?auto=compress&cs=tinysrgb&w=1200',
    parentSlug: 'perfumes',
    sortOrder: 1,
  },
  {
    slug: 'unisex-perfumes',
    name: 'Parfums unisexes',
    description: 'Des fragrances à partager, sans distinction.',
    image:
      'https://images.pexels.com/photos/23230653/pexels-photo-23230653/free-photo-of-studio-shot-of-a-woman-in-a-yellow-shirt-holding-a-bottle-of-perfume.jpeg?auto=compress&cs=tinysrgb&w=1200',
    parentSlug: 'perfumes',
    sortOrder: 2,
  },
  {
    slug: 'perfume-sets',
    name: 'Coffrets parfums',
    description: 'Des coffrets de fragrances à offrir ou à découvrir.',
    image:
      'https://images.pexels.com/photos/28606609/pexels-photo-28606609/free-photo-of-woman-holding-chanel-no-5-perfume-bottle-and-box.jpeg?auto=compress&cs=tinysrgb&w=1200',
    parentSlug: 'perfumes',
    sortOrder: 3,
  },
  {
    slug: 'body-mists',
    name: 'Brumes corporelles',
    description: 'Des brumes légères pour une fraîcheur durable.',
    image:
      'https://images.pexels.com/photos/31707005/pexels-photo-31707005/free-photo-of-elegant-perfume-bottle-spritzed-in-dark-setting.jpeg?auto=compress&cs=tinysrgb&w=1200',
    parentSlug: 'perfumes',
    sortOrder: 4,
  },
  {
    slug: 'beauty',
    name: 'Beauté',
    description: 'Soins, maquillage et essentiels de beauté.',
    image:
      'https://images.pexels.com/photos/3736398/pexels-photo-3736398.jpeg?auto=compress&cs=tinysrgb&w=1200',
    sortOrder: 2,
  },
  {
    slug: 'others',
    name: 'Autres',
    description:
      'Des pièces à découvrir au-delà de nos catégories habituelles.',
    image:
      'https://images.pexels.com/photos/18031833/pexels-photo-18031833.jpeg?auto=compress&cs=tinysrgb&w=1200',
    sortOrder: 3,
  },
  {
    slug: 'skincare',
    name: 'Soins visage',
    description: "Des soins pensés pour révéler l'éclat naturel.",
    image:
      'https://images.pexels.com/photos/3736398/pexels-photo-3736398.jpeg?auto=compress&cs=tinysrgb&w=1200',
    parentSlug: 'beauty',
    sortOrder: 0,
  },
  {
    slug: 'makeup',
    name: 'Maquillage',
    description: 'Les essentiels du maquillage pour toutes les occasions.',
    image:
      'https://images.pexels.com/photos/39392892/pexels-photo-39392892/free-photo-of-elegant-minimalist-skincare-product-display.jpeg?auto=compress&cs=tinysrgb&w=1200',
    parentSlug: 'beauty',
    sortOrder: 1,
  },
  {
    slug: 'body-care',
    name: 'Soins corps',
    description: 'Des formules douces pour prendre soin de la peau.',
    image:
      'https://images.pexels.com/photos/7691112/pexels-photo-7691112.jpeg?auto=compress&cs=tinysrgb&w=1200',
    parentSlug: 'beauty',
    sortOrder: 2,
  },
  {
    slug: 'beauty-tools',
    name: 'Outils beauté',
    description: 'Les outils pratiques de votre routine beauté.',
    image:
      'https://images.pexels.com/photos/10221835/pexels-photo-10221835.jpeg?auto=compress&cs=tinysrgb&w=1200',
    parentSlug: 'beauty',
    sortOrder: 3,
  },
  {
    slug: 'beauty-accessories',
    name: 'Accessoires beauté',
    description: 'Les petits accessoires qui complètent la routine.',
    image:
      'https://images.pexels.com/photos/16008945/pexels-photo-16008945/free-photo-of-creams-in-bottles-with-pumps-standing-on-a-mirror-and-on-yellow-background.jpeg?auto=compress&w=1200',
    parentSlug: 'beauty',
    sortOrder: 4,
  },
  {
    slug: 'others-perfumes',
    name: 'Autres',
    description: 'Les parfums qui ne rentrent pas dans nos autres catégories.',
    parentSlug: 'perfumes',
    sortOrder: 5,
  },
  {
    slug: 'others-beauty',
    name: 'Autres',
    description:
      'Les soins et essentiels qui ne rentrent pas dans nos autres catégories.',
    parentSlug: 'beauty',
    sortOrder: 5,
  },
];

const categorySlugByLegacyName: Record<string, string> = {
  Bagues: 'rings',
  Colliers: 'necklaces',
  "Boucles d'oreilles": 'earrings',
  Bracelets: 'bracelets',
  Sacs: 'bags',
  'Brosses à cheveux': 'hair-brushes',
  'Parfums pour femmes': 'womens-perfumes',
  'Parfums pour hommes': 'mens-perfumes',
  'Brumes corporelles': 'body-mists',
  'Soins visage': 'skincare',
  Maquillage: 'makeup',
  'Soins corps': 'body-care',
  'Coffrets bijoux': 'jewelry-sets-bundles',
};

// Placeholder catalogue. Real product data will replace this via CSV import.
const productSeed: SeedProduct[] = [
  {
    slug: 'eternal-solis-ring',
    sizes: ['J', 'K', 'L', 'M', 'N', 'O'],
    name: 'Bague Eternal Solis',
    category: 'Bagues',
    priceDzd: 2900,
    description:
      'Une bague rayonnante aux lignes épurées, pensée pour se porter seule ou en accumulation.',
    details: 'Bande sculptée, pierre centrale sertie à la main.',
    materials: 'Acier inoxydable doré, pierre synthétique.',
    metals: ['Or', 'Argent'],
    images: [
      'https://images.unsplash.com/photo-1603561596973-8166e9e089d1?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1603561591411-07134e71a2a9?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    slug: 'molten-chain-bracelet',
    sizes: ['S', 'M', 'L'],
    name: 'Bracelet chaîne Molten',
    category: 'Bracelets',
    priceDzd: 2400,
    description:
      'Une chaîne fluide aux reflets fondus qui apporte du mouvement à chaque geste.',
    details: 'Maillons texturés et fermoir ajustable.',
    materials: 'Acier inoxydable doré.',
    metals: ['Or', 'Argent'],
    images: [
      'https://images.unsplash.com/photo-1602173574767-37ac01994b2a?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1758995115643-1e8348bfde39?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    slug: 'gilded-echo-hoops',
    sizes: ['Taille unique'],
    name: 'Créoles Gilded Echo',
    category: "Boucles d'oreilles",
    priceDzd: 1900,
    description:
      'Des créoles lumineuses qui captent la lumière à chaque mouvement.',
    details: 'Fermoir à charnière, confortable à porter toute la journée.',
    materials: 'Acier inoxydable doré.',
    metals: ['Or'],
    images: [
      'https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1680968921717-4abbbe793bb3?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    slug: 'golden-hour-necklace',
    sizes: ['40cm', '45cm', '50cm'],
    name: 'Collier Golden Hour',
    category: 'Colliers',
    priceDzd: 2200,
    description:
      'Un collier chaleureux aux reflets dorés, idéal pour les soirées comme pour le jour.',
    details: 'Chaîne fine et petit pendentif graphique.',
    materials: 'Acier inoxydable doré.',
    metals: ['Or'],
    images: [
      'https://images.unsplash.com/photo-1575407089895-2e477d1b702a?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1625792508553-5e66a81659fa?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    slug: 'serpentine-crystal-bangle',
    sizes: ['Taille unique'],
    name: 'Bracelet serpentin Crystal',
    category: 'Bracelets',
    priceDzd: 2600,
    description:
      'Un bracelet serpentin souple, à la fois graphique et lumineux.',
    details: 'Structure flexible et fermoir dissimulé.',
    materials: 'Acier inoxydable doré, pierres synthétiques.',
    metals: ['Or'],
    images: [
      'https://images.unsplash.com/photo-1787769499628-cc33a6c79ad9?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1786052347285-3ad7f12c738f?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    slug: 'pink-stone-hoops',
    sizes: ['Taille unique'],
    name: 'Créoles pierre rose',
    category: "Boucles d'oreilles",
    priceDzd: 1700,
    description:
      "Des créoles fines rehaussées d'une pierre rose douce et lumineuse.",
    details: 'Pierres serties sur le pourtour et fermoir à charnière.',
    materials: 'Pierre synthétique rose, acier inoxydable doré.',
    metals: ['Or'],
    images: [
      'https://images.unsplash.com/photo-1645993261661-dde7f59f25b1?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1780480904773-a754b8b0d1f8?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    slug: 'solis-halo-pendant',
    sizes: ['40cm', '45cm', '50cm'],
    name: 'Pendentif Solis Halo',
    category: 'Colliers',
    priceDzd: 2100,
    description:
      "Un pendentif lumineux entouré d'un halo de pierres étincelantes.",
    details: 'Pierre centrale, halo serti et chaîne fine incluse.',
    materials: 'Acier inoxydable doré, pierres synthétiques.',
    metals: ['Or'],
    images: [
      'https://images.unsplash.com/photo-1569397288884-4d43d6738fbd?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1787520543189-8ce72b56ea19?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    slug: 'pearl-whisper-necklace',
    sizes: ['40cm', '45cm', '50cm'],
    name: 'Collier Pearl Whisper',
    category: 'Colliers',
    priceDzd: 2800,
    description:
      'Un collier de perles lumineux, discret et facile à porter au quotidien.',
    details: 'Perles sélectionnées une à une et chaîne ajustable.',
    materials: 'Perles synthétiques, acier inoxydable doré.',
    metals: ['Or'],
    images: [
      'https://images.unsplash.com/photo-1595345705177-ffe090eb0784?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1640083239745-9bbd77a2097f?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    slug: 'bluebell-drop-earrings',
    sizes: ['Taille unique'],
    name: "Boucles d'oreilles Bluebell",
    category: "Boucles d'oreilles",
    priceDzd: 1600,
    description:
      'Des gouttes délicates qui apportent une note colorée et lumineuse.',
    details: 'Pierre en goutte et crochets dorés.',
    materials: 'Pierre synthétique bleue, acier inoxydable doré.',
    metals: ['Or'],
    images: [
      'https://images.unsplash.com/photo-1779132064796-24f2c47cc542?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1758995115555-766abbd9a491?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    slug: 'sculptural-pebble-ring',
    sizes: ['J', 'K', 'L', 'M', 'N', 'O'],
    name: 'Bague sculpturale Pebble',
    category: 'Bagues',
    priceDzd: 1500,
    description:
      'Une bague au volume doux et organique, facile à porter tous les jours.',
    details: 'Forme sculptée, finition lisse et brillante.',
    materials: 'Acier inoxydable doré.',
    metals: ['Or', 'Argent'],
    images: [
      'https://images.unsplash.com/photo-1589426056403-25c5faaac8ea?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1573575154350-35e29dfd6cdc?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    slug: 'moonlit-drop-lariat',
    sizes: ['40cm', '45cm', '50cm'],
    name: 'Collier lariat Moonlit Drop',
    category: 'Colliers',
    priceDzd: 2000,
    description:
      'Un lariat délicat terminé par une goutte qui retient la lumière.',
    details: 'Pendentif goutte et chaîne ajustable.',
    materials: 'Acier inoxydable doré, perle synthétique.',
    metals: ['Or'],
    images: [
      'https://images.unsplash.com/photo-1664178266066-e37e0d25e6a1?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1779167326965-eb7c6bcc4062?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    slug: 'crystal-tennis-bracelet',
    sizes: ['S', 'M', 'L'],
    name: 'Bracelet tennis Crystal',
    category: 'Bracelets',
    priceDzd: 2700,
    description:
      'Un bracelet tennis étincelant qui ajoute une touche raffinée à toutes les tenues.',
    details: 'Pierres serties tout autour et fermoir sécurisé.',
    materials: 'Acier inoxydable doré, pierres synthétiques.',
    metals: ['Or'],
    images: [
      'https://images.unsplash.com/photo-1628785517892-dbcd2f2719ed?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1761567523998-e6c6f114f3d8?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    slug: 'pearl-strand-bracelet',
    sizes: ['S', 'M', 'L'],
    name: 'Bracelet perles Pearl Strand',
    category: 'Bracelets',
    priceDzd: 2300,
    description:
      'Un rang de perles lumineuses qui pose une note classique et douce.',
    details: 'Perles régulières et fermoir doré.',
    materials: 'Perles synthétiques, acier inoxydable doré.',
    metals: ['Or'],
    images: [
      'https://images.unsplash.com/photo-1786052337516-9fb23fcf36de?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1694617232492-3c804e06f234?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    slug: 'heritage-signet-ring',
    sizes: ['J', 'K', 'L', 'M', 'N', 'O'],
    name: 'Bague chevalière Heritage',
    category: 'Bagues',
    priceDzd: 2100,
    description:
      'Une chevalière affirmée, inspirée des bijoux intemporels hérités.',
    details: 'Surface polie et gravure sobre.',
    materials: 'Acier inoxydable doré.',
    metals: ['Or', 'Argent'],
    images: [
      'https://images.unsplash.com/photo-1561995975-a23cdb019dce?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1591209695498-d4c00abe85f5?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    slug: 'signature-watch-bangle',
    sizes: ['Taille unique'],
    name: 'Bracelet montre Signature',
    category: 'Bracelets',
    priceDzd: 3200,
    description:
      'Un bracelet montre au style précieux, entre minimalisme et caractère.',
    details: 'Cadran compact et bracelet rigide ajustable.',
    materials: 'Acier inoxydable doré, verre minéral.',
    metals: ['Or'],
    images: [
      'https://images.unsplash.com/photo-1507679622673-989605832e3d?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1762513461072-5008c7f6511d?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    slug: 'dune-hoop-earrings',
    sizes: ['Taille unique'],
    name: 'Créoles Dune',
    category: "Boucles d'oreilles",
    priceDzd: 1400,
    description:
      'Des créoles arrondies aux lignes douces, parfaites pour une tenue simple.',
    details: 'Forme large et légère, fermoir à charnière.',
    materials: 'Acier inoxydable doré et argenté.',
    metals: ['Or', 'Argent'],
    images: [
      'https://images.unsplash.com/photo-1689775701503-9e31125f0183?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1605035184674-1ee3fa430b7e?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    slug: 'amber-veil-eau-de-parfum',
    name: 'Amber Veil — Eau de parfum',
    category: 'Parfums',
    priceDzd: 4200,
    description:
      "Une fragrance ambrée et chaleureuse qui enveloppe la peau d'une élégance douce.",
    details: 'Notes ambrées, vanille et bois doux.',
    materials: 'Eau de parfum, 50 ml.',
    metals: ['Standard'],
    sizes: ['50 ml'],
    images: [
      'https://images.pexels.com/photos/9790391/pexels-photo-9790391.jpeg?auto=compress&cs=tinysrgb&w=1200',
    ],
  },
  {
    slug: 'cedar-trail-eau-de-toilette',
    name: 'Cedar Trail — Eau de toilette',
    category: 'Parfums',
    priceDzd: 3800,
    description:
      "Une fragrance boisée et fraîche, inspirée d'une promenade dans les cèdres.",
    details: 'Notes de cèdre, bergamote et musc clair.',
    materials: 'Eau de toilette, 100 ml.',
    metals: ['Standard'],
    sizes: ['100 ml'],
    images: [
      'https://images.pexels.com/photos/31707005/pexels-photo-31707005/free-photo-of-elegant-perfume-bottle-spritzed-in-dark-setting.jpeg?auto=compress&cs=tinysrgb&w=1200',
    ],
  },
  {
    slug: 'soft-musk-body-mist',
    name: 'Soft Musk — Brume corporelle',
    category: 'Brumes corporelles',
    priceDzd: 1800,
    description:
      'Une brume légère au musc doux pour une fraîcheur subtile tout au long de la journée.',
    details: 'Musc doux et fleurs blanches.',
    materials: 'Brume corporelle, 200 ml.',
    metals: ['Standard'],
    sizes: ['200 ml'],
    images: [
      'https://images.pexels.com/photos/23230653/pexels-photo-23230653/free-photo-of-studio-shot-of-a-woman-in-a-yellow-shirt-holding-a-bottle-of-perfume.jpeg?auto=compress&cs=tinysrgb&w=1200',
    ],
  },
  {
    slug: 'daily-glow-serum',
    name: 'Daily Glow — Sérum visage',
    category: 'Soins visage',
    priceDzd: 2400,
    description:
      "Un sérum léger qui réveille l'éclat naturel et laisse la peau lisse.",
    details: 'Application matin et soir sur une peau propre.',
    materials: 'Sérum visage, 30 ml.',
    metals: ['Standard'],
    sizes: ['30 ml'],
    images: [
      'https://images.pexels.com/photos/3736398/pexels-photo-3736398.jpeg?auto=compress&cs=tinysrgb&w=1200',
    ],
  },
  {
    slug: 'velvet-matte-lipstick',
    name: 'Velvet Matte — Rouge à lèvres',
    category: 'Maquillage',
    priceDzd: 1600,
    description:
      "Un rouge à lèvres mat et confortable, d'une couleur intense et veloutée.",
    details: 'Finition mate longue tenue.',
    materials: 'Rouge à lèvres, 4 g.',
    metals: ['Standard'],
    sizes: ['Taille unique'],
    images: [
      'https://images.pexels.com/photos/39392892/pexels-photo-39392892/free-photo-of-elegant-minimalist-skincare-product-display.jpeg?auto=compress&cs=tinysrgb&w=1200',
    ],
  },
  {
    slug: 'silk-hand-cream',
    name: 'Silk Hand — Crème pour les mains',
    category: 'Soins corps',
    priceDzd: 1200,
    description:
      'Une crème onctueuse qui nourrit les mains sans laisser de film gras.',
    details: 'À appliquer autant de fois que nécessaire.',
    materials: 'Crème pour les mains, 75 ml.',
    metals: ['Standard'],
    sizes: ['75 ml'],
    images: [
      'https://images.pexels.com/photos/7691112/pexels-photo-7691112.jpeg?auto=compress&cs=tinysrgb&w=1200',
    ],
  },
  {
    slug: 'everyday-structured-tote',
    name: 'Sac cabas structuré Everyday',
    category: 'Sacs',
    priceDzd: 3200,
    description:
      'Un cabas structuré et spacieux, pensé pour accompagner toutes les journées.',
    details: 'Une poche intérieure et une fermeture magnétique.',
    materials: 'Cuir synthétique texturé.',
    metals: ['Standard'],
    sizes: ['Taille unique'],
    images: [
      'https://images.pexels.com/photos/135620/pexels-photo-135620.jpeg?auto=compress&cs=tinysrgb&w=1200',
    ],
  },
  {
    slug: 'smoothing-hair-brush',
    name: 'Brosse lissante Smoothing',
    category: 'Brosses à cheveux',
    priceDzd: 1400,
    description:
      'Une brosse douce qui démêle et lisse les cheveux sans les abîmer.',
    details: 'Poils souples et poignée confortable.',
    materials: 'Plastique recyclé et poils synthétiques souples.',
    metals: ['Standard'],
    sizes: ['Taille unique'],
    images: [
      'https://images.pexels.com/photos/8989582/pexels-photo-8989582.jpeg?auto=compress&cs=tinysrgb&w=1200',
    ],
  },
];

async function main() {
  const collectionByCategory = new Map<string, string>();

  for (const [index, collection] of collectionSeed.entries()) {
    const record = await prisma.collection.upsert({
      where: { slug: collection.slug },
      update: {
        name: collection.name,
        description: collection.description,
        image: collection.image,
        sortOrder: index,
      },
      create: {
        slug: collection.slug,
        name: collection.name,
        description: collection.description,
        image: collection.image,
        sortOrder: index,
      },
    });
    collectionByCategory.set(collection.name, record.id);
  }

  const categoryIdBySlug = new Map<string, string>();

  const orderedCategories = [
    ...categorySeed.filter((category) => !category.parentSlug),
    ...categorySeed.filter((category) => category.parentSlug),
  ];

  for (const category of orderedCategories) {
    const parentId = category.parentSlug
      ? (categoryIdBySlug.get(category.parentSlug) ?? null)
      : null;
    const record = await prisma.category.upsert({
      where: { slug: category.slug },
      update: {
        name: category.name,
        description: category.description,
        image: category.image,
        active: true,
        sortOrder: category.sortOrder,
        parentId,
      },
      create: {
        slug: category.slug,
        name: category.name,
        description: category.description,
        image: category.image,
        active: true,
        sortOrder: category.sortOrder,
        parentId,
      },
    });
    categoryIdBySlug.set(category.slug, record.id);
  }

  const jewelryCategories = new Set([
    'Bagues',
    'Colliers',
    "Boucles d'oreilles",
    'Bracelets',
    'Coffrets bijoux',
  ]);
  const stockFor = (category: string) =>
    jewelryCategories.has(category) ? 12 : 20;

  // Real products come from R2. Demo records are opt-in for isolated previews.
  if (process.env.SEED_DEMO_DATA === 'true') {
    for (const product of productSeed) {
      const collectionId = collectionByCategory.get(product.category) ?? null;
      const categoryId =
        categoryIdBySlug.get(
          categorySlugByLegacyName[product.category] ?? '',
        ) ?? null;
      const sku = `PRD-${product.slug.toUpperCase()}`;
      const stock = stockFor(product.category);

      const record = await prisma.product.upsert({
        where: { slug: product.slug },
        update: {
          name: product.name,
          description: product.description,
          details: product.details,
          materials: product.materials,
          category: product.category,
          priceDzd: product.priceDzd,
          stock,
          status: 'active',
          productType: 'SIMPLE',
          sku,
          categoryId,
          collectionId,
        },
        create: {
          slug: product.slug,
          name: product.name,
          description: product.description,
          details: product.details,
          materials: product.materials,
          category: product.category,
          priceDzd: product.priceDzd,
          stock,
          status: 'active',
          productType: 'SIMPLE',
          sku,
          categoryId,
          collectionId,
        },
      });

      await prisma.productImage.deleteMany({ where: { productId: record.id } });
      await prisma.productImage.createMany({
        data: product.images.map((url, index) => ({
          productId: record.id,
          url,
          alt: `${product.name} image ${index + 1}`,
          sortOrder: index,
        })),
      });
    }

    const bundleSeed = [
      {
        slug: 'signature-gold-trio',
        name: 'Trio doré Signature',
        category: 'Coffrets bijoux',
        categorySlug: 'jewelry-sets-bundles',
        description:
          'Un coffret réunissant trois pièces dorées choisies pour se porter ensemble ou séparément.',
        details:
          "Bague Eternal Solis, collier Pearl Whisper et boucles d'oreilles Bluebell réunis dans un seul coffret.",
        materials: 'Acier inoxydable doré, perles et pierres synthétiques.',
        images: [
          'https://images.pexels.com/photos/34529440/pexels-photo-34529440.jpeg?auto=compress&cs=tinysrgb&w=1200',
        ],
        components: [
          { slug: 'eternal-solis-ring', quantity: 1 },
          { slug: 'pearl-whisper-necklace', quantity: 1 },
          { slug: 'bluebell-drop-earrings', quantity: 1 },
        ],
      },
    ];

    for (const bundle of bundleSeed) {
      const bundleCategoryId =
        categoryIdBySlug.get(bundle.categorySlug) ?? null;
      const componentRecords = await prisma.product.findMany({
        where: { slug: { in: bundle.components.map((item) => item.slug) } },
        select: { id: true, slug: true, priceDzd: true },
      });
      const componentById = new Map(
        componentRecords.map((record) => [record.slug, record]),
      );
      const priceDzd = bundle.components.reduce(
        (total, item) =>
          total + (componentById.get(item.slug)?.priceDzd ?? 0) * item.quantity,
        0,
      );
      const sku = `PRD-${bundle.slug.toUpperCase()}`;

      const record = await prisma.product.upsert({
        where: { slug: bundle.slug },
        update: {
          name: bundle.name,
          description: bundle.description,
          details: bundle.details,
          materials: bundle.materials,
          category: bundle.category,
          priceDzd,
          stock: 12,
          status: 'active',
          productType: 'SIMPLE',
          sku,
          categoryId: bundleCategoryId,
        },
        create: {
          slug: bundle.slug,
          name: bundle.name,
          description: bundle.description,
          details: bundle.details,
          materials: bundle.materials,
          category: bundle.category,
          priceDzd,
          stock: 12,
          status: 'active',
          productType: 'SIMPLE',
          sku,
          categoryId: bundleCategoryId,
        },
      });

      await prisma.productImage.deleteMany({ where: { productId: record.id } });
      await prisma.productImage.createMany({
        data: bundle.images.map((url, index) => ({
          productId: record.id,
          url,
          alt: `${bundle.name} image ${index + 1}`,
          sortOrder: index,
        })),
      });
    }
  }

  const adminEmail = process.env.ADMIN_EMAIL ?? 'shiny-admin';
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (adminPassword) {
    const passwordHash = await bcrypt.hash(adminPassword, 12);
    await prisma.adminUser.upsert({
      where: { email: adminEmail },
      update: { passwordHash },
      create: {
        email: adminEmail,
        passwordHash,
        name: 'SHINY Administrator',
      },
    });
  } else {
    console.warn('ADMIN_PASSWORD not set — skipping admin seed.');
  }

  await prisma.storeSetting.upsert({
    where: { key: 'delivery_fee_dzd' },
    update: {},
    create: { key: 'delivery_fee_dzd', value: '500' },
  });

  const remoteWilayas = new Set([
    'Adrar',
    'Tamanrasset',
    'Illizi',
    'Tindouf',
    'Timimoun',
    'Bordj Badji Mokhtar',
    'Béni Abbès',
    'In Salah',
    'In Guezzam',
    'Djanet',
    "El M'Ghair",
    'El Meniaa',
  ]);
  const deliveryFees = Object.fromEntries(
    wilayas.map((wilaya) => [wilaya, remoteWilayas.has(wilaya) ? 800 : 500]),
  );

  await prisma.storeSetting.upsert({
    where: { key: 'delivery_fees' },
    update: {},
    create: { key: 'delivery_fees', value: JSON.stringify(deliveryFees) },
  });

  const orderSeed = [
    {
      reference: 'SHINY-DEMO-PENDING',
      status: 'pending',
      customerName: 'Amina Bensalem',
      customerPhone: '0550 12 34 56',
      customerEmail: 'amina@example.com',
      wilaya: 'Alger',
      commune: 'Bab Ezzouar',
      address: '12 Rue des Oliviers',
      notes: 'Please call before delivery.',
      daysAgo: 0,
      items: [
        {
          productSlug: 'eternal-solis-ring',
          metal: 'Or',
          size: 'M',
          quantity: 1,
        },
        {
          productSlug: 'pearl-strand-bracelet',
          metal: 'Or',
          size: 'M',
          quantity: 1,
        },
      ],
    },
    {
      reference: 'SHINY-DEMO-CONFIRMED',
      status: 'confirmed',
      customerName: 'Yacine Haddad',
      customerPhone: '0661 98 76 54',
      customerEmail: null,
      wilaya: 'Oran',
      commune: 'Bir El Djir',
      address: '45 Boulevard de la Soummam',
      notes: null,
      daysAgo: 2,
      items: [
        {
          productSlug: 'dune-hoop-earrings',
          metal: 'Argent',
          size: 'Taille unique',
          quantity: 2,
        },
      ],
    },
    {
      reference: 'SHINY-DEMO-DELIVERED',
      status: 'delivered',
      customerName: 'Lina Cherif',
      customerPhone: '0770 44 22 11',
      customerEmail: 'lina@example.com',
      wilaya: 'Constantine',
      commune: 'El Khroub',
      address: '8 Cité Les Palmiers',
      notes: 'Delivered to the concierge.',
      daysAgo: 6,
      items: [
        {
          productSlug: 'heritage-signet-ring',
          metal: 'Argent',
          size: 'N',
          quantity: 1,
        },
        {
          productSlug: 'signature-watch-bangle',
          metal: 'Or',
          size: 'S',
          quantity: 1,
        },
      ],
    },
    {
      reference: 'SHINY-DEMO-CANCELLED',
      status: 'cancelled',
      customerName: 'Sofiane Meziane',
      customerPhone: '0555 33 66 99',
      customerEmail: null,
      wilaya: 'Tamanrasset',
      commune: 'Tamanrasset Centre',
      address: '22 Rue de l’Atlas',
      notes: 'Customer cancelled after confirmation.',
      daysAgo: 9,
      items: [
        {
          productSlug: 'molten-chain-bracelet',
          metal: 'Or',
          size: 'M',
          quantity: 1,
        },
      ],
    },
  ] as const;

  if (process.env.SEED_DEMO_DATA === 'true') {
    for (const order of orderSeed) {
      const existing = await prisma.order.findUnique({
        where: { reference: order.reference },
      });
      if (existing) {
        continue;
      }

      const lines: SeedOrderLine[] = [];
      for (const item of order.items) {
        const product = await prisma.product.findUnique({
          where: { slug: item.productSlug },
          include: { images: { orderBy: { sortOrder: 'asc' } } },
        });
        if (!product) {
          continue;
        }
        const lineTotalDzd = product.priceDzd * item.quantity;
        lines.push({
          productId: product.id,
          productName: product.name,
          productSlug: product.slug,
          image: product.images[0]?.url ?? null,
          metal: item.metal,
          size: item.size,
          unitPriceDzd: product.priceDzd,
          quantity: item.quantity,
          lineTotalDzd,
        });
      }

      if (lines.length === 0) {
        continue;
      }

      const subtotalDzd = lines.reduce(
        (sum, line) => sum + line.lineTotalDzd,
        0,
      );
      const deliveryDzd = deliveryFees[order.wilaya] ?? 500;

      await prisma.order.create({
        data: {
          reference: order.reference,
          token: crypto.randomUUID(),
          status: order.status,
          customerName: order.customerName,
          customerPhone: order.customerPhone,
          customerEmail: order.customerEmail,
          wilaya: order.wilaya,
          commune: order.commune,
          address: order.address,
          notes: order.notes,
          subtotalDzd,
          deliveryDzd,
          totalDzd: subtotalDzd + deliveryDzd,
          createdAt: new Date(Date.now() - order.daysAgo * 24 * 60 * 60 * 1000),
          items: { create: lines },
        },
      });
    }
  }

  console.log(
    'Seed complete: administrator, categories, collections, and delivery settings.',
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
