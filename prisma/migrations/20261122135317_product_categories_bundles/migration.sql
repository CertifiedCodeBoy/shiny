-- CreateTable
CREATE TABLE "Category" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "image" TEXT,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "parentId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Category_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "Category" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "BundleItem" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "bundleId" TEXT NOT NULL,
    "componentId" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "BundleItem_bundleId_fkey" FOREIGN KEY ("bundleId") REFERENCES "Product" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "BundleItem_componentId_fkey" FOREIGN KEY ("componentId") REFERENCES "Product" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Product" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "details" TEXT NOT NULL,
    "materials" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "priceDzd" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'active',
    "productType" TEXT NOT NULL DEFAULT 'SIMPLE',
    "sku" TEXT,
    "categoryId" TEXT,
    "collectionId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Product_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Product_collectionId_fkey" FOREIGN KEY ("collectionId") REFERENCES "Collection" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Product" ("category", "collectionId", "createdAt", "description", "details", "id", "materials", "name", "priceDzd", "slug", "status", "updatedAt") SELECT "category", "collectionId", "createdAt", "description", "details", "id", "materials", "name", "priceDzd", "slug", "status", "updatedAt" FROM "Product";
DROP TABLE "Product";
ALTER TABLE "new_Product" RENAME TO "Product";
CREATE UNIQUE INDEX "Product_slug_key" ON "Product"("slug");
CREATE UNIQUE INDEX "Product_sku_key" ON "Product"("sku");
CREATE INDEX "Product_category_idx" ON "Product"("category");
CREATE INDEX "Product_status_idx" ON "Product"("status");
CREATE INDEX "Product_productType_idx" ON "Product"("productType");
CREATE INDEX "Product_categoryId_idx" ON "Product"("categoryId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE UNIQUE INDEX "Category_slug_key" ON "Category"("slug");

-- CreateIndex
CREATE INDEX "Category_parentId_idx" ON "Category"("parentId");

-- CreateIndex
CREATE INDEX "Category_active_idx" ON "Category"("active");

-- CreateIndex
CREATE INDEX "BundleItem_componentId_idx" ON "BundleItem"("componentId");

-- CreateIndex
CREATE UNIQUE INDEX "BundleItem_bundleId_componentId_key" ON "BundleItem"("bundleId", "componentId");

-- Seed category hierarchy. Existing Collection images are reused for jewelry leaves.
INSERT OR IGNORE INTO "Category" ("id", "slug", "name", "description", "image", "active", "sortOrder", "parentId", "createdAt", "updatedAt") VALUES
    ('cat-accessories', 'accessories', 'Accessories', 'Jewelry, bags and finishing touches.', 'https://images.pexels.com/photos/8989582/pexels-photo-8989582.jpeg?auto=compress&cs=tinysrgb&w=1200', 1, 0, NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('cat-perfumes', 'perfumes', 'Perfumes', 'Fragrances for every mood and occasion.', 'https://images.pexels.com/photos/31707005/pexels-photo-31707005/free-photo-of-elegant-perfume-bottle-spritzed-in-dark-setting.jpeg?auto=compress&cs=tinysrgb&w=1200', 1, 1, NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('cat-beauty', 'beauty', 'Beauty', 'Skincare, makeup and everyday beauty essentials.', 'https://images.pexels.com/photos/3736398/pexels-photo-3736398.jpeg?auto=compress&cs=tinysrgb&w=1200', 1, 2, NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
;

INSERT OR IGNORE INTO "Category" ("id", "slug", "name", "description", "image", "active", "sortOrder", "parentId", "createdAt", "updatedAt") VALUES
    ('cat-jewelry', 'jewelry', 'Jewelry', 'Considered pieces to wear every day.', 'https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=1200&q=80', 1, 0, 'cat-accessories', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('cat-bags', 'bags', 'Bags', 'Bags and carryalls for everyday styling.', 'https://images.pexels.com/photos/135620/pexels-photo-135620.jpeg?auto=compress&cs=tinysrgb&w=1200', 1, 1, 'cat-accessories', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('cat-hair-accessories', 'hair-accessories', 'Hair Accessories', 'The finishing detail for any look.', 'https://images.pexels.com/photos/8989582/pexels-photo-8989582.jpeg?auto=compress&cs=tinysrgb&w=1200', 1, 2, 'cat-accessories', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('cat-other-accessories', 'other-accessories', 'Other Accessories', 'Accessories beyond jewelry, bags and hair.', 'https://images.pexels.com/photos/34529440/pexels-photo-34529440.jpeg?auto=compress&cs=tinysrgb&w=1200', 1, 3, 'cat-accessories', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('cat-womens-perfumes', 'womens-perfumes', 'Women''s Perfumes', 'Fragrances created for women.', 'https://images.pexels.com/photos/9790391/pexels-photo-9790391.jpeg?auto=compress&cs=tinysrgb&w=1200', 1, 0, 'cat-perfumes', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('cat-mens-perfumes', 'mens-perfumes', 'Men''s Perfumes', 'Fragrances created for men.', 'https://images.pexels.com/photos/31707005/pexels-photo-31707005/free-photo-of-elegant-perfume-bottle-spritzed-in-dark-setting.jpeg?auto=compress&cs=tinysrgb&w=1200', 1, 1, 'cat-perfumes', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('cat-unisex-perfumes', 'unisex-perfumes', 'Unisex Perfumes', 'Fragrances made to be shared.', 'https://images.pexels.com/photos/23230653/pexels-photo-23230653/free-photo-of-studio-shot-of-a-woman-in-a-yellow-shirt-holding-a-bottle-of-perfume.jpeg?auto=compress&cs=tinysrgb&w=1200', 1, 2, 'cat-perfumes', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('cat-perfume-sets', 'perfume-sets', 'Perfume Sets', 'Fragrance collections and gift sets.', 'https://images.pexels.com/photos/28606609/pexels-photo-28606609/free-photo-of-woman-holding-chanel-no-5-perfume-bottle-and-box.jpeg?auto=compress&cs=tinysrgb&w=1200', 1, 3, 'cat-perfumes', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('cat-body-mists', 'body-mists', 'Body Mists', 'Light everyday fragrance.', 'https://images.pexels.com/photos/31707005/pexels-photo-31707005/free-photo-of-elegant-perfume-bottle-spritzed-in-dark-setting.jpeg?auto=compress&cs=tinysrgb&w=1200', 1, 4, 'cat-perfumes', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('cat-skincare', 'skincare', 'Skincare', 'Daily care for healthy-looking skin.', 'https://images.pexels.com/photos/3736398/pexels-photo-3736398.jpeg?auto=compress&cs=tinysrgb&w=1200', 1, 0, 'cat-beauty', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('cat-makeup', 'makeup', 'Makeup', 'Colour and finishing touches.', 'https://images.pexels.com/photos/39392892/pexels-photo-39392892/free-photo-of-elegant-minimalist-skincare-product-display.jpeg?auto=compress&cs=tinysrgb&w=1200', 1, 1, 'cat-beauty', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('cat-body-care', 'body-care', 'Body Care', 'Care for skin beyond the face.', 'https://images.pexels.com/photos/7691112/pexels-photo-7691112.jpeg?auto=compress&cs=tinysrgb&w=1200', 1, 2, 'cat-beauty', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('cat-beauty-tools', 'beauty-tools', 'Beauty Tools', 'Tools for the daily beauty ritual.', 'https://images.pexels.com/photos/10221835/pexels-photo-10221835.jpeg?auto=compress&cs=tinysrgb&w=1200', 1, 3, 'cat-beauty', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('cat-beauty-accessories', 'beauty-accessories', 'Beauty Accessories', 'Small essentials for beauty routines.', 'https://images.pexels.com/photos/16008945/pexels-photo-16008945/free-photo-of-creams-in-bottles-with-pumps-standing-on-a-mirror-and-on-yellow-background.jpeg?auto=compress&w=1200', 1, 4, 'cat-beauty', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
;

INSERT OR IGNORE INTO "Category" ("id", "slug", "name", "description", "image", "active", "sortOrder", "parentId", "createdAt", "updatedAt")
SELECT 'cat-rings', 'rings', 'Rings', 'Sculptural bands and hand-set stones.', COALESCE((SELECT image FROM "Collection" WHERE slug = 'rings'), 'https://images.unsplash.com/photo-1603561596973-8166e9e089d1?auto=format&fit=crop&w=1200&q=80'), 1, 0, 'cat-jewelry', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
UNION ALL
SELECT 'cat-necklaces', 'necklaces', 'Necklaces', 'Fine chains, pendants and luminous pearls.', COALESCE((SELECT image FROM "Collection" WHERE slug = 'necklaces'), 'https://images.unsplash.com/photo-1595345705177-ffe090eb0784?auto=format&fit=crop&w=1200&q=80'), 1, 1, 'cat-jewelry', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
UNION ALL
SELECT 'cat-earrings', 'earrings', 'Earrings', 'Hoops, drops and sculptural designs.', COALESCE((SELECT image FROM "Collection" WHERE slug = 'earrings'), 'https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=1200&q=80'), 1, 2, 'cat-jewelry', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
UNION ALL
SELECT 'cat-bracelets', 'bracelets', 'Bracelets', 'Chains, bangles and pearl strands.', COALESCE((SELECT image FROM "Collection" WHERE slug = 'bracelets'), 'https://images.unsplash.com/photo-1741071520895-47d81779c11e?auto=format&fit=crop&w=1200&q=80'), 1, 3, 'cat-jewelry', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
UNION ALL
SELECT 'cat-jewelry-sets-bundles', 'jewelry-sets-bundles', 'Jewelry Sets & Bundles', 'Coordinated jewelry sets and curated bundles.', 'https://images.pexels.com/photos/34529440/pexels-photo-34529440.jpeg?auto=compress&cs=tinysrgb&w=1200', 1, 4, 'cat-jewelry', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
;

-- Preserve existing products/images/orders while linking products to the new hierarchy.
UPDATE "Product"
SET "categoryId" = CASE "category"
        WHEN 'Rings' THEN 'cat-rings'
        WHEN 'Necklaces' THEN 'cat-necklaces'
        WHEN 'Earrings' THEN 'cat-earrings'
        WHEN 'Bracelets' THEN 'cat-bracelets'
    END
WHERE "category" IN ('Rings', 'Necklaces', 'Earrings', 'Bracelets');

UPDATE "Product"
SET "productType" = 'SIMPLE',
    "sku" = COALESCE("sku", 'PRD-' || UPPER("slug"))
WHERE "productType" = 'SIMPLE';
