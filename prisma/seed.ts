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

const ringSizes = ['J', 'K', 'L', 'M', 'N', 'O'];
const braceletSizes = ['S', 'M', 'L'];
const necklaceSizes = ['40cm', '45cm', '50cm'];
const earringSizes = ['One size'];

const collectionSeed = [
  {
    slug: 'rings',
    name: 'Rings',
    description:
      'Sculptural bands and hand-set stones, made to be stacked, layered and lived in.',
    image:
      'https://images.unsplash.com/photo-1603561596973-8166e9e089d1?auto=format&fit=crop&w=1200&q=80',
  },
  {
    slug: 'necklaces',
    name: 'Necklaces',
    description:
      'Fine chains, considered pendants and luminous pearls to layer or wear alone.',
    image:
      'https://images.unsplash.com/photo-1595345705177-ffe090eb0784?auto=format&fit=crop&w=1200&q=80',
  },
  {
    slug: 'bracelets',
    name: 'Bracelets',
    description:
      'Weighted chains, delicate bangles and pearl strands — the finishing touch.',
    image:
      'https://images.unsplash.com/photo-1741071520895-47d81779c11e?auto=format&fit=crop&w=1200&q=80',
  },
  {
    slug: 'earrings',
    name: 'Earrings',
    description:
      'Sculptural hoops and jewel-toned drops designed to frame the face.',
    image:
      'https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=1200&q=80',
  },
];

// Placeholder catalogue. Real product data will replace this via CSV import.
const productSeed: SeedProduct[] = [
  {
    slug: 'eternal-solis-ring',
    name: 'Eternal Solis Ring',
    category: 'Rings',
    priceDzd: 2900,
    description:
      'A smooth, radiant band with a classic silhouette, designed to complement every day.',
    details:
      'Hand-finished with a sculpted profile that sits comfortably on the finger.',
    materials: 'Gold-tone stainless steel. Nickel free.',
    metals: ['Gold', 'Silver'],
    sizes: ringSizes,
    images: [
      'https://images.unsplash.com/photo-1603561596973-8166e9e089d1?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1603561591411-07134e71a2a9?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    slug: 'molten-chain-bracelet',
    name: 'Molten Chain Bracelet',
    category: 'Bracelets',
    priceDzd: 2400,
    description:
      'A fluid chain of softly melted links, weighted for a polished feel.',
    details:
      'Organic links assembled by hand with an adjustable clasp.',
    materials: 'Gold-tone stainless steel with tarnish-resistant finish.',
    metals: ['Gold', 'Silver'],
    sizes: braceletSizes,
    images: [
      'https://images.unsplash.com/photo-1602173574767-37ac01994b2a?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1758995115643-1e8348bfde39?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    slug: 'gilded-echo-hoops',
    name: 'The Gilded Echo Hoops',
    category: 'Earrings',
    priceDzd: 1900,
    description:
      'Sculptural twisted hoops that frame the face with a warm golden glow.',
    details: 'Hand-formed and polished with a secure click closure.',
    materials: 'Gold-tone stainless steel. Nickel free.',
    metals: ['Gold', 'Silver'],
    sizes: earringSizes,
    images: [
      'https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1680968921717-4abbbe793bb3?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    slug: 'golden-hour-necklace',
    name: 'Golden Hour Layered Necklace',
    category: 'Necklaces',
    priceDzd: 2200,
    description:
      'A layered silhouette with a fine chain, an engraved disc and a sculpted pendant.',
    details: 'A single clasp keeps both layers perfectly placed.',
    materials: 'Gold-tone stainless steel chain and pendant.',
    metals: ['Gold', 'Silver'],
    sizes: necklaceSizes,
    images: [
      'https://images.unsplash.com/photo-1575407089895-2e477d1b702a?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1625792508553-5e66a81659fa?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    slug: 'serpentine-crystal-bangle',
    name: 'Serpentine Flow Crystal Bangle',
    category: 'Bracelets',
    priceDzd: 2600,
    description:
      'A gently flowing bangle set with a single row of hand-set crystals.',
    details: 'Hinged closure designed for comfort and security.',
    materials: 'Gold-tone stainless steel with cubic zirconia crystals.',
    metals: ['Gold', 'Silver'],
    sizes: braceletSizes,
    images: [
      'https://images.unsplash.com/photo-1787769499628-cc33a6c79ad9?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1786052347285-3ad7f12c738f?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    slug: 'pink-stone-hoops',
    name: 'Pink Stone Detail Hoops',
    category: 'Earrings',
    priceDzd: 1700,
    description:
      'Delicate twisted hoops punctuated with a blush stone for a subtle pop of colour.',
    details: 'Stones set flush to the hoop for a smooth finish.',
    materials: 'Gold-tone stainless steel with rose quartz accents.',
    metals: ['Gold', 'Silver'],
    sizes: earringSizes,
    images: [
      'https://images.unsplash.com/photo-1645993261661-dde7f59f25b1?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1780480904773-a754b8b0d1f8?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    slug: 'solis-halo-pendant',
    name: 'Solis Halo Pendant',
    category: 'Necklaces',
    priceDzd: 2100,
    description:
      'A halo of light around a single brilliant stone, quiet and considered.',
    details: 'Hangs from a fine box chain with an adjustable fastening.',
    materials: 'Silver-tone stainless steel with a cubic zirconia centre stone.',
    metals: ['Silver', 'Gold'],
    sizes: necklaceSizes,
    images: [
      'https://images.unsplash.com/photo-1569397288884-4d43d6738fbd?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1787520543189-8ce72b56ea19?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    slug: 'pearl-whisper-necklace',
    name: 'Pearl Whisper Necklace',
    category: 'Necklaces',
    priceDzd: 2800,
    description:
      'A single freshwater-style pearl rests on a whisper-fine gold-tone chain.',
    details: 'Each piece is finished by hand and the chain is adjustable.',
    materials: 'Gold-tone stainless steel with a freshwater pearl.',
    metals: ['Gold', 'Silver'],
    sizes: necklaceSizes,
    images: [
      'https://images.unsplash.com/photo-1595345705177-ffe090eb0784?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1640083239745-9bbd77a2097f?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    slug: 'bluebell-drop-earrings',
    name: 'Bluebell Drop Earrings',
    category: 'Earrings',
    priceDzd: 1600,
    description:
      'Deep blue stones suspended from fine gold-tone hooks for a jewel-toned finish.',
    details: 'Faceted stones finished with a secure hook closure.',
    materials: 'Gold-tone stainless steel with blue glass crystal drops.',
    metals: ['Gold', 'Silver'],
    sizes: earringSizes,
    images: [
      'https://images.unsplash.com/photo-1779132064796-24f2c47cc542?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1758995115555-766abbd9a491?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    slug: 'sculptural-pebble-ring',
    name: 'Sculptural Pebble Ring',
    category: 'Rings',
    priceDzd: 1500,
    description:
      'A softly rounded band with an organic, pebble-like surface. Minimal and stackable.',
    details: 'Comfort-fit interior keeps it easy to wear every day.',
    materials: 'Gold-tone stainless steel.',
    metals: ['Gold', 'Silver'],
    sizes: ringSizes,
    images: [
      'https://images.unsplash.com/photo-1589426056403-25c5faaac8ea?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1573575154350-35e29dfd6cdc?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    slug: 'moonlit-drop-lariat',
    name: 'Moonlit Drop Lariat Necklace',
    category: 'Necklaces',
    priceDzd: 2000,
    description:
      'A sculptural crescent and a faceted gemstone meet on a fine adjustable chain.',
    details: 'The lariat can be worn long or doubled.',
    materials: 'Gold-tone stainless steel with a blue crystal.',
    metals: ['Gold', 'Silver'],
    sizes: necklaceSizes,
    images: [
      'https://images.unsplash.com/photo-1664178266066-e37e0d25e6a1?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1779167326965-eb7c6bcc4062?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    slug: 'crystal-tennis-bracelet',
    name: 'Crystal Tennis Bracelet',
    category: 'Bracelets',
    priceDzd: 2700,
    description:
      'A continuous line of brilliant crystals in a classic tennis setting.',
    details: 'Double-secured box clasp with hand-set stones.',
    materials: 'Silver-tone stainless steel with cubic zirconia crystals.',
    metals: ['Silver', 'Gold'],
    sizes: braceletSizes,
    images: [
      'https://images.unsplash.com/photo-1628785517892-dbcd2f2719ed?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1761567523998-e6c6f114f3d8?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    slug: 'pearl-strand-bracelet',
    name: 'Pearl Strand Bracelet',
    category: 'Bracelets',
    priceDzd: 2300,
    description:
      'A fine strand of freshwater-style pearls with a delicate gold-tone clasp.',
    details: 'Hand-knotted for flexibility with an adjustable extender.',
    materials: 'Freshwater pearls with a gold-tone stainless steel clasp.',
    metals: ['Gold', 'Silver'],
    sizes: braceletSizes,
    images: [
      'https://images.unsplash.com/photo-1786052337516-9fb23fcf36de?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1694617232492-3c804e06f234?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    slug: 'heritage-signet-ring',
    name: 'Heritage Signet Ring',
    category: 'Rings',
    priceDzd: 2100,
    description:
      'A modern take on the signet ring, scaled down for everyday wear.',
    details: 'A polished flat face and a comfort-fit band.',
    materials: 'Stainless steel with a polished finish.',
    metals: ['Silver', 'Gold'],
    sizes: ringSizes,
    images: [
      'https://images.unsplash.com/photo-1561995975-a23cdb019dce?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1591209695498-d4c00abe85f5?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    slug: 'signature-watch-bangle',
    name: 'Signature Watch Bangle',
    category: 'Bracelets',
    priceDzd: 3200,
    description:
      'A fine mesh bracelet with a warm rose-gold tone case, equal parts watch and jewellery.',
    details: 'Slim case with a mineral crystal and an adjustable mesh strap.',
    materials: 'Rose-gold tone stainless steel with a mineral crystal face.',
    metals: ['Gold', 'Silver'],
    sizes: braceletSizes,
    images: [
      'https://images.unsplash.com/photo-1507679622673-989605832e3d?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1762513461072-5008c7f6511d?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    slug: 'dune-hoop-earrings',
    name: 'Dune Hoop Earrings',
    category: 'Earrings',
    priceDzd: 1400,
    description:
      'Everyday hoops with an organic, hand-shaped curve and a light finish.',
    details: 'Light enough for all-day wear with a secure closure.',
    materials: 'Gold-tone stainless steel. Nickel free.',
    metals: ['Gold', 'Silver'],
    sizes: earringSizes,
    images: [
      'https://images.unsplash.com/photo-1689775701503-9e31125f0183?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1605035184674-1ee3fa430b7e?auto=format&fit=crop&w=1200&q=80',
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

  for (const product of productSeed) {
    const collectionId = collectionByCategory.get(product.category) ?? null;

    const record = await prisma.product.upsert({
      where: { slug: product.slug },
      update: {
        name: product.name,
        description: product.description,
        details: product.details,
        materials: product.materials,
        category: product.category,
        priceDzd: product.priceDzd,
        status: 'active',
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
        status: 'active',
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

    for (const metal of product.metals) {
      for (const size of product.sizes) {
        const sku = `${product.slug}-${metal.toLowerCase()}-${size}`.replace(
          /[^a-z0-9-]/gi,
          '-',
        );
        const existing = await prisma.productVariant.findFirst({
          where: { productId: record.id, metal, size },
        });
        if (existing) {
          await prisma.productVariant.update({
            where: { id: existing.id },
            data: { stock: existing.stock < 5 ? 12 : existing.stock },
          });
        } else {
          await prisma.productVariant.create({
            data: { productId: record.id, metal, size, stock: 12, sku },
          });
        }
      }
    }
  }

  const adminEmail = process.env.ADMIN_EMAIL ?? 'admin@shiny.dz';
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
        { productSlug: 'eternal-solis-ring', metal: 'Gold', size: 'M', quantity: 1 },
        { productSlug: 'pearl-strand-bracelet', metal: 'Gold', size: 'M', quantity: 1 },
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
        { productSlug: 'dune-hoop-earrings', metal: 'Silver', size: 'One size', quantity: 2 },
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
        { productSlug: 'heritage-signet-ring', metal: 'Silver', size: 'N', quantity: 1 },
        { productSlug: 'signature-watch-bangle', metal: 'Gold', size: 'S', quantity: 1 },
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
        { productSlug: 'molten-chain-bracelet', metal: 'Gold', size: 'M', quantity: 1 },
      ],
    },
  ] as const;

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

    const subtotalDzd = lines.reduce((sum, line) => sum + line.lineTotalDzd, 0);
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

  console.log(
    `Seed complete: ${productSeed.length} products, ${collectionSeed.length} collections, ${orderSeed.length} demo orders.`,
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
