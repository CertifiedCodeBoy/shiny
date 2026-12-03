-- Unified product inventory.
-- Variants keep their historical rows, but the new workflow uses Product.stock.

ALTER TABLE "Product" ADD COLUMN "stock" INTEGER NOT NULL DEFAULT 0;

-- Existing variants within a product share their stock value. Use the single
-- deduplicated value instead of summing every variant combination.
UPDATE "Product"
SET "stock" = COALESCE(
  (SELECT MAX("stock") FROM "ProductVariant" WHERE "productId" = "Product"."id"),
  0
);

ALTER TABLE "Order" ADD COLUMN "stockMode" TEXT NOT NULL DEFAULT 'variant';
ALTER TABLE "Order" ADD COLUMN "restockedAt" TIMESTAMP(3);

ALTER TABLE "InventoryMovement" ADD COLUMN "productId" TEXT;

-- Orders cancelled before this migration have already been handled.
UPDATE "Order"
SET "restockedAt" = "createdAt"
WHERE "status" = 'cancelled';
